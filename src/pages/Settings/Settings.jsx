import React, { useEffect, useState, useRef } from 'react'; //for hamburger menu
import spotifylogo1 from "../../asset/spotifylogo-1.png";
import openEye from "../../asset/eyeOpen.png";
import closedEye from "../../asset/eyeClosed.png";
import "./settingsStyle.css";
import xSign from "../../asset/x-sign.png";
import { useNavigate } from 'react-router-dom';
import './mobile.css'; // Adjust the path as needed
import profilePic from '../../asset/image.png';
import profileImage from '../../asset/image.png';


import homeIcon from './homeIcon.png';
import profileIcon from './profileIcon.png';
import shareIcon from './shareIcon.png';
import settingsIcon from './settingsIcon.png';
import logoutIcon from './logoutIcon.png';



export const Settings = () => {
  const navigate = useNavigate();

  //Stuff For changing info 


  //For change Info Overlay 
  const [showChangeInfoOverlay, setShowChangeInfoOverlay] = useState(false); // Controls visibility
  const [currentPassword, setCurrentPassword] = useState(""); // Holds the current password input

  // Handler to open the Change Info Overlay
  const openChangeInfoOverlay = () => {
    setShowChangeInfoOverlay(true);
  };

  //Handler to close Change Info Overlay 
  const closeChangeInfoOverlay = () => {
    setShowChangeInfoOverlay(false);
    setCurrentPassword(""); // Reset input when closing
  };

  // Hook up to existing "Update" button
  const handleUpdate = () => {
    openChangeInfoOverlay(); // Show the overlay when Update is clicked
  };

  // Handler for Confirm Button in the Overlay
  const handleConfirmPassword = async () => {
    if (!currentPassword) {
      alert("Please enter your current password.");
      return;
    }
    try {
        // Validate the current password
        const response = await fetch("https://se-prod.cse.buffalo.edu/CSE442/2024-Fall/cse-442l/php/validate_password.php", {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ current_password: currentPassword }),
        });
    
        const result = await response.json();
    
        if (result.success) {
          closeChangeInfoOverlay();
          // Proceed with form submission or other logic here
          await handleSubmit(); // Call the original update logic
        } else {
          closeChangeInfoOverlay();
          setMessage({ text: "Wrong Password Entered, Try Again", type: "error" });
          return;
        }
      } catch (error) {
        alert("An error occurred. Please try again later.");
      }
    };

    const handleSubmit = async () => {

      // Check if a new password is being provided and validate its strength
      if (newPassword && !validatePasswordStrength(newPassword)) {
        setMessage({
          text: "Password must be at least 8 characters, contain upper and lowercase letters, a number, and a special character.",
          type: "error",
        });
        return;
      }
  
      if (name && !validateUsername(name)) {
        setMessage({
          text: "Username can only contain lowercase letters, numbers, underscores, and periods.",
          type: "error",
        });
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
            credentials: "include", // Ensure session cookies are included
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify(formData), // Send the form data as JSON
          });
  
          const result = await response.json(); // Get the JSON response
  
          // Handle success or error from the backend response
          if (result.success) {
            setMessage({ text: result.message, type: "success" });
            


            if (name) {
              setUsername(name); // Update the displayed username if provided
            } else {
              // Fetch the current username if no new username was provided
              const usernameResponse = await fetch("https://se-prod.cse.buffalo.edu/CSE442/2024-Fall/cse-442l/php/getUsername.php", {
                method: "GET",
                credentials: "include", // Ensure session cookies are included
              });
              const usernameResult = await usernameResponse.json();
              if (usernameResult.username) {
                setUsername(usernameResult.username); // Set the username to the current one
              }
            }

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

            // Password strength validation
    const validatePasswordStrength = (password) => {
        const minLength = 8;
        const hasUpperCase = /[A-Z]/.test(password);
        const hasLowerCase = /[a-z]/.test(password);
        const hasNumber = /\d/.test(password);
        const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);
    
        return password.length >= minLength && hasUpperCase && hasLowerCase && hasNumber && hasSpecialChar;
      };
  
      //Username restrictions
      const validateUsername = (username) => {
        const usernameRegex = /^[a-z0-9._]+$/; // Only lowercase letters, numbers, underscores, and periods
        return usernameRegex.test(username);
      };
    


    //for hamburger menu
    const menuRef = useRef(null); // Ref for the menu element
    const [showMenu, setShowMenu] = useState(false); // Toggle for hamburger menu
    const [followedUsers, setFollowedUsers] = useState([]);
 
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
      fetch('https://se-prod.cse.buffalo.edu/CSE442/2024-Fall/cse-442l/php/getSettingProfilePhoto.php', {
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

  
    const refreshFollowedUsers = () => {
      fetch(`https://se-prod.cse.buffalo.edu/CSE442/2024-Fall/cse-442l/php/getFollowedUsers.php?username=${username}`, {
        method: 'GET',
        credentials: 'include',
      })
        .then((response) => response.json())
        .then((data) => {
          if (data.success) {
            setFollowedUsers(data.followedUsers);
          } else {
            console.error(data.message);
          }
        })
        .catch((err) => console.error('Error refreshing followed users:', err));
    };
    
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

  const addNotification = (message) => {
    const newNotification = { id: Date.now(), text: message };
  
    setNotifications((prev) => [...prev, newNotification]);
  
    // Automatically remove notification after 5 seconds
    setTimeout(() => {
      setNotifications((prev) => prev.filter((notif) => notif.id !== newNotification.id));
    }, 5000);
  };
  

  const handleUnfollowUser = (username) => {
    fetch('https://se-prod.cse.buffalo.edu/CSE442/2024-Fall/cse-442l/php/unfollowUser.php', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ friendUsername: username }),
    })
      .then((response) => response.json())
      .then((data) => {
        if (data.success) {
          addNotification(`Unfollowed ${username}`);
          setIsFollowing(false); // Update follow status
        refreshFollowedUsers(); // Refresh the followed users list
          setFollowedUsers((prev) =>
            prev.filter((user) => user.username !== username)
          );
        } else {
          alert(`Failed to unfollow: ${data.message}`);
        }
      })
      .catch((error) => console.error('Error unfollowing user:', error));
  };
  
  // Overlay states
  const [isOverlayVisible, setIsOverlayVisible] = useState(false);
  const [isDeleteOverlayVisible, setDeleteOverlayVisible] = useState(false);
  const [newProfilePhoto, setNewProfilePhoto] = useState(null);
  const [isFollowing, setIsFollowing] = useState(false);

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
    const match = profileUrl.match(/#\/profile\/([\w\d_.]+)$/); // Allow periods in usernames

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

  useEffect(() => {
    const fetchUsername = async () => {
      try {
        const response = await fetch('https://se-prod.cse.buffalo.edu/CSE442/2024-Fall/cse-442l/php/getUsername.php', {
          method: 'GET',
          credentials: 'include',
        });
  
        const data = await response.json();
        if (data.success && data.username) {
          setUsername(data.username); // set username 
        } else {
          console.error("Failed to fetch username:", data.message);
        }
      } catch (error) {
        console.error("Error fetching username:", error);
      }
    };
  
    fetchUsername();
  }, []);
  useEffect(() => {
    fetch(`https://se-prod.cse.buffalo.edu/CSE442/2024-Fall/cse-442l/php/getFollowedUsers.php?username=${username}`, {
      method: 'GET',
      credentials: 'include',
    })
      .then((response) => response.json())
      .then((data) => {
        if (data.success) {
          setFollowedUsers(data.followedUsers);
        } else {
          console.error(data.message);
        }
      })
      .catch((err) => console.error('Error fetching followed users:', err));
  }, [username]); // Run only once on mount
  
  
const checkFollowStatus = (friendUsername) => {
  fetch('https://se-prod.cse.buffalo.edu/CSE442/2024-Fall/cse-442l/php/checkFollowStatus.php', {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({
      friendUsername: friendUsername,
    }),
  })
    .then((response) => response.json())
    .then((data) => {
      if (data.success) {
        setIsFollowing(data.following); // Update state with follow status
      } else {
        console.error(data.message);
      }
    })
    .catch((error) => console.error('Error checking follow status:', error));
};


// Function to handle searching by name
const handleSearchName = () => {
  if (!profileName.trim()) {
    alert("Please enter a valid username.");
    return;
  }

  fetch('https://se-prod.cse.buffalo.edu/CSE442/2024-Fall/cse-442l/php/getUsername.php', {
    method: 'GET',
    credentials: 'include',
  })
    .then((response) => response.json())
    .then((userData) => {
      if (userData.success) {
        const loggedInUsername = userData.username.trim();

        if (profileName.trim() === loggedInUsername) {
          alert("You cannot add yourself as a friend!");
          return;
        }

        fetch('https://se-prod.cse.buffalo.edu/CSE442/2024-Fall/cse-442l/php/profileNameSearch.php', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: new URLSearchParams({
            username: profileName.trim(),
            loggedInUsername,
          }),
        })
          .then((response) => response.json())
          .then((data) => {
            if (data.success) {
              const profilePicSrc = data.profile_photo
                ? `data:image/jpeg;base64,${data.profile_photo}`
                : profilePic;
              setFoundUser({ username: data.username, profilePic: profilePicSrc });
              checkFollowStatus(data.username);
              setShowFoundFriendOverlay(true);
              closeProfileNameOverlay(); // Close the overlay
            } else {
              alert("No User Found By That Name");
            }
          });
      }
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

  fetch(`https://se-prod.cse.buffalo.edu/CSE442/2024-Fall/cse-442l/php/getSpotifyName.php?username=${encodeURIComponent(username)}`, {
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
}, [username]); // Dependency array includes 'username'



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



  // Handle overlay toggles
  const toggleOverlay = () => setIsOverlayVisible(!isOverlayVisible);
  const toggleDeleteOverlay = () => setDeleteOverlayVisible(!isDeleteOverlayVisible);



  // Handle adding a friend
  // Handle adding a friend
  const handleAddFriend = (friendUsername) => {
    if (!friendUsername) {
      alert("Invalid username!");
      return;
    }
  
    // Close the overlay before sending the request
    setShowFoundFriendOverlay(false);
  
    fetch('https://se-prod.cse.buffalo.edu/CSE442/2024-Fall/cse-442l/php/addFriend.php', {
      method: 'POST',
      credentials: 'include', // Include session cookies
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        friendUsername: friendUsername, // The username of the friend to add
      }),
    })
      .then((response) => response.json())
      .then((data) => {
        if (data.success) {
          // Add notification
          addNotification(`Followed ${friendUsername} successfully`);
          refreshFollowedUsers(); 
          setIsFollowing(true);
  
          // Fetch followed users again to update the list
          fetch('https://se-prod.cse.buffalo.edu/CSE442/2024-Fall/cse-442l/php/getFollowedUsers.php', {
            method: 'GET',
            credentials: 'include',
          })
            .then((response) => response.json())
            .then((data) => {
              if (data.success) {
                setFollowedUsers(data.followedUsers); // Update the list dynamically
              } else {
                console.error(data.message);
              }
            })
            .catch(err => console.error('Error fetching followed users:', err));
        } else {
          alert(`Failed to add friend: ${data.message}`);
        }
      })
      .catch((error) => {
        console.error('Error adding friend:', error);
        alert('An error occurred. Please try again.');
      });
  };
  
  // Render loading or error message if applicable
  if (loading) {
    return <div>Loading...</div>;
  }

  if (error) {
    return <div>Error: {error}</div>;
  }

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setNewProfilePhoto(e.target.files[0]);
    }
  };


  // Placeholder for upload photo function
  const handleUploadPhoto = async () => {
    if (!newProfilePhoto) {
      alert("Please select a photo to upload.");
      return;
    }
  
    const formData = new FormData();
    formData.append("profile_photo", newProfilePhoto);
  
    try {
      const response = await fetch("https://se-prod.cse.buffalo.edu/CSE442/2024-Fall/cse-442l/php/uploadProfilePhoto.php", {
        method: "POST",
        credentials: "include",
        body: formData,
      });
  
      const result = await response.json();
  
      if (result.success) {
        alert("Photo uploaded successfully!");
        setProfilePhoto(URL.createObjectURL(newProfilePhoto)); // Update profile photo preview
      } else {
        alert("Failed to upload photo: " + result.message);
      }
    } catch (error) {
      console.error("Error uploading photo:", error);
      alert("An error occurred while uploading the photo.");
    }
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
  <h1 style={{ marginBottom: '10px', fontSize: '1.5rem' }}>Following</h1>

  {/* Followed Users */}
  <div className="following-section" style={{ marginBottom: '10px' }}>
  {followedUsers.length > 0 ? (
    followedUsers.map((user, index) => (
      <div
        key={index}
        className="followed-user"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between', // Add space between items
          padding: '10px',
          backgroundColor: '#fff',
          borderRadius: '20px',
          marginBottom: '10px',
          border: '1px solid #ddd',
          boxShadow: '0 2px 5px rgba(0, 0, 0, 0.1)',
        }}
      >
        <div
          onClick={() => navigate(`/profile/${user.username}`)}
          style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}
        >
          <img
            src={
              user.profile_photo
                ? `data:image/jpeg;base64,${user.profile_photo}`
                : profilePic
            }
            alt={`${user.username}'s profile`}
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '50%',
              marginRight: '10px',
              border: '1px solid #ccc',
            }}
          />
          <span style={{ fontSize: '1rem', fontWeight: '500' }}>
            {user.username}
          </span>
        </div>
        <div>
          <button
            className="remove-btn"
            style={{
              backgroundColor: 'transparent',
              color: '#FF0000',
              border: 'none',
              cursor: 'pointer',
              fontSize: '1.5rem',
              lineHeight: '1',
            }}
            onClick={() => handleUnfollowUser(user.username)}
          >
            ✖
          </button>
        </div>
      </div>
    ))
  ) : (
    <p style={{ padding: '10px', backgroundColor: '#f5f5f5', borderRadius: '5px' }}>
      You are not following anyone yet.
    </p>
  )}
</div>


  {/* Add Friend Button */}
  <div className="add-friend">
    <button
      className="add-button"
      onClick={openAddFriendOverlay}
      style={{
        padding: '8px 16px',
        backgroundColor: '#990F02',
        color: '#fff',
        border: 'none',
        borderRadius: '5px',
        fontSize: '0.9rem',
        cursor: 'pointer',
      }}
    >
      Follow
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
{showProfileUrlOverlay && (
  <div
    className="overlay"
    onClick={closeProfileUrlOverlay} // Close overlay when clicking the background
  >
    <div
      className="overlay-content"
      onClick={(e) => e.stopPropagation()} // Prevent closing when clicking inside the content
    >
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
{showProfileNameOverlay && (
  <div
    className="overlay"
    onClick={closeProfileNameOverlay} // Close overlay when clicking the background
  >
    <div
      className="overlay-content"
      onClick={(e) => e.stopPropagation()} // Prevent closing when clicking inside the content
    >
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
    <div className="overlay-content" style={{ textAlign: "center", padding: "20px", position: "relative" }}>
      {/* Close Button */}
      <button
        className="close-btn"
        onClick={() => setShowFoundFriendOverlay(false)}
        style={{
          position: "absolute",
          top: "10px",
          right: "10px",
          backgroundColor: "#FF0000", // Red background
          color: "#FFFFFF", // White text
          border: "none",
          borderRadius: "50%",
          width: "30px",
          height: "30px",
          fontSize: "18px",
          fontWeight: "bold",
          cursor: "pointer",
        }}
      >
        ✖
      </button>

      {/* Profile Details */}
      <img
        src={foundUser.profilePic}
        alt="Profile"
        className="found-friend-profile-pic"
        style={{
          width: "100px",
          height: "100px",
          borderRadius: "50%",
          marginBottom: "10px",
        }}
      />
      <h2 style={{ fontSize: "1.5rem", fontWeight: "bold" }}>{foundUser.username}</h2>

      {/* Follow/Unfollow Button */}
      <button
        className="toggle-follow-btn"
        style={{
          backgroundColor: isFollowing ? "#FF0000" : "#4CAF50", // Red for "Following", Green for "Follow"
          color: "white",
          border: "none",
          padding: "10px 20px",
          fontSize: "1rem",
          cursor: "pointer",
          borderRadius: "5px",
        }}
        onClick={() => {
          if (isFollowing) {
            handleUnfollowUser(foundUser.username); // Unfollow logic
          } else {
            handleAddFriend(foundUser.username); // Follow logic
          }
        }}
      >
        {isFollowing ? "Following" : "Follow"}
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
          <button className="updateButton" onClick={openChangeInfoOverlay}>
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

      

      {/* USERNAME PROFILE PIC */}
      <div className="mainProfile">
        <div className="mainProfilePic" 
        style={{
      backgroundImage: `url(${profilePhoto || profileImage})`, 
      backgroundSize: 'cover', 
      backgroundPosition: 'center', 
    }}
  />
        <button 
          className="changePicButt" 
          onClick={toggleOverlay} // Open overlay on click
        >
          Change Photo
        </button>


        {/* Overlay for profile pic */}
        {isOverlayVisible && (
  <div className="overlay">
    <div className="overlay-content">
      <h1>Change Profile Photo</h1>
      <h3>Your Photo Must be 200x200</h3>
      <h3>Maximum image size is 4GB</h3>
      <input
        type="file"
        accept="image/*"
        onChange={handleFileChange} // Set the selected file
        style={{ margin: "10px 0" }}
      />
      <div className="overlay-buttons">
        <button onClick={handleUploadPhoto}>Upload Photo</button>
        <button onClick={toggleOverlay}>Cancel</button>
      </div>
    </div>
  </div>
)}


      {/* Change Info Overlay */}
      {showChangeInfoOverlay && (
      <div
        className="overlay"
        onClick={closeChangeInfoOverlay} // Close overlay when clicking the background
      >
        <div
          className="overlay-content"
          onClick={(e) => e.stopPropagation()} // Prevent closing when clicking inside the content
        >
          <button className="add-friend-close-btn" onClick={closeChangeInfoOverlay}>
            X
          </button>
          <h2>Enter Current Password</h2>
          <input
            type="password"
            placeholder="Enter your current password"
            className="profile-url-input"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
          />
          <button className="search-profile-url-btn" onClick={handleConfirmPassword}>
            Confirm Changes
          </button>
        </div>
      </div>
    )}





          
        <div className="username" >{username}</div>
      </div>

      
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
    padding: '10px 18px',
    cursor: 'pointer',
    fontSize: '1.4em',
    borderRadius: '30px', // Rounded button for a modern look
    boxShadow: '0 2px 5px rgba(0, 0, 0, 0.2)', // Shadow for the button
    fontFamily:'Squada One',
   
    top: '20px',
    right: '20px',
  },
  shareMessage: {
    color: '#990F02', // Bold red to match your theme
    fontWeight: '500', // Makes the text stand out more
    fontSize: '2.7em', // Larger size for prominence
    margin: '2px 0', // Adds spacing
    textAlign: 'center', // Centers the message for better layout
    letterSpacing: '0.05em', // Adds slight spacing between letters for a clean look
    lineHeight: '1.0', // Ensures good readability
    fontFamily: 'Squada One',
},
shareurlbox: {
  textAlign: 'center', // Centers the message 
  backgroundColor: '#c5c5c5', 
  padding: '15px 20px', 
  borderRadius: '10px', // Rounded corners for a modern look
  fontFamily: 'Pavanam',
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
