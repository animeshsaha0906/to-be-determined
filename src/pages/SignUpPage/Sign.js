import React from 'react'; // Import React library
import './Sign.css'; // Import CSS styles for the component
import profileIcon from '../../asset/Generic_avatar.png'; // Correct
import { Link } from 'react-router-dom';


function Sign() {
  return (
    <div className="sign-container">
      <div className="sign-box"> 
        <div className="profile-icon"> 
          <img src={profileIcon} alt="Profile Icon" /> 

          <i className="fas fa-user-circle"></i> 
        </div>
        <h2>User Registration</h2> 
        <form>

          <div className="input-group">
            <label htmlFor="name">Name <span></span></label> 
            <input type="text" id="name" name="name" required /> 
          </div>
          <div className="input-group">
            <label htmlFor="email">Email address <span></span></label>-
            <input type="email" id="email" name="email" required /> 
          </div>

          <div className="input-group">
            <label htmlFor="password">Password <span></span></label> 
            <input type="password" id="password" name="password" required /> 
          </div>

          <div className="input-group">
            <label htmlFor="confirmPassword">Confirm Password <span></span></label> 
            <input type="password" id="confirmPassword" name="confirmPassword" required /> 
          </div>
          <p className="login-link"> 
            Already have an account? <Link to="/login">Log in here</Link>
          </p>
          <button type="submit" className="sign-btn">Sign Up</button> 
        </form>
      </div>
    </div>
  );
}

export default Sign; // Export the Sign component for use in other files