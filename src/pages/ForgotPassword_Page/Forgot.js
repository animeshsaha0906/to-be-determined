import React, { useState } from 'react';
import './ForgotPass.css';
import { useNavigate } from 'react-router-dom';

const ResetPassword = () => {
  const [email, setEmail] = useState('');
  const [redirectMessage, setRedirectMessage] = useState('');
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    const email = e.target.email.value;

    fetch('https://se-dev.cse.buffalo.edu/CSE442/2024-Fall/nafismor/php/reset-request.php', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({ email }),
    })
      .then((response) => response.text())
      .then((data) => {
        alert(data);
        setRedirectMessage('Redirecting to the login page...');
        setTimeout(() => {
          navigate('/login');
        }, 2500);
      })
      .catch((err) => console.log(err));
  };

  const handleClose = () => {
    navigate('/login');
  };

  return (
    <div className="forgotpass-container">
      <div className="reset-container">
        <div className="reset-box">
          <button className="close-btn" onClick={handleClose}>X</button>
          <h1 className="logo-text">TBD</h1> {/* Main logo text */}
          <h2>Reset Your Password</h2>
          <a>
            Enter the email address or username linked to your TBD account and we'll send you an email.
          </a>
          <form onSubmit={handleSubmit}>
            <label htmlFor="email">Enter your email address:</label>
            <input 
              type="email" 
              id="email" 
              value={email} 
              onChange={(e) => setEmail(e.target.value)} 
              required 
            />
            <button type="submit" className="send-btn">Send Link</button>
          </form>
          {redirectMessage && <p className="redirect-message">{redirectMessage}</p>}
        </div>
      </div>
    </div>
  );
};

export default ResetPassword;
