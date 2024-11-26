import React from "react";
import "./Spotify.css";

const OAuthLogin = () => {
  const handleLogin = () => {
    window.location.href = 'https://se-dev.cse.buffalo.edu/CSE442/2024-Fall/skim243/php/oauth.php';
  };

  return (
    <div className="spotify-login-container">
      <div className="spotify-login-box">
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
