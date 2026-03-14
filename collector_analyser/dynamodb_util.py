import logging
import boto3
from boto3.dynamodb.conditions import Attr, Key
from boto3 import resource

logger = logging.getLogger(__name__)

# Initialize DynamoDB client
dynamodb = boto3.client('dynamodb', region_name='us-east-2')

def put_item(TableName, Item):
    try:
        response = dynamodb.put_item(
            TableName=TableName,
            Item=Item
        )
        return response
    except Exception as e:
        logger.error("Failed to put item in table %s: %s", TableName, e)
        raise

def get_item(TableName, key):
    try:
        response = dynamodb.get_item(
            TableName=TableName,
            Key={'user_id': {'S': key}}
        )
        return response
    except Exception as e:
        logger.error("Failed to get item from table %s for key %s: %s", TableName, key, e)
        raise

def queryByPartKey(TableName, key):
    try:
        demo_table = resource('dynamodb', region_name='us-east-2').Table(TableName)
        filtering_exp = Key('user_id').eq(key)
        response = demo_table.query(KeyConditionExpression=filtering_exp)
        return response["Items"]
    except Exception as e:
        logger.error("Failed to query table %s for key %s: %s", TableName, key, e)
        raise

def create_user(user_id, access_token, playlist_id):
    item = {
        'user_id': {'S': user_id},
        'access_token': {'S': access_token},
        'playlist_id': {'S': playlist_id}
    }
    return item

def create_song(user_id, position, track_name, track_id, track_artist, track_image, track_preview, track_is_recommended, time_range, ttl):
    item = {
        'user_id': {'S': user_id},
        'position': {'N': str(position)},
        'track_name': {'S': track_name},
        'track_id': {'S': track_id},
        'track_artist': {'S': track_artist},
        'track_image': {'S': track_image},
        'track_preview': {'S': track_preview if track_preview else ''},
        'track_is_recommended': {"BOOL": track_is_recommended},
        'time_range': {'S': time_range},
        'ttl': {'N': ttl}
    }
    return item

def create_artist(user_id, position, artist_name, artist_id, track_image, time_range, ttl):
    item = {
        'user_id': {'S': user_id},
        'position': {'N': str(position)},
        'artist_name': {'S': artist_name},
        'artist_id': {'S': artist_id},
        'track_image': {'S': track_image},
        'time_range': {'S': time_range},
        'ttl': {'N': ttl}
    }
    return item
