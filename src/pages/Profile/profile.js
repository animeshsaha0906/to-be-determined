import React, { useEffect, useState, useRef } from 'react'; //for hamburger menu
import { useParams } from 'react-router-dom';


import './profile.css';
import profileIcon from '../../asset/Generic_avatar.png';
import gear from '../../asset/gear.png';
import xSign from "../../asset/x-sign.png";
import { useNavigate } from 'react-router-dom';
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
        const response = await fetch('https://se-dev.cse.buffalo.edu/CSE442/2024-Fall/asaha5/TBD/php/getSpotifyName.php?username=${encodeURIComponent(username)}');
        const data = await response.json();
        if (data?.spotifyName) {
          setProfile(prev => ({ ...prev, spotifyName: data.spotifyName }));
        }
      } catch (err) {
        console.error('Error fetching Spotify Name:', err);
      }
    };
    fetchSpotifyName();
  }, []);

  // Fetch username
  useEffect(() => {
    const fetchUsername = async () => {
      try {
        const response = await fetch('https://se-dev.cse.buffalo.edu/CSE442/2024-Fall/asaha5/TBD/php/getUserProfile.php?username=${encodeURIComponent(username)}');
        const data = await response.json();
        if (data.success) {
          setUsername(data.username);
          setProfile(prev => ({ ...prev, tdbName: data.username }));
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
      try {
        const response = await fetch('https://se-dev.cse.buffalo.edu/CSE442/2024-Fall/asaha5/TBD/php/getUserPlaylists.php?username=${encodeURIComponent(username)}');
        const data = await response.json();
        setPlaylists(data);
      } catch (error) {
        console.error('Error fetching playlists:', error);
      }
    };
    fetchPlaylists();
  }, []);

  // Fetch profile photo
  useEffect(() => {
    const fetchProfilePhoto = async () => {
      try {
        const response = await fetch('https://se-dev.cse.buffalo.edu/CSE442/2024-Fall/asaha5/TBD/php/getProfilePhoto.php?username=${encodeURIComponent(username)}');
        if (response.ok) {
          const blob = await response.blob();
          const photoUrl = URL.createObjectURL(blob);
          setProfilePhoto(photoUrl);
        }
      } catch (error) {
        console.error('Error fetching profile photo:', error);
      }
    };
    fetchProfilePhoto();
  }, []);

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

  return (
    
    <div className="profile-container">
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
      <li style={styles.menuItem} onClick={() => navigate('/profile')}>
        <img src={profileIcon2} alt="Profile" style={styles.icon} /> Profile
      </li>
      <li style={styles.menuItem} onClick={() => navigate('/share')}>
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
        <div className="gear-icon" onClick={handleSettingsClick} style={{ cursor: 'pointer' }}>
          <img src={gear} alt="Gear Icon" />
        </div>
        <div className="profile-icon">
          <img src={profilePhoto || profileIcon} alt="Profile Icon" />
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
      {error && <p className="error-message">{error}</p>}
    </div>
  );
};
const styles={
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
