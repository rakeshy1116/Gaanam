import React, { useState } from 'react';
import GetTopSong from './GetTopSong';
import GetTopArtist from './GetTopArtist';
import { Navigate } from 'react-router-dom';
import './Dashboard.css';

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://127.0.0.1:5000';

const PERIOD_MAP = {
  4: 'short_term',
  6: 'medium_term',
  12: 'long_term',
};

const Dashboard = () => {
  const queryString = window.location.search;
  const urlParams = new URLSearchParams(queryString);
  const paramValue = urlParams.get('user_id');

  sessionStorage.setItem('user_id', paramValue);

  const [isLoggedIn] = useState(true);
  const [activeCategory, setActiveCategory] = useState('');
  const [displayComponent, setDisplayComponent] = useState('');

  const handleCategoryClick = (category) => {
    setActiveCategory(category);
    setDisplayComponent('');
  };

  const handlePeriodClick = (type, weeks) => {
    setDisplayComponent(`${type}_${weeks}`);
  };

  if (!isLoggedIn) {
    return <Navigate to="/" />;
  }

  const userId = sessionStorage.getItem('user_id');

  return (
    <div className='dashboard'>
      <nav>
        <button data-testid="cypress-gettopSong" onClick={() => handleCategoryClick('songs')}>Show Top Songs</button>
        <button data-testid="cypress-gettopArtist" onClick={() => handleCategoryClick('artists')}>Show Top Artists</button>
        <button data-testid="cypress-getrecommendations" onClick={() => handleCategoryClick('recommendations')}>Get Recommendations</button>
      </nav>

      {activeCategory === 'songs' && (
        <nav>
          <button data-testid="cypress-gettopSong4weeks" onClick={() => handlePeriodClick('songs', 4)}>Last 4 weeks</button>
          <button data-testid="cypress-gettopSong6months" onClick={() => handlePeriodClick('songs', 6)}>Last 6 months</button>
          <button data-testid="cypress-gettopSong12months" onClick={() => handlePeriodClick('songs', 12)}>Last 12 months</button>
        </nav>
      )}

      {activeCategory === 'artists' && (
        <nav>
          <button data-testid="cypress-gettopArtist4weeks" onClick={() => handlePeriodClick('artists', 4)}>Last 4 weeks</button>
          <button data-testid="cypress-gettopArtist6months" onClick={() => handlePeriodClick('artists', 6)}>Last 6 months</button>
          <button data-testid="cypress-gettopArtist12months" onClick={() => handlePeriodClick('artists', 12)}>Last 12 months</button>
        </nav>
      )}

      {activeCategory === 'recommendations' && (
        <nav>
          <button data-testid="cypress-getrecommendations4weeks" onClick={() => handlePeriodClick('recommendations', 4)}>Last 4 weeks</button>
          <button data-testid="cypress-getrecommendations6months" onClick={() => handlePeriodClick('recommendations', 6)}>Last 6 months</button>
          <button data-testid="cypress-getrecommendations12months" onClick={() => handlePeriodClick('recommendations', 12)}>Last 12 months</button>
        </nav>
      )}

      {Object.entries(PERIOD_MAP).map(([weeks, term]) => (
        displayComponent === `songs_${weeks}` && (
          <GetTopSong key={`songs_${weeks}`} url={`${API_BASE_URL}/topSong/${term}/${userId}`} />
        )
      ))}

      {Object.entries(PERIOD_MAP).map(([weeks, term]) => (
        displayComponent === `artists_${weeks}` && (
          <GetTopArtist key={`artists_${weeks}`} url={`${API_BASE_URL}/topArtist/${term}/${userId}`} />
        )
      ))}

      {Object.entries(PERIOD_MAP).map(([weeks, term]) => (
        displayComponent === `recommendations_${weeks}` && (
          <GetTopSong key={`recommendations_${weeks}`} url={`${API_BASE_URL}/recommendations/${term}/${userId}`} />
        )
      ))}
    </div>
  );
};

export default Dashboard;
