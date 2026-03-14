import React, { useState } from 'react';
import GetTopSong from './GetTopSong';
import GetTopArtist from './GetTopArtist';
import { Navigate } from 'react-router-dom';
import './Dashboard.css';

const Dashboard = () => {
  const queryString = window.location.search;
  const urlParams = new URLSearchParams(queryString);
  const paramValue = urlParams.get('user_id');

  sessionStorage.setItem('user_id', paramValue);

  const [isLoggedIn] = useState(true);
  const [displayNavSongs, setDisplayNavSongs] = useState(false);
  const [displayNavArtist, setDisplayNavArtist] = useState(false);
  const [displayRecommendation, setDisplayRecommendation] = useState(false);
  const [displayComponent, setDisplayComponent] = useState('');

  const handleArtistClick = () => {
    setDisplayNavSongs(false);
    setDisplayNavArtist(true);
    setDisplayRecommendation(false);
    setDisplayComponent('');
  };

  const handleGetRecommendations = () => {
    setDisplayNavSongs(false);
    setDisplayNavArtist(false);
    setDisplayRecommendation(true);
    setDisplayComponent('');
  };

  const handleSongsClick = () => {
    setDisplayNavSongs(true);
    setDisplayNavArtist(false);
    setDisplayRecommendation(false);
    setDisplayComponent('');
  };

  const handleArtistClick_4 = () => { setDisplayComponent('artists_4'); };
  const handleSongsClick_4 = () => { setDisplayComponent('songs_4'); };
  const handleArtistClick_6 = () => { setDisplayComponent('artists_6'); };
  const handleSongsClick_6 = () => { setDisplayComponent('songs_6'); };
  const handleArtistClick_12 = () => { setDisplayComponent('artists_12'); };
  const handleSongsClick_12 = () => { setDisplayComponent('songs_12'); };
  const handleGetRecommendations_4 = () => { setDisplayComponent('recommendations_4'); };
  const handleGetRecommendations_6 = () => { setDisplayComponent('recommendations_6'); };
  const handleGetRecommendations_12 = () => { setDisplayComponent('recommendations_12'); };

  if (!isLoggedIn) {
    return <Navigate to="/" />;
  }

  const userId = sessionStorage.getItem('user_id');

  return (
    <div className='dashboard'>
      <nav>
        <button data-testid="cypress-gettopSong" onClick={handleSongsClick}>Show Top Songs</button>
        <button data-testid="cypress-gettopArtist" onClick={handleArtistClick}>Show Top Artists</button>
        <button data-testid="cypress-getrecommendations" onClick={handleGetRecommendations}>Get Recommendations</button>
      </nav>

      {displayNavSongs && (
        <nav>
          <button data-testid="cypress-gettopSong4weeks" onClick={handleSongsClick_4}>Last 4 weeks</button>
          <button data-testid="cypress-gettopSong6months" onClick={handleSongsClick_6}>Last 6 months</button>
          <button data-testid="cypress-gettopSong12months" onClick={handleSongsClick_12}>Last 12 months</button>
        </nav>
      )}
      {displayNavArtist && (
        <nav>
          <button data-testid="cypress-gettopArtist4weeks" onClick={handleArtistClick_4}>Last 4 weeks</button>
          <button data-testid="cypress-gettopArtist6months" onClick={handleArtistClick_6}>Last 6 months</button>
          <button data-testid="cypress-gettopArtist12months" onClick={handleArtistClick_12}>Last 12 months</button>
        </nav>
      )}
      {displayRecommendation && (
        <nav>
          <button data-testid="cypress-getrecommendations4weeks" onClick={handleGetRecommendations_4}>Last 4 weeks</button>
          <button data-testid="cypress-getrecommendations6months" onClick={handleGetRecommendations_6}>Last 6 months</button>
          <button data-testid="cypress-getrecommendations12months" onClick={handleGetRecommendations_12}>Last 12 months</button>
        </nav>
      )}

      {displayComponent === 'songs_4' && <GetTopSong url={`http://127.0.0.1:5000/topSong/short_term/${userId}`} />}
      {displayComponent === 'songs_6' && <GetTopSong url={`http://127.0.0.1:5000/topSong/medium_term/${userId}`} />}
      {displayComponent === 'songs_12' && <GetTopSong url={`http://127.0.0.1:5000/topSong/long_term/${userId}`} />}

      {displayComponent === 'artists_4' && <GetTopArtist url={`http://127.0.0.1:5000/topArtist/short_term/${userId}`} />}
      {displayComponent === 'artists_6' && <GetTopArtist url={`http://127.0.0.1:5000/topArtist/medium_term/${userId}`} />}
      {displayComponent === 'artists_12' && <GetTopArtist url={`http://127.0.0.1:5000/topArtist/long_term/${userId}`} />}

      {displayComponent === 'recommendations_4' && <GetTopSong url={`http://127.0.0.1:5000/recommendations/short_term/${userId}`} />}
      {displayComponent === 'recommendations_6' && <GetTopSong url={`http://127.0.0.1:5000/recommendations/medium_term/${userId}`} />}
      {displayComponent === 'recommendations_12' && <GetTopSong url={`http://127.0.0.1:5000/recommendations/long_term/${userId}`} />}
    </div>
  );
};

export default Dashboard;
