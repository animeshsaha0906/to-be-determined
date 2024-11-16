import React from "react";
import "./Spotify.css";

const OAuthLogin = () => {
  const handleLogin = () => {
    window.location.href = 'https://se-dev.cse.buffalo.edu/CSE442/2024-Fall/nafismor/php/oauth.php';
  };

  return (
    <div className="login-container">
      <div className="login-box">
        <h1>TBD</h1>
        <h2>Personalized Soundscapes, Anytime, Anywhere</h2>
        <button className="login-btn" onClick={handleLogin}>
          Sync Spotify
        </button>
        <p className="info-text">
          TDB requires all users to connect their Spotify account to enjoy the app's full experience.
        </p>
      </div>
    </div>
  );
};

export default OAuthLogin;
