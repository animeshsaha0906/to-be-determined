import React, { useState, useEffect } from 'react';
import './profile.css'; // Import the CSS file
import profileIcon from '../../asset/Generic_avatar.png';
import gear from '../../asset/gear.png';
import { useNavigate } from 'react-router-dom'; // Import useNavigate

const Profile = () => {
  const [profile, setProfile] = useState({
    tdbName: '',
    spotifyName: '',
    spotifyLink: 'https://open.spotify.com/',
  });

  const [username, setUsername] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [playlists, setPlaylists] = useState([]);

  const navigate = useNavigate(); // Hook to navigate to another route

  const handleSettingsClick = () => {
    navigate('/settings'); // Navigate to the settings page
  };

  useEffect(() => {
    const fetchSpotifyName = async () => {
      try {
        const response = await fetch('https://se-prod.cse.buffalo.edu/CSE442/2024-Fall/cse-442l/php/getSpotifyName.php', {
          method: 'GET',
          credentials: 'include',
        });
        const data = await response.json();
        if (data?.spotifyName) {
          setProfile(prev => ({ ...prev, spotifyName: data.spotifyName }));
          localStorage.setItem('spotifyName', JSON.stringify(data.spotifyName));
        } else {
          console.error('No Spotify name found in response:', data);
        }
      } catch (err) {
        console.error('Error fetching Spotify Name:', err);
      }
    };

    fetchSpotifyName();
  }, []);

  useEffect(() => {
    const fetchUsername = async () => {
      try {
        const response = await fetch('https://se-prod.cse.buffalo.edu/CSE442/2024-Fall/cse-442l/php/getUsername.php', {
          method: 'GET',
          credentials: 'include',
        });

        if (!response.ok) throw new Error('Network response was not ok');

        const data = await response.json();
        if (data.success) {
          setUsername(data.username);
          setProfile(prev => ({ ...prev, tdbName: data.username })); // Update profile state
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

  useEffect(() => {
    const fetchPlaylists = async () => {
      try {
        const response = await fetch('https://se-prod.cse.buffalo.edu/CSE442/2024-Fall/cse-442l/php/getUserPlaylists.php', {
          method: 'GET',
          credentials: 'include',
        });
        const data = await response.json();
        console.log('Playlists data:', data); // Log the fetched playlists data
        setPlaylists(data);
      } catch (error) {
        console.error('Error fetching playlists:', error);
      }
    };

    fetchPlaylists();
  }, []);

  return (
    <div className="profile-container">
      <div className="profile-box profile-owner">
        <div className="gear-icon" onClick={handleSettingsClick} style={{ cursor: 'pointer' }}>
          <img src={gear} alt="Gear Icon" />
        </div>
        <div className="profile-icon">
          <img src={profileIcon} alt="Profile Icon" />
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
      {error && <p className="error-message">{error}</p>} {/* Render error message if any */}
    </div>
  );
};

export default Profile;