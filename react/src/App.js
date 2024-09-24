import React from 'react';
import './App.css'; // Ensure this file has the updated styles

function App() {
  return (
    <div className="container">
      <div className="header">
        <div className="close-minimize">
          <button className="close-btn">✖</button>
          <button className="minimize-btn">—</button>
        </div>
        <div className="profile-icon"></div>
      </div>
      <div className="centered-circle">
        <p>TBD</p>
      </div>
    </div>
  );
}

export default App;
