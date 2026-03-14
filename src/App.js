import InputDisplay from './InputDisplay';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import React, { useState } from 'react';
import Dashboard from './Dashboard';
import './css/welcome.css';
import './App.css';

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const handleLogin = () => {
    setIsLoggedIn(true);
  };

  return (
    <div className="App">
      <h1 className="welcome-text">Welcome to Gaanam!!</h1>
      <Router>
        <Routes>
          <Route path="/dashboard" element={<Dashboard isLoggedIn={isLoggedIn} />} />
          <Route path="/" element={<InputDisplay onLogin={handleLogin} />} />
        </Routes>
      </Router>
    </div>
  );
}

export default App;
