import React, { useEffect, useState, useRef } from 'react'; //for hamburger menu
import spotifylogo1 from "../../asset/spotifylogo-1.png";
import openEye from "../../asset/eyeOpen.png";
import closedEye from "../../asset/eyeClosed.png";
import "./settingsStyle.css";
import xSign from "../../asset/x-sign.png";
import { useNavigate } from 'react-router-dom';
import './mobile.css'; // Adjust the path as needed
import profilePic from '../../asset/image.png';


import homeIcon from './homeIcon.png';
import profileIcon from './profileIcon.png';
import shareIcon from './shareIcon.png';
import settingsIcon from './settingsIcon.png';
import logoutIcon from './logoutIcon.png';



export const GOODSettings = () => {
  const navigate = useNavigate();



    //for hamburger menu
    const menuRef = useRef(null); // Ref for the menu element
    const [showMenu, setShowMenu] = useState(false); // Toggle for hamburger menu
    const toggleMenu = () => setShowMenu((prev) => !prev);
  
      //for hamburger menu
      useEffect(() => {
        const handleClickOutside = (event) => {
          if (menuRef.current && !menuRef.current.contains(event.target)) {
            setShowMenu(false);
          }
        };
    
        if (showMenu) {
          document.addEventListener('mousedown', handleClickOutside);
        } else {
          document.removeEventListener('mousedown', handleClickOutside);
        }
    
        return () => document.removeEventListener('mousedown', handleClickOutside);
      }, [showMenu]);
  
    const [profilePhoto, setProfilePhoto] = useState(null);
    //profile image
    useEffect(() => {
      fetch('https://se-prod.cse.buffalo.edu/CSE442/2024-Fall/cse-442l/php/getProfilePhoto.php', {
        method: 'GET',
        credentials: 'include',
      })
        .then((response) => {
          if (!response.ok) {
            throw new Error('No image found');
          }
          return response.blob();
        })
        .then((blob) => {
          if (blob.size > 0) {
            const url = URL.createObjectURL(blob);
            setProfilePhoto(url); 
          } else {
            setProfilePhoto(null); 
          }
        })
        .catch((err) => {
          console.error('Error fetching profile photo:', err);
          setProfilePhoto(null); 
        });
    }, []);

     //function called when navigating to the profile page 
  const handleProfileClick = () => {
    if (username) {
        navigate(`/profile/${username}`);
    } else {
        console.error("Username not available");
    }
  };

  const [spotifyProfileLink, setSpotifyProfileLink] = useState(''); 
  const [showShareOverlay, setShowShareOverlay] = useState(false); // Overlay for sharing profile



  const handleShowShareOverlay = async () => {
    //dont need to call php file again since we already called and stored the username

      // Extract the base URL up to the first hash (#) to avoid /home inclusion
      const baseUrl = window.location.href.split('#')[0];
  
      // Construct the profile URL with the username
      const profileLink = `${baseUrl}#/profile/${username}`;
  
      // Update state to display the shareable link
      setSpotifyProfileLink(profileLink);
      setShowMenu(false);
      setShowShareOverlay(true);
   
  };

  const handleCloseShareOverlay = () => setShowShareOverlay(false);

    

  
  // Overlay states
  const [isOverlayVisible, setIsOverlayVisible] = useState(false);
  const [isDeleteOverlayVisible, setDeleteOverlayVisible] = useState(false);

  // Form states
  const [name, setName] = useState(''); // Name input
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState(''); // Current password
  const [newPassword, setNewPassword] = useState(''); // Confirm new password

  // Password visibility states
  const [showPassword, setShowPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);

  // User data states
  const [spotifyName, setSpotifyName] = useState('');
  const [username, setUsername] = useState(''); // Displayed username

  // Loading and error states
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Notification and friend states
  const [friendName, setFriendName] = useState('');
  const [notifications, setNotifications] = useState([]);

  // Message state for form submission feedback
  const [message, setMessage] = useState(null);

  //Overlay for adding friends 
  const [showAddFriendOverlay, setShowAddFriendOverlay] = useState(false);

  //Overlay for Searching Friends By URL
  const [showProfileUrlOverlay, setShowProfileUrlOverlay] = useState(false);
  const [profileUrl, setProfileUrl] = useState('');
  
  //Overlay for Searching Friends By Name
  const [showProfileNameOverlay, setShowProfileNameOverlay] = useState(false);
  const [profileName, setProfileName] = useState('');

  //Found Friend Overlay 
  const [showFoundFriendOverlay, setShowFoundFriendOverlay] = useState(false);
  const [foundUser, setFoundUser] = useState(null);




   // Functions to open/close the Add Friend overlay
   const openAddFriendOverlay = () => setShowAddFriendOverlay(true);
   const closeAddFriendOverlay = () => setShowAddFriendOverlay(false);

   //Functions to open/close the Overylay for Searching friends by URL
   const openProfileUrlOverlay = () => {
    setShowProfileUrlOverlay(true);
    closeAddFriendOverlay(); // Close the Add Friend overlay
  };

  const closeProfileUrlOverlay = () => setShowProfileUrlOverlay(false);








  const handleSearchURL = () => {
    const match = profileUrl.match(/#\/profile\/([\w\d_]+)$/); // Matches a username format

    if (match) {
        const username = match[1];
        
        fetch(`https://se-prod.cse.buffalo.edu/CSE442/2024-Fall/cse-442l/php/profileURL.php?username=${username}`, {
            method: 'GET',
            credentials: 'include'
        })
        .then(response => response.json())
        .then(data => {
            if (data && data.username) {
                const profilePicSrc = data.profile_photo
                    ? `data:image/jpeg;base64,${data.profile_photo}` // Decode from base64
                    : profilePic; // Fallback to default profile pic

                setFoundUser({ username: data.username, profilePic: profilePicSrc });
                setShowFoundFriendOverlay(true);
                closeProfileUrlOverlay();
            } else if (data.error === "Cannot search for your own profile") {
                alert("You cannot add yourself as a friend!");
            } else {
                alert("User not found");
            }
        })
        .catch(error => {
            console.error("Error fetching user:", error);
            alert("Error fetching user data");
        });
    } else {
        alert("Invalid profile URL format. Please enter a valid profile URL.");
    }
};




// Function to handle searching by name
const handleSearchName = () => {
  if (!profileName || profileName.trim() === "") {
      alert("Please enter a valid username.");
      return;
  }

  fetch('https://se-prod.cse.buffalo.edu/CSE442/2024-Fall/cse-442l/php/getUsername.php', {
      method: 'GET',
      credentials: 'include'
  })
  .then(response => response.json())
  .then(userData => {
      if (userData.success) {
          const loggedInUsername = userData.username.trim();

          if (profileName.trim() === loggedInUsername) {
              alert("You cannot add yourself as a friend!");
              return;
          }

          fetch('https://se-prod.cse.buffalo.edu/CSE442/2024-Fall/cse-442l/php/profileNameSearch.php', {
              method: 'POST',
              headers: {
                  'Content-Type': 'application/x-www-form-urlencoded'
              },
              body: new URLSearchParams({
                  username: profileName.trim(),
                  loggedInUsername: loggedInUsername
              })
          })
          .then(response => response.json())
          .then(data => {
              if (data.success) {
                  // If user is found, check if they have a profile photo
                  const profilePicSrc = data.profile_photo
                      ? `data:image/jpeg;base64,${data.profile_photo}`
                      : profilePic; // Use default if no profile photo

                  setFoundUser({ username: profileName.trim(), profilePic: profilePicSrc });
                  setShowFoundFriendOverlay(true);
                  closeProfileNameOverlay();
              } else {
                  alert("No User Found By That Name");
              }
          })
          .catch(error => {
              console.error("Error searching for user:", error);
              alert("Error fetching user data");
          });
      } else {
          alert("Error retrieving logged-in user info.");
      }
  })
  .catch(error => {
      console.error("Error fetching logged-in user data:", error);
      alert("Error retrieving logged-in user info.");
  });
};






   //Functions to open/close the Overylay for Searching friends by Name
   const openProfileNameOverlay = () => {
    setShowProfileNameOverlay(true);
    closeAddFriendOverlay(); // Close the Add Friend overlay
  };

  const closeProfileNameOverlay = () => setShowProfileNameOverlay(false);





  

  
  // Fetch Spotify Name on mount
  useEffect(() => {
    fetch('https://se-prod.cse.buffalo.edu/CSE442/2024-Fall/cse-442l/php/getSpotifyName.php', {
      method: 'GET',
      credentials: 'include', // Ensure session cookies are included
    })
      .then(response => response.json())
      .then(data => {
        if (data && data.spotifyName) { // Check for the correct property
          setSpotifyName(data.spotifyName); // Set the Spotify name
          localStorage.setItem('spotifyName', JSON.stringify(data.spotifyName)); // Store locally for caching
        } else {
          console.error('No Spotify name found in response:', data);
        }
      })
      .catch(err => console.error('Error fetching Spotify Name:', err));
  }, []);



//function to handle deletion logic
// Function to handle deletion logic
const handleDeleteAccount = async () => {
  try {
    // Send a POST request to the delete_account.php endpoint
    const response = await fetch('https://se-prod.cse.buffalo.edu/CSE442/2024-Fall/cse-442l/php/delete_account.php', {
      method: 'POST',
      credentials: 'include', // Ensure session cookies are included
      headers: { 'Content-Type': 'application/json' },
    });

    // Parse the response from the backend
    const result = await response.json();

    // Handle success or failure based on the backend response
    if (result.success) {
      alert('Account deleted successfully.');
      navigate('/'); // Redirect to the home page on success
    } else {
      alert('Failed to delete account: ' + result.message);
    }
  } catch (error) {
    // Handle any errors during the fetch process
    console.error('Error deleting account:', error);
    alert('An error occurred while deleting the account.');
  }
};






  // Fetch Username on mount
  useEffect(() => {
    // Function to fetch username
    const fetchUsername = async () => {
      try {
        const response = await fetch('https://se-prod.cse.buffalo.edu/CSE442/2024-Fall/cse-442l/php/getUsername.php', {
          method: 'GET',
          credentials: 'include', // Include credentials if necessary
        });

        if (!response.ok) {
          throw new Error('Network response was not ok');
        }

        const data = await response.json();
        if (data.success) {
          setUsername(data.username); // Update state with username
          setName(data.username); // Pre-populate the form input
        } else {
          setError(data.message); // Handle any error messages from the backend
        }
      } catch (err) {
        setError(err.message); // Set error state if the fetch fails
      } finally {
        setLoading(false); // Stop loading regardless of success or failure
      }
    };
    fetchUsername();
  }, []); // Empty dependency array means this runs once on mount

  // Handle form input changes
  const handleNameChange = (e) => setName(e.target.value);
  const handleEmailChange = (e) => setEmail(e.target.value);
  const handlePasswordChange = (e) => setPassword(e.target.value);
  const handleNewPasswordChange = (e) => setNewPassword(e.target.value);

  // Toggle password visibility
  const togglePasswordVisibility = () => setShowPassword(!showPassword);
  const toggleNewPasswordVisibility = () => setShowNewPassword(!showNewPassword);


    // Password strength validation
    const validatePasswordStrength = (password) => {
      const minLength = 8;
      const hasUpperCase = /[A-Z]/.test(password);
      const hasLowerCase = /[a-z]/.test(password);
      const hasNumber = /\d/.test(password);
      const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);
  
      return password.length >= minLength && hasUpperCase && hasLowerCase && hasNumber && hasSpecialChar;
    };


  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate new password strength
    if (!validatePasswordStrength(newPassword)) {
      setMessage({ text: "Password must be at least 8 characters long, contain uppercase and lowercase letters, a number, and a special character.", type: "error" });
      return;
    }

    const formData = {
      username: name,
      email,
      password,
      confirm_password: newPassword,
    };

    try {
      const response = await fetch("https://se-prod.cse.buffalo.edu/CSE442/2024-Fall/cse-442l/php/update_settings.php", {
        method: "POST",
        credentials: 'include', // Ensure session cookies are included
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData), // Send the form data as JSON
      });

      const result = await response.json(); // Get the JSON response

      // Handle success or error from the backend response
      if (result.success) {
        setMessage({ text: result.message, type: "success" });
        setUsername(name); // Update the displayed username
        // Optionally, reset other form fields
        // setEmail('');
        // setPassword('');
        // setNewPassword('');
      } else {
        setMessage({ text: result.message, type: "error" });
      }
    } catch (error) {
      setMessage({ text: "An error occurred. Please try again.", type: "error" });
    }
  };

  // Handle overlay toggles
  const toggleOverlay = () => setIsOverlayVisible(!isOverlayVisible);
  const toggleDeleteOverlay = () => setDeleteOverlayVisible(!isDeleteOverlayVisible);



  // Handle adding a friend
  const handleAddFriend = () => {
    if (friendName.trim()) {
      setNotifications([...notifications, `Friend request sent to ${friendName}`]);
      setFriendName(''); // Clear the input after sending
    }
  };

  // Render loading or error message if applicable
  if (loading) {
    return <div>Loading...</div>;
  }

  if (error) {
    return <div>Error: {error}</div>;
  }


  // Placeholder for upload photo function
const handleUploadPhoto = () => {
  console.log("Photo uploaded!"); // Replace with your upload logic
  toggleOverlay(); // Close the overlay after action
};











  return (
    <div className="desktop">








{/*Hamburger Menu*/}
<header>
        <button style={styles.menuToggle} onClick={toggleMenu}>
        <div
          style={{
            ...styles.hamburger,
            transform: showMenu ? 'rotate(45deg)' : 'none',
          }}
></div>
        <div
          style={{
            ...styles.hamburger,
            opacity: showMenu ? 0 : 1,
          }}
        ></div>
        <div
          style={{
            ...styles.hamburger,
            transform: showMenu ? 'rotate(-45deg)' : 'none',
          }}
        ></div>
      </button>
      </header>
      {showMenu && (
  <div
    ref={menuRef}
    style={{
      ...styles.menu,
      ...(showMenu ? styles.menuVisible : {}),
    }}
>
    <ul style={styles.menuList}>
      <li style={styles.menuItem} onClick={() => navigate('/home')}>
        <img src={homeIcon} alt="Home" style={styles.icon} /> Home
      </li>
      <li style={styles.menuItem} onClick={handleProfileClick}>
        <img src={profileIcon} alt="Profile" style={styles.icon} /> Profile
      </li>
      <li style={styles.menuItem} onClick={handleShowShareOverlay}>
        <img src={shareIcon} alt="Share Account" style={styles.icon} /> Share Account
      </li>
      <li style={styles.menuItem} onClick={() => navigate('/settings')}>
        <img src={settingsIcon} alt="Settings" style={styles.icon} /> Settings
      </li>
      <li style={styles.menuItem} onClick={() => navigate('/')}>
        <img src={logoutIcon} alt="Logout" style={styles.icon} /> Logout
      </li>
    </ul>
  </div>
)}

{showShareOverlay && (
        <div style={styles.shareoverlay}>
          <div style={styles.shareoverlayContent}>
            <button style={styles.sharecloseButton} onClick={handleCloseShareOverlay}>Close</button>
            <p style={styles.shareMessage}>Your TBD Profile Link:</p>
            <div style={styles.shareurlbox}>
            <a href={spotifyProfileLink} target="_blank" rel="noopener noreferrer" style={{color: 'black'}}> 
              {spotifyProfileLink}
            </a>
            </div>
          </div>
        </div>
      )}





      <div className="contain">
        
        
        
        {/* FRIENDS MANAGEMENT */}
        <div className="friends-tab">
          {/* Overlay shown on hover */}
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
            
            <button className="add-button" onClick={openAddFriendOverlay}>
            Add Friend
            </button>

          </div>
        </div>





{/* Add Friend Overlay */}
{showAddFriendOverlay && (
        <div className="overlay">
          <div className="overlay-content">
            <button className="add-friend-close-btn" onClick={closeAddFriendOverlay}>X</button>
            <h2>Add a Friend!</h2>
            <div className="overlay-buttons">
              <button onClick={openProfileNameOverlay}>Search By Name</button>
              <button onClick={openProfileUrlOverlay}>Search By Profile URL</button>
            </div>
          </div>
        </div>
      )}


    {/* Search By Profile URL Overlay */}
    {showProfileUrlOverlay && (
        <div className="overlay">
        <div className="overlay-content">
            <button className="add-friend-close-btn" onClick={closeProfileUrlOverlay}>X</button>
            <h2>Find Friends by Profile URL</h2>
            <input
                type="text"
                placeholder="Enter Profile URL"
                className="profile-url-input"
                value={profileUrl}
                onChange={(e) => setProfileUrl(e.target.value)}
            />
            <button className="search-profile-url-btn" onClick={handleSearchURL}>
                Search
            </button>
        </div>
    </div>
      )}

  {/* Search By profile name Overlay */}
  {showProfileNameOverlay && (
        <div className="overlay">
        <div className="overlay-content">
            <button className="add-friend-close-btn" onClick={closeProfileNameOverlay}>X</button>
            <h2>Find Friends by Name!</h2>
            <input
                type="text"
                placeholder="Enter TBD Username"
                className="profile-url-input"
                value={profileName}
                onChange={(e) => setProfileName(e.target.value)}
            />
            <button className="search-profile-url-btn" onClick={handleSearchName}>
                Search
            </button>
        </div>
    </div>
      )}

{showFoundFriendOverlay && foundUser && (
    <div className="overlay">
        <div className="found-friend-content">
            <button className="found-friend-close-btn" onClick={() => setShowFoundFriendOverlay(false)}>X</button>
            <img src={foundUser.profilePic} alt="Profile" className="found-friend-profile-pic" />
            <h2 className="found-friend-username">{foundUser.username}</h2>
            <button className="found-friend-add-btn" onClick={() => {
              setNotifications([...notifications, `Friend request sent to ${foundUser.username}`]);

                setShowFoundFriendOverlay(false);
            }}>
                Add Friend
            </button>
        </div>
    </div>
)}










        

        {/* CHANGE INFO */}
        <div className="infoChange">
          <div className="infoPurpleBox">
            <div className="name">Name</div>
            <div className="email">Email</div>

            {/* TEXT BOX FOR NAME */}
            <input 
              type="text" 
              id="nameInput" 
              value={name} 
              onChange={handleNameChange} // Update state on change
              placeholder="Enter Name" // Placeholder text
              className="name-input" // Add a class for styling
            />

            {/* TEXT BOX FOR EMAIL */}
            <input 
              type="email" 
              id="emailInput" 
              value={email} 
              onChange={handleEmailChange} // Update state on change
              placeholder="Enter Email" // Placeholder text
              className="email-input" // Add a class for styling
            />

            {/* PASSWORD FIELD */}
            <div className="password">Password</div>
            <div className="confirmPassword">Confirm Password</div>
            
            <div className="password-input-container">
              <input 
                type={showPassword ? 'text' : 'password'} // Toggle between text and password
                id="passwordInput" 
                value={password} 
                onChange={handlePasswordChange} 
                placeholder="Password..." 
                className="password-input" 
              />
              <button className="toggle-password" onClick={togglePasswordVisibility} type="button">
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
              <button className="toggle-password2" onClick={toggleNewPasswordVisibility} type="button">
                <img 
                  src={showNewPassword ? closedEye : openEye}
                  alt="Toggle New Password Visibility"
                  className="toggle-password-icon2"
                />
              </button>
            </div>

            {/* Button to Confirm Update */}
            <button 
              className="updateButton" 
              onClick={handleSubmit}  // Connect the handleSubmit function to the button's onClick event
            >
              Update
            </button>

            {/* Display message if any */}
            {message && (
              <div className={`message ${message.type}`}>
                {message.text}
              </div>
            )}
            
          </div>
        </div>

        {/* ACCOUNT MANAGEMENT */}
        <div className="account-management">
          <div className="accManagementBox">
            <span className="signOut" onClick={() => navigate('/')}>
              Sign Out
            </span>
            
            <span className="deleteAcc" onClick={toggleDeleteOverlay}>
              Delete Account
            </span>
          </div>
        </div>

        {/* Delete Account Overlay */}
        {isDeleteOverlayVisible && (
          <div className="delOverlay">
            <div className="delOverlay-content">
              <h1>Account Deletion</h1>
              <h2>Are You Sure You Want to Delete This Account?</h2>
              <h3>Warning: This Action is Permanent</h3>
              <div className="delOverlay-buttons">
                <button
                  className="delete-button" 
                  onClick={() => { 
                    handleDeleteAccount(); 
                    navigate('/'); 
                  }}
                >
                  Delete
                </button>
                
                <button className="cancel-button" onClick={toggleDeleteOverlay}>Cancel</button>
              </div>
            </div>
          </div>
        )}

        {/* Cancel Button */}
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
          onClick={() => navigate('/home')} // Navigates to /home when clicked
        >
          <img 
            src={xSign} 
            alt="Cancel"
          />
        </button>

        {/* USERNAME PROFILE PIC */}
        <div className="mainProfile">
          <div className="mainProfilePic" />

          <button 
            className="changePicButt" 
            onClick={toggleOverlay} // Open overlay on click
          >
            <div className="coming-soon-overlay">Coming Soon</div>
            Change Photo
          </button>


          {/* Overlay for profile pic */}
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
            
          <div className="username" >{username}</div>
        </div>

        {/* Spotify Link Section */}
        <div className="spotify-tab">
          <div className="spotifyBox">
            <div className="spotifyCustomLogo">
              <div className="ellipse" />
              <img className="spotifyLogoPic" alt="Spotifylogo" src={spotifylogo1} />
            </div>

            <div className="spotifyName">{spotifyName || 'Not Connected'}</div>

            <div className="spotifyButtonBox">
              {/* Spotify Button */}
              <button 
                className="spotifyButton" 
                onClick={() => navigate('/spotify')} // Navigate to Spotify when clicked
              >
                Use Different Account
              </button>
            </div>
          </div>
        </div>

        <div className="pageSettingsLabel">Settings</div>
      </div>
    </div>
  );
};

const styles={
  
  shareoverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    backgroundColor: 'rgba(0,0,0,0.7)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 2000,
  },
  shareoverlayContent: {
    backgroundColor: '#D9D9D9',
    padding: '20px',
    borderRadius: '10px',
    width: '80%',
    maxWidth:'580px',
    maxHeight: '80%',
    overflowY: 'auto',
    textAlign: 'left', // Ensure left-aligned content
    boxShadow: '0 4px 10px rgba(0, 0, 0, 0.25)', // Adds a shadow for depth
  },
  sharecloseButton: {
    backgroundColor: '#990F02',
    color: 'white',
    border: 'none',
    padding: '12px 20px',
    cursor: 'pointer',
    fontSize: '1.4em',
    borderRadius: '30px', // Rounded button for a modern look
    boxShadow: '0 2px 5px rgba(0, 0, 0, 0.2)', // Shadow for the button
    transition: 'background-color 0.3s ease, transform 0.2s ease', // Smooth hover effect
    fontFamily:'Pavanam',
   
    top: '20px',
    right: '20px',
  },
  shareMessage: {
    color: '#990F02', // Bold red to match your theme
    fontWeight: 'bold', // Makes the text stand out more
    fontSize: '1.8em', // Larger size for prominence
    margin: '20px 0', // Adds spacing
    textAlign: 'center', // Centers the message for better layout
    letterSpacing: '0.05em', // Adds slight spacing between letters for a clean look
    lineHeight: '1.4', // Ensures good readability
    fontFamily: 'Pavanam',
},
shareurlbox: {
  textAlign: 'center', // Centers the message 
  backgroundColor: '#c5c5c5', 
  padding: '15px 20px', 
  borderRadius: '10px', // Rounded corners for a modern look
},





  //for menu 
  menuToggle: {
   position: 'fixed',
   top: '45px',
   right: '30px',
   backgroundColor: 'transparent',
   border: 'none',
   cursor: 'pointer',
   zIndex: 1100, // Higher z-index to ensure visibility over menu
 },
 hamburger: {
   width: '30px',
   height: '4px',
   backgroundColor: '#fff',
   margin: '5px 0',
   transition: 'transform 0.3s ease, opacity 0.3s ease',
   zIndex: 1100, 
   color: '#000000',
 },
 menu: {
   position: 'fixed',
   top: 0,
   right: 0,
   height: '100%',
   backgroundColor: '#fff',
   width: '250px',
   boxShadow: '0 4px 8px rgba(0, 0, 0, 0.2)',
   padding: '20px 0',
   zIndex: 1100, // Lower than menuToggle but still above most elements
   transform: 'translateX(100%)', // Start off-screen
   opacity: 0,
   visibility: 'hidden',
   transition: 'transform 0.3s ease, opacity 0.3s ease, visibility 0.3s ease',
   borderRadius: '0',  // Remove rounded corners for full height    
 },
 menuVisible: {
   transform: 'translateX(0)', // Slide into view
   opacity: 1,
   visibility: 'visible',
   transition: 'transform 0.3s ease, opacity 0.3s ease, visibility 0.3s ease',
   zIndex: 1100,
 },
 menuList: {
   listStyle: 'none',
   padding: 0,
   margin: 0,
   zIndex: 1100,
 },
 menuItem: {
   display: 'flex',
   alignItems: 'center',
   padding: '15px 20px',
   cursor: 'pointer',
   color: '#000',
   fontSize: '1.2em',
   fontWeight: 'bold',
   zIndex: 1100,
 },
 icon: {
   width: '20px',
   height: '20px',
   marginRight: '15px',
   color:'#000',
   zIndex: 1100
 },

 container: {
   padding: '20px',
   backgroundColor: '#1c1c1c',
   color: '#fff',
   fontFamily: 'Arial, sans-serif',
   minHeight: '100vh',
   zIndex: 1100,
 },
 header: {
   display: 'flex',
   justifyContent: 'space-between',
   alignItems: 'center',
   zIndex: 1100,
 },
 logo: {
   fontSize: '2em',
   color: '#D32F2F',
   zIndex: 1100,
 },
}
