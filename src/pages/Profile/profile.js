import React, { useEffect, useState, useRef } from 'react'; //for hamburger menu
import { useParams } from 'react-router-dom';


import './profile.css';
import profileIcon from '../../asset/Generic_avatar.png';
import gear from '../../asset/gear.png';
import xSign from "../../asset/x-sign.png";

import { useParams, useNavigate } from 'react-router-dom'; 
import homeIcon from './homeIcon.png';
import profileIcon2 from './profileIcon.png';
import shareIcon from './shareIcon.png';
import settingsIcon from './settingsIcon.png';
import logoutIcon from './logoutIcon.png';


const Profile = () => {
  const [profile, setProfile] = useState({
    tdbName: '',
    spotifyName: '',
    spotifyLink: 'https://open.spotify.com/',
  });

  const [setUsername] = useState('');


const [isFollowing, setIsFollowing] = useState(false);

  const [followedUsers, setFollowedUsers] = useState([]);
  
  //const [username, setUsername] = useState('');
  const { username } = useParams();  // Get the username from the URL
  const [loggedInUsername, setLoggedInUsername] = useState(null);
  

  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [playlists, setPlaylists] = useState([]);
  const [profilePhoto, setProfilePhoto] = useState(profileIcon); // Default to profileIcon

  //for hamburger menu
  const menuRef = useRef(null); // Ref for the menu element
  const [showMenu, setShowMenu] = useState(false); // Toggle for hamburger menu
  const toggleMenu = () => setShowMenu((prev) => !prev);
  const { username } = useParams();
  const [name, setName] = useState('');
  const navigate = useNavigate();
/*
  //USERNAME
  useEffect(() => {
    // Function to fetch username
    const fetchUsername = async () => {
      try {
        const response = await fetch('https://se-dev.cse.buffalo.edu/CSE442/2024-Fall/asaha5/TBD/php/getUsername.php', {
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
  }, []);*/
  const handleSettingsClick = () => {
    navigate('/settings');
  };

  const handleXClick = () => {
    navigate('/home');
  };

  // Fetch Spotify name
useEffect(() => {
  const fetchSpotifyName = async () => {
      try {

          // Pass the username in the query parameter
          const response = await fetch(`https://se-dev.cse.buffalo.edu/CSE442/2024-Fall/skim243/php/getSpotifyName.php?username=${username}`, {
              credentials: 'include',
          });

          const data = await response.json();
          if (data?.spotifyName) {
              // Update the Spotify name, even if it's "Not Connected"
              setProfile((prev) => ({ ...prev, spotifyName: data.spotifyName }));
          } else {
              console.error('Error fetching Spotify Name:', data.error || 'Unknown error');
              setProfile((prev) => ({ ...prev, spotifyName: 'Not Connected' }));
          }

      } catch (err) {
          console.error('Error fetching Spotify Name:', err);
          setProfile((prev) => ({ ...prev, spotifyName: 'Not Connected' }));
      }
  };

  if (username) {
      fetchSpotifyName();
  }
}, [username]);

  // Fetch logged-in user's username (for settings button disappearing) 
 useEffect(() => {
  const fetchUsername = async () => {
      try {
//new line for search implementation
        const response = await fetch('https://se-dev.cse.buffalo.edu/CSE442/2024-Fall/asaha5/TBD/php/getUserProfile.php?username=${encodeURIComponent(username)}');
        const data = await response.json();
        if (data.success) {
          setUsername(data.username);
          setProfile(prev => ({ ...prev, tdbName: data.username }));
        } else {
          setError(data.message);
        }



          const response = await fetch('https://se-dev.cse.buffalo.edu/CSE442/2024-Fall/skim243/php/getUsername.php', {
              method: 'GET',
              credentials: 'include',
          });

          if (!response.ok) throw new Error('Network response was not ok');

          const data = await response.json();
          if (data.success) {
              setLoggedInUsername(data.username);  // Store logged-in user's username
          } else {
              setError(data.message);
          }


      } catch (err) {
          setError(err.message);
      } finally {
          setLoading(false);
      }
  };

  fetchUsername();
}, []);

  
// Fetch playlists
useEffect(() => {
  const fetchPlaylists = async () => {
      setLoading(true); // Show a loading state while fetching
      try {
/* for search, this can be required. commented for avoiding conflict
        const response = await fetch('https://se-dev.cse.buffalo.edu/CSE442/2024-Fall/asaha5/TBD/php/getUserPlaylists.php?username=${encodeURIComponent(username)}');
        const data = await response.json();
        setPlaylists(data);
*/
          // Include the username in the API request
          const response = await fetch(`https://se-dev.cse.buffalo.edu/CSE442/2024-Fall/skim243/php/getUserPlaylists.php?username=${username}`, {
              method: 'GET',
              credentials: 'include',
          });

          const data = await response.json();

          if (Array.isArray(data) && data.length > 0) {
              console.log('Playlists data:', data); // Log the fetched playlists data
              setPlaylists(data); // Set the playlists if data is valid
          } else {
              console.log('No playlists found or user not connected to Spotify.');
              setPlaylists([]); // Clear the playlists if no data is found
          }

      } catch (error) {
          console.error('Error fetching playlists:', error);
          setPlaylists([]); // Clear playlists on error
      } finally {
          setLoading(false); // Ensure loading is set to false
      }
  };

  if (username) {
      fetchPlaylists(); // Only fetch playlists when a username is present
  }
}, [username]); // Re-fetch if username changes

  
  // Fetch profile photo
  useEffect(() => {
        const fetchProfilePhoto = async () => {
            try {
                // Call the PHP backend with the username from the URL
                const response = await fetch(`https://se-dev.cse.buffalo.edu/CSE442/2024-Fall/skim243/php/getProfilePhoto.php?username=${username}`, {
                    credentials: 'include',
                });
                if (response.ok) {
                    const blob = await response.blob();  // Convert response to blob
                    const photoUrl = URL.createObjectURL(blob);  // Generate object URL
                    setProfilePhoto(photoUrl);  // Set the profile photo if it exists
                } else if (response.status === 404) {
                    setProfilePhoto(null);  // Reset to default if photo doesn't exist
                } else {
                    console.error('Failed to fetch profile photo:', await response.text());
                }
            } catch (error) {
                console.error('Error fetching profile photo:', error);
            }
        };

        fetchProfilePhoto();
    }, [username]);  // Re-fetch if the URL username changes

  
  //checks to see if custom url is of an existing user
//if the url DOESNT include an existing user (ex. "profile/nonexistant_user")
//then the page will redirect back to the homepage
useEffect(() => {
  const validateUsername = async () => {
      try {
/* for search, this can be required. commented for avoiding conflict
        const response = await fetch('https://se-dev.cse.buffalo.edu/CSE442/2024-Fall/asaha5/TBD/php/getProfilePhoto.php?username=${encodeURIComponent(username)}');
        if (response.ok) {
          const blob = await response.blob();
          const photoUrl = URL.createObjectURL(blob);
          setProfilePhoto(photoUrl);
        }
*/

          const response = await fetch(`https://se-dev.cse.buffalo.edu/CSE442/2024-Fall/skim243/php/checkUsername.php?username=${username}`, {
              credentials: 'include',
          });

          if (response.ok) {
              const data = await response.json();
              if (!data.success) {
                  console.warn("User not found, redirecting to homepage.");
                  navigate('/home');  // Redirect to homepage if username is invalid
              }
          } else if (response.status === 404) {
              console.warn("User not found, redirecting to homepage.");
              navigate('/home');  // Redirect if user doesn't exist
          } else {
              console.error("Failed to validate username:", await response.text());
          }


      } catch (error) {
          console.error("Error validating username:", error);
      }
  };
  

  validateUsername();
}, [username, navigate]);

useEffect(() => {
  console.log("Fetching followed users for username:", username);
  fetch(`https://se-dev.cse.buffalo.edu/CSE442/2024-Fall/skim243/php/getFollowedUsers.php?username=${username}`, {
      method: 'GET',
      credentials: 'include',
  })
      .then(response => response.json())
      .then(data => {
          console.log("Followed users response:", data); // Debugging response
          if (data.success) {
              setFollowedUsers(data.followedUsers);
          } else {
              console.error(data.message);
          }
      })
      .catch(err => console.error('Error fetching followed users:', err));
}, [username]);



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



  const [spotifyProfileLink, setSpotifyProfileLink] = useState(''); 
  const [showShareOverlay, setShowShareOverlay] = useState(false); // Overlay for sharing profile


  const handleShowShareOverlay = async () => {
    //dont need to call php file again since we already called and stored the username

      // Extract the base URL up to the first hash (#) to avoid /home inclusion
      const baseUrl = window.location.href.split('#')[0];
  
      // Construct the profile URL with the username
      const profileLink = `${baseUrl}#/profile/${loggedInUsername}`;
  
      // Update state to display the shareable link
      setSpotifyProfileLink(profileLink);
      setShowMenu(false);
      setShowShareOverlay(true);
   
  };

  const handleCloseShareOverlay = () => setShowShareOverlay(false);


    //function called when navigating to the profile page (FROM profile page)
    const handleProfileClick = () => {
        if (loggedInUsername) {
          setShowMenu(false);
            navigate(`/profile/${loggedInUsername}`);
        } else {
            console.error("Username not available");
        }
      };


  return (
    
    <div className="profile-container">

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
        <img src={profileIcon2} alt="Profile" style={styles.icon} /> Profile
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
      <div className="x-button" onClick={handleXClick} style={{ cursor: 'pointer' }}>
        <img src={xSign} alt="Close" />
      </div>
      <div className="profile-box profile-owner">

      {/* Only show the settings button if the logged-in user is viewing their own profile */}
            {loggedInUsername === username && (
                <div className="gear-icon" onClick={handleSettingsClick} style={{ cursor: 'pointer' }}>
                    <img src={gear} alt="Settings" />
                </div>
            )}
       
       <div className="profile-icon">
    {/* Render the profile photo if available, otherwise use a default icon */}
    <img 
        src={profilePhoto || profileIcon} 
        alt="Profile Icon" 
        style={{ 
            width: '100px', 
            height: '100px', 
            borderRadius: '50%', 
            objectFit: 'cover' 
        }} 
    />
</div>
        <h2>{username}</h2>
        <div className="profile-info">Spotify: {profile.spotifyName || 'Not Connected'}</div>
        <a href={profile.spotifyLink} target="_blank" rel="noopener noreferrer" className="spotify-link">Visit Spotify</a>
      </div>

      <h3 className="playlists-title">Saved Playlists</h3>

      {loading ? (
        <p>Loading playlists...</p>
      ) : (
        <div className="playlist-container">
          {playlists.length > 0 ? (
            playlists.map((playlist) => (
              <div key={playlist.playlist_id} className="playlist-box">
                <div className="playlist-info">
                  <h3 className="playlist-name">{playlist.playlist_name}</h3>
                  <a href={`https://open.spotify.com/playlist/${playlist.playlist_id}`} target="_blank" rel="noopener noreferrer" className="playlist-link">Open in Spotify</a>
                </div>
                <div className="track-list">
                  {playlist.tracks && playlist.tracks.length > 0 ? (
                    playlist.tracks.map((track, idx) => (
                      <div className="track-item" key={idx} style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
                        <img
                          src={track.albumImage || 'https://via.placeholder.com/80'}
                          alt={track.name || 'Track'}
                          style={{ width: '40px', height: '40px', marginRight: '10px' }}
                        />
                        <div className="track-info" style={{ textAlign: 'left' }}>
                          <p className="track-name" style={{ margin: '0', fontSize: '14px' }}>{track.name}</p>
                          <p className="track-artist" style={{ margin: '0', fontSize: '12px', color: '#666' }}>{track.artist}</p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p>No songs available in this playlist</p>
                  )}
                </div>
              </div>
            ))
          ) : (
            <p>No playlists available</p>
          )}
        </div>
      )}
      <h3 className="profile-playlists-title">Saved Playlists</h3>
       <div className="profile-following-section" style={{ marginBottom: '10px' }}>
    {followedUsers.length > 0 ? (
      followedUsers.map((user, index) => (
        <div
          key={index}
          className="profile-followed-user"
          onClick={() => navigate(`/profile/${user.username}`)}
          style={{
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            padding: '10px',
            backgroundColor: '#fff',
            borderRadius: '20px', // Rounded corners for each user box
            marginBottom: '10px',
            border: '1px solid #ddd',
            boxShadow: '0 2px 5px rgba(0, 0, 0, 0.1)', // Subtle shadow for depth
          }}
        >
          {user.profile_photo ? (
            <img
              src={`data:image/jpeg;base64,${user.profile_photo}`}
              alt={`${user.username}'s profile`}
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '50%', // Circular profile picture
                marginRight: '10px',
                border: '1px solid #ccc',
              }}
            />
          ) : (
            <img
              src={profileIcon}
              alt="Default profile"
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                marginRight: '10px',
                border: '1px solid #ccc',
              }}
            />
          )}
          <span style={{ fontSize: '1rem', fontWeight: '500' }}>{user.username}</span>
        </div>
      ))
    ) : (
      <p style={{ padding: '10px', backgroundColor: '#f5f5f5', borderRadius: '5px' }}>
        You are not following anyone yet.
      </p>
    )}
  </div>
      {error && <p className="error-message">{error}</p>}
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
      zIndex: 1000, // Lower than menuToggle but still above most elements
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
    },
    menuList: {
      listStyle: 'none',
      padding: 0,
      margin: 0,
    },
    menuItem: {
      display: 'flex',
      alignItems: 'center',
      padding: '15px 20px',
      cursor: 'pointer',
      color: '#000',
      fontSize: '1.2em',
      fontWeight: 'bold',
    },
    icon: {
      width: '20px',
      height: '20px',
      marginRight: '15px',
    },
  
    container: {
      padding: '20px',
      backgroundColor: '#1c1c1c',
      color: '#fff',
      fontFamily: 'Arial, sans-serif',
      minHeight: '100vh',
    },
    header: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    logo: {
      fontSize: '2em',
      color: '#D32F2F',
    },
  
  
  
}

export default Profile;
