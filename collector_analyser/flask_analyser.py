import logging
import requests
import urllib.parse
import heapq

from datetime import datetime, timedelta
from flask import Flask, redirect, request, jsonify, session
from flask_cors import CORS, cross_origin
from sqs_util import *
from dynamodb_util import *
from prometheus_client import Counter, generate_latest, CONTENT_TYPE_LATEST

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s %(name)s %(levelname)s %(message)s'
)
logger = logging.getLogger(__name__)

app = Flask(__name__)
app.secret_key = '18ea1408a5c87b8d120e9e5426dc79f56899a637433b88d43211973e1fd5f9c9'
cors = CORS(app)
app.config['CORS_HEADERS'] = 'Content-Type'

CLIENT_ID = 'dd1c295a293049a5970541fbf9a4f615'
CLIENT_SECRET = '703c5ce72af34e95b926b9c6b81d7fec'
REDIRECT_URI = 'http://127.0.0.1:5000/callback'

AUTH_URL = 'https://accounts.spotify.com/authorize'
TOKEN_URL = 'https://accounts.spotify.com/api/token'
API_BASE_URL = 'https://api.spotify.com/v1/'

REQUEST_COUNT = Counter('flask_request_count', 'App Request Count', ['method', 'endpoint', 'http_status'])

@app.route('/')
def index():
    return "Welcome to my Spotify App <a href='/login'>Login with Spotify</a>"

@app.route('/health', methods=['GET', "OPTIONS"])
def health_check():
    logger.debug("Health check called")
    return jsonify({'status': 'ok'})

@app.route('/login')
def login():
    scope = 'user-read-private user-read-email user-top-read user-read-recently-played playlist-modify-public playlist-modify-private'

    params = {
        'client_id': CLIENT_ID,
        'response_type': 'code',
        'scope': scope,
        'redirect_uri': REDIRECT_URI,
        'show_dialog': True
    }

    auth_url = f"{AUTH_URL}?{urllib.parse.urlencode(params)}"
    return redirect(auth_url)

@app.route('/callback')
def callback():
    if 'error' in request.args:
        logger.warning("Spotify auth error: %s", request.args['error'])
        return jsonify({"error": request.args['error']})

    if 'code' in request.args:
        req_body = {
            'code': request.args['code'],
            'grant_type': 'authorization_code',
            'redirect_uri': REDIRECT_URI,
            'client_id': CLIENT_ID,
            'client_secret': CLIENT_SECRET
        }

        response = requests.post(TOKEN_URL, data=req_body)
        token_info = response.json()
        token = token_info['access_token']

        user_id = get_user(token)
        logger.info("User authenticated: %s", user_id)
        queue_msg_body = {
            'user_id': user_id,
            'access_token': token
        }
        send_message(queue_msg_body)
        return redirect('http://localhost:3000/dashboard?user_id='+user_id)

def get_user(token):
    headers = {
        'Authorization': f"Bearer {token}"
    }
    response = requests.get(API_BASE_URL+'me', headers=headers)
    user = response.json()
    user_id = user['id']
    return user_id

@app.route('/topSong/<time_range>/<user_id>')
def get_topSong(time_range, user_id):
    table_map = {
        'short_term': 'top_songs_short_term',
        'medium_term': 'top_songs_medium_term',
        'long_term': 'top_songs_long_term',
    }
    table = table_map.get(time_range, 'top_songs_long_term')
    topSongResp = queryByPartKey(table, user_id)
    output = []
    for currTrack in topSongResp:
        output.append({
            'name': currTrack['track_name'],
            'id': currTrack['track_id'],
            'artist': currTrack['track_artist'],
            'image': currTrack['track_image'],
            'preview': currTrack['track_preview']
        })
    logger.info("Returned %d top songs (%s) for user %s", len(output), time_range, user_id)
    return jsonify(output)

@app.route('/recommendations/<time_range>/<user_id>')
def get_recommendations(time_range, user_id):
    userInfoResp = get_item("user_info", user_id)
    access_token = userInfoResp['Item']['access_token']['S']
    headers = {
        'Authorization': f"Bearer {access_token}"
    }
    table_map = {
        'short_term': 'top_songs_short_term',
        'medium_term': 'top_songs_medium_term',
        'long_term': 'top_songs_long_term',
    }
    table = table_map.get(time_range, 'top_songs_long_term')
    topSongResp = queryByPartKey(table, user_id)
    track_ids = [song['track_id'] for song in topSongResp]
    response = requests.get(
        f"https://api.spotify.com/v1/recommendations?limit=5&seed_tracks={'%2C'.join(track_ids[:5])}",
        headers=headers
    )
    response_json = response.json()
    recommended_tracks = response_json['tracks']
    output = []
    for currTrack in recommended_tracks:
        track_id = currTrack['id']
        response1 = requests.get(f"https://api.spotify.com/v1/tracks/{track_id}", headers=headers)
        current_track = response1.json()
        images = current_track['album'].get('images', [])
        image_url = images[2]['url'] if len(images) > 2 else (images[0]['url'] if images else '')
        output.append({
            'id': current_track['id'],
            'name': current_track['name'],
            'artist': current_track['artists'][0]['name'],
            'image': image_url,
            'preview': current_track['preview_url']
        })
    logger.info("Returned %d recommendations (%s) for user %s", len(output), time_range, user_id)
    return jsonify(output)

@app.route('/addTracks/<user_id>', methods=['POST'])
def add_tracks(user_id):
    userInfoResp = get_item("user_info", user_id)
    access_token = userInfoResp['Item']['access_token']['S']
    playlist_id = userInfoResp['Item']['playlist_id']['S']
    headers = {
        'Authorization': f"Bearer {access_token}"
    }
    data = request.json
    track_ids = data['tracks'].split(',')
    track_uris = [f"spotify:track:{track}" for track in track_ids]
    logger.info("Adding %d tracks to playlist %s for user %s", len(track_uris), playlist_id, user_id)
    url = f"https://api.spotify.com/v1/playlists/{playlist_id}/tracks"
    req_body = {'uris': track_uris}
    response = requests.post(url, headers=headers, json=req_body)
    return response.json()

@app.route('/topArtist/<time_range>/<user_id>')
def get_topArtist(time_range, user_id):
    table_map = {
        'short_term': 'top_artists_short_term',
        'medium_term': 'top_artists_medium_term',
        'long_term': 'top_artists_long_term',
    }
    table = table_map.get(time_range, 'top_artists_long_term')
    topArtistResp = queryByPartKey(table, user_id)
    output = []
    for currArtist in topArtistResp:
        output.append({
            'name': currArtist['artist_name'],
            'id': currArtist['artist_id'],
            'image': currArtist['track_image']
        })
    logger.info("Returned %d top artists (%s) for user %s", len(output), time_range, user_id)
    return jsonify(output)

@app.route('/metrics')
def metrics():
   return generate_latest(), 200, {'Content-Type': CONTENT_TYPE_LATEST}

@app.after_request
def after_request(response):
   if request.path == '/metrics':
       return response
   REQUEST_COUNT.labels(request.method, request.path.split("/")[1], response.status_code).inc()
   return response

if __name__ == '__main__':
    app.run(debug=True)
