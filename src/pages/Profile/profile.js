import React, { useState, useEffect } from 'react';
import './profile.css';
import profileIcon from '../../asset/Generic_avatar.png';
import gear from '../../asset/gear.png';
import xSign from "../../asset/x-sign.png";
import { useParams, useNavigate } from 'react-router-dom'; //for settings button

const Profile = () => {
  const [profile, setProfile] = useState({
    tdbName: '',
    spotifyName: '',
    spotifyLink: 'https://open.spotify.com/',
  });
  
  //const [username, setUsername] = useState('');
  const { username } = useParams();  // Get the username from the URL
  const [loggedInUsername, setLoggedInUsername] = useState(null);
  
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [playlists, setPlaylists] = useState([]);
  const [profilePhoto, setProfilePhoto] = useState(profileIcon); // Default to profileIcon

  const navigate = useNavigate();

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
        const response = await fetch('https://se-dev.cse.buffalo.edu/CSE442/2024-Fall/nafismor/php/getSpotifyName.php', { credentials: 'include' });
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

  // Fetch logged-in user's username (for settings button disappearing) 
 useEffect(() => {
  const fetchUsername = async () => {
      try {
          const response = await fetch('https://se-dev.cse.buffalo.edu/CSE442/2024-Fall/nafismor/php/getUsername.php', {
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
      try {
          // Include the username in the API request
          const response = await fetch(`https://se-dev.cse.buffalo.edu/CSE442/2024-Fall/nafismor/php/getUserPlaylists.php?username=${username}`, {
              method: 'GET',
              credentials: 'include',
          });
          const data = await response.json();
          console.log('Playlists data:', data); // Log the fetched playlists data
          setPlaylists(data);
      } catch (error) {
          console.error('Error fetching playlists:', error);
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
                const response = await fetch(`https://se-dev.cse.buffalo.edu/CSE442/2024-Fall/nafismor/php/getProfilePhoto.php?username=${username}`, {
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
          const response = await fetch(`https://se-dev.cse.buffalo.edu/CSE442/2024-Fall/nafismor/php/checkUsername.php?username=${username}`, {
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
  
  return (
    <div className="profile-container">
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
      {error && <p className="error-message">{error}</p>}
    </div>
  );
};

export default Profile;