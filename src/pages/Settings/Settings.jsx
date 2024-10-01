
import React, { useState } from 'react'; 
import eyeicon1 from "./eyeicon-1.png";
import eyeicon2 from "./eyeicon-2.png";
import image from "./image.png";
import plusSign from "./plus-sign.png";
import spotifylogo1 from "./spotifylogo-1.png";
import openEye from "./eyeOpen.png";
import closedEye from "./eyeClosed.png"
import "./settingsStyle.css";
import xSign from "./x-sign.png";
import { useNavigate } from 'react-router-dom';





export const Desktop = () => {

  const navigate = useNavigate();
  const [isOverlayVisible, setIsOverlayVisible] = useState(false); // State for overlay visibility
  const [name, setName] = useState(''); // State for name input value
  const [email, setEmail] = useState('');

  // State for the first password field (Current Password)
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // State for the second password field (Change Password)
  const [newPassword, setNewPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);


  const toggleOverlay = () => {
    setIsOverlayVisible(!isOverlayVisible); // Toggle the overlay visibility
  };
// Placeholder for upload photo function
const handleUploadPhoto = () => {
  console.log("Photo uploaded!"); // Replace with your upload logic
  toggleOverlay(); // Close the overlay after action
};

  // Handle Name change
  const handleNameChange = (e) => {
    setName(e.target.value);
  };

  // Handle Email change
  const handleEmailChange = (e) => {
    setEmail(e.target.value);
  };

const handlePasswordChange = (e) => {
  setPassword(e.target.value);
};

const togglePasswordVisibility = () => {
  setShowPassword(!showPassword); // Toggle the password visibility
};

const handleNewPasswordChange = (e) => {
  setNewPassword(e.target.value);
};

const toggleNewPasswordVisibility = () => {
  setShowNewPassword(!showNewPassword);
};

const handleConfirmUpdate = () => {
  console.log("Updated Name: ", name); // Replace with your update logic
  console.log("Updated Email:", email);
  console.log("Password", password);
  console.log("Confirm Password:", newPassword);
  // You can also add more logic here to handle the name update
};

// State to control overlay visibility
const [isDeleteOverlayVisible, setDeleteOverlayVisible] = useState(false);

// Function to toggle the delete account overlay
const toggleDeleteOverlay = () => {
  setDeleteOverlayVisible(!isDeleteOverlayVisible);
};

// Function to handle deletion logic
const handleDeleteAccount = () => {
  console.log("Account deleted.");
  // Add your delete logic here
  toggleDeleteOverlay(); // Hide the overlay after deletion
};



const [friendName, setFriendName] = useState('');
  const [notifications, setNotifications] = useState([]);

  // Function to handle adding a friend
  const handleAddFriend = () => {
    if (friendName.trim()) {
      setNotifications([...notifications, `Friend request sent to ${friendName}`]);
      setFriendName(''); // Clear the input after sending
    }
  };

  return (
    <div className="desktop">
      <div className="div">




        {/*FRIENDS MANAGEMENT!!!!*/}
        <div className="friends-tab">
      <h1>Manage Friends</h1>
      <div className="notifications">
        {notifications.length > 0 ? (
          notifications.map((notification, index) => (
            <div key={index} className="notification">
              {notification}
            </div>
          ))
        ) : (
          <div className="notification">No notifications</div>
        )}
      </div>
      <div className="add-friend">
        <input
          type="text"
          value={friendName}
          onChange={(e) => setFriendName(e.target.value)}
          placeholder="Enter friend's name"
          className="friend-input"
        />
        <button className="add-button" onClick={handleAddFriend}>
          +
        </button>
      </div>
    </div>
  

























        
        <div className="overlap-8">
          <div className="settings-tab">
            <div className="overlap-9">
              <div className="text-wrapper-8">Name</div>


        {/*TEXT BOX FOR NAME*/}
              
              <input 
        type="text" 
        id="nameInput" 
        value={name} 
        onChange={handleNameChange} // Update state on change
        placeholder="Current Name" // Placeholder text
        className="name-input" // Add a class for styling
      />

<input 
        type="email" 
        id="emailInput" 
        value={email} 
        onChange={handleEmailChange} // Update state on change
        placeholder="Current Email" // Placeholder text
        className="email-input" // Add a class for styling
      />

      {/* Button to Confirm Update */}
      <button 
        className="overlap-10" 
        onClick={handleConfirmUpdate} // Call update function on click
      >
        Update
      </button>




              <div className="text-wrapper-9">Email</div>
              <div className="text-wrapper-10">Password</div>
              <div className="text-wrapper-11">Confirm Password</div>
              <div className="rectangle-7" />



      <div className="password-input-container">
        <input 
          type={showPassword ? 'text' : 'password'} // Toggle between text and password
          id="passwordInput" 
          value={password} 
          onChange={handlePasswordChange} 
          placeholder="Password..." 
          className="password-input" 
        />
         <button className="toggle-password" onClick={togglePasswordVisibility}>
          <img 
            src={showPassword ? closedEye : openEye} // Toggle between the icons
            alt="Toggle Password Visibility" 
            className="toggle-password-icon" 
          />
        </button>
      </div>



      <div className="password-input-container2">
        <input 
          type={showNewPassword ? 'text' : 'password'}
          id="newPasswordInput"
          value={newPassword}
          onChange={handleNewPasswordChange}
          placeholder="Confirm Password..."
          className="password-input2"
        />
        <button className="toggle-password2" onClick={toggleNewPasswordVisibility}>
          <img 
            src={showNewPassword ? closedEye : openEye}
            alt="Toggle New Password Visibility"
            className="toggle-password-icon2"
          />
        </button>
      </div>




            </div>


            {/*UPDATE BUTTON*/}

            {/*    <div className="overlap-10">
              <div className="text-wrapper-12">Update</div>
            </div>    */}
            



          </div>
          
        </div>
        <div className="account-management">
          <div className="overlap-11">
          <span className="signOut">
         Sign Out
        </span>


            
            <span className="deleteAcc" onClick={toggleDeleteOverlay}>
              Delete Account
            </span>


            



          </div>




        </div>

       {/* Delete Account Overlay */}
{/* Delete Account Overlay */}
{isDeleteOverlayVisible && (
  <div className="delOverlay">
    <div className="delOverlay-content">
      <h1>Account Deletion</h1>
      <h2>Are You Sure You Want to Delete This Account?</h2>
      <h3>Warning: This Action is Permanent</h3>
      <div className="delOverlay-buttons">
        <button className="delete-button" onClick={handleDeleteAccount}>Delete</button>
        <button className="cancel-button" onClick={toggleDeleteOverlay}>Cancel</button>
      </div>
    </div>
  </div>
)}





        
        <button
        className="cancel-instance"
      
      style={{
        border: "none",
        background: "transparent",
        fontSize: "50px",
        cursor: "pointer",
        padding: "5px",
      }}
      aria-label="Cancel"
    >
      &times;
    </button>




        <div className="overlap-12">
          <div className="avatar-tab">
            <div className="mask-group-4" />
            <div className="profile-pic-change">
              <div className="overlap-group-3">



                {/*OVERLAY BUTTON!!!!!*/}
                { /* <div className="rectangle-8" /> */}

                <button 
        className="rectangle-8" 
        onClick={toggleOverlay} // Open overlay on click
      >
        Change Photo
      </button>

       {/* Overlay */}
      {isOverlayVisible && (
        <div className="overlay">
          <div className="overlay-content">
            <h1>Change Profile Photo</h1>
            <h3>Your Photo Must be 200x200</h3>
            <div className="overlay-buttons">
              <button onClick={handleUploadPhoto}>Upload Photo</button>
              <button onClick={toggleOverlay}>Cancel</button>
            </div>
          </div>
        </div>
      )}
      


              


                
              </div>
            </div>
          </div>
          <div className="text-wrapper-18">UserName</div>
        </div>
        <div className="spotify-tab">
          <div className="overlap-13">
            <div className="spotify-logo">
              <div className="overlap-group-4">
                <div className="ellipse" />
                <img className="spotifylogo" alt="Spotifylogo" src={spotifylogo1} />
              </div>


            </div>
            <div className="text-wrapper-19">SpotifyName</div>
            <div className="overlap-14">

              {/*Spotify Button*/}
              <button 
              className="text-wrapper-20" 
              onClick={() => navigate('/spotify')} // Navigate to Spotify when clicked
              >
               Use Different Account
              </button>




            </div>
          </div>
        </div>
        <div className="text-wrapper-21">Settings</div>
      </div>
    </div>
  );
};






