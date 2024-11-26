@import url('https://fonts.googleapis.com/css2?family=Squada+One&display=swap');
@import url('https://fonts.googleapis.com/css2?family=Squada+One&family=Pavanam&display=swap');

/* Full screen container */
.spotify-login-container {
  width: 100vw;
  height: 100vh;
  background-image: url("./vinyl.webp"); /* Adjust path to vinyl background image */
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  display: flex;
  justify-content: center;
  align-items: center;
}

/* Login box */
.spotify-login-box {
  background-color: #D9D9D9;
  border-radius: 10px;
  padding: 40px;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.1);
  text-align: center;
  width: 450px; /* Updated width to match the image */
  height: auto;
}

/* Header title */
.login-box h1 {
  font-size: 60px; /* Slightly smaller font to fit width */
  color: #990F02;
  margin-bottom: 10px;
  font-weight: bold;
  font-family: 'Squada One', sans-serif;
}

/* Subtitle under header */
.login-box h2 {
  font-size: 18px; /* Reduced font size to fit in one line */
  color: #990F02;
  margin-bottom: 30px;
  font-weight: normal;
  font-family: 'Pavanam', sans-serif;
}

/* Login button */
.login-btn {
  width: 80%; /* Adjusted width for consistency */
  padding: 15px;
  background-color: #990F02;
  color: white;
  font-size: 16px;
  border: none;
  border-radius: 5px;
  cursor: pointer;
  margin-bottom: 15px;
}

.login-btn:hover {
  background-color: #990F02;
}

/* Information text */
.login-links {
  font-size: 14px;
  color: #818181;
  font-family: 'Pavanam', sans-serif;
}

/* Media Queries for Responsiveness */
@media (max-width: 768px) {
  .login-box {
    width: 80%;
    padding: 20px;
  }

  .login-box h1 {
    font-size: 50px;
  }

  .login-box h2 {
    font-size: 16px;
  }

  .login-btn {
    padding: 12px;
    font-size: 14px;
  }


/* Directly target the informational text paragraph */
.spotify-login-box p {
  font-size: 20px; /* Increase the font size */
  color: #222222; /* Darker color for better readability */
  font-family: 'Pavanam', sans-serif;
  line-height: 1.5; /* Adjust line height for spacing */
  margin-top: 15px; /* Additional space above for separation */
  font-weight: bold; /* Add boldness to match image style */
}
/* Targeting the specific informational text */
.info-text {
  
font-family: Pavanam;
font-size: 15px;
font-weight: 400;
line-height: 19.37px;
text-align: center;
text-underline-position: from-font;
text-decoration-skip-ink: none;

}


}

@media (max-width: 480px) and (max-height: 700px) {
  .login-box {
    width: 90%;
    padding: 15px;
  }

  .login-box h1 {
    font-size: 40px;
  }

  .login-box h2 {
    font-size: 14px;
  }

  .login-btn {
    padding: 10px;
    font-size: 12px;
  }

  .login-links {
    font-size: 10px;
  }
}
