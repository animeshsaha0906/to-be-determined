import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import profileImage from './Generic_avatar.png'; // Import your profile image

const HomePage = () => {
  const [recentlyPlayed, setRecentlyPlayed] = useState([]);
  const [myPlaylist, setMyPlaylist] = useState([]);
  const [recommendedTrackUris, setRecommendedTrackUris] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const storedPlaylist = localStorage.getItem('myPlaylist');
    if (storedPlaylist) {
      setMyPlaylist(JSON.parse(storedPlaylist));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('myPlaylist', JSON.stringify(myPlaylist));
  }, [myPlaylist]);

  useEffect(() => {
    fetch('https://se-dev.cse.buffalo.edu/CSE442/2024-Fall/asaha5/php/getRecentlyPlayedTracks.php', {
      method: 'GET',
      credentials: 'include',
    })
    .then(response => response.json())
    .then(data => {
      if (data && data.items) {
        setRecentlyPlayed(data.items);
        localStorage.setItem('recentlyPlayed', JSON.stringify(data.items));
      }
    })
    .catch(err => console.error('Error fetching recently played tracks:', err));
  }, []);

  const handleGeneratePlaylist = async () => {
    const data = {
      recentlyPlayed: recentlyPlayed.map(item => item.track.id),
    };

    try {
      const response = await fetch('https://se-dev.cse.buffalo.edu/CSE442/2024-Fall/asaha5/php/generateRecommendedPlaylist.php', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(data),
      });

      const responseData = await response.json();

      if (responseData.success && responseData.recommendedTrackUris) {
        setRecommendedTrackUris(responseData.recommendedTrackUris);
        alert('Yay! TBD has just made recommendations for you!');
      } else {
        alert('Oops! Failed to generate recommended playlist.');
      }
    } catch (err) {
      console.error('Error generating recommended playlist:', err);
    }
  };

  const handleSendPlaylistToSpotify = () => {
    if (recommendedTrackUris.length === 0) {
      alert('No tracks available to export. Generate the playlist first.');
      return;
    }

    const playlistName = 'Recommended by TBD';

    const data = {
      trackUris: recommendedTrackUris,
      playlistName: playlistName,
    };

    fetch('https://se-dev.cse.buffalo.edu/CSE442/2024-Fall/asaha5/php/sendPlaylistToSpotify.php', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
      body: JSON.stringify(data),
    })
    .then(response => response.json())
    .then(data => {
      if (data.success) {
        alert(`Playlist '${playlistName}' created and added to Spotify!`);
      } else {
        alert(`Error: ${data.message}`);
      }
    })
    .catch(err => console.error('Error sending playlist to Spotify:', err));
  };

  const handleDeleteFromMyPlaylist = (index) => {
    const updatedPlaylist = myPlaylist.filter((_, i) => i !== index);
    setMyPlaylist(updatedPlaylist);
  };

  return (
    <div style={styles.container}>
      <div style={styles.headerContainer}>
        <div style={styles.leftHeader}>
          <h1 style={styles.title}>Your Library</h1>
        </div>
        <div style={styles.rightHeader}>
          <button style={styles.iconButton} onClick={() => navigate('/settings')}>
            <img src={profileImage} alt="Profile" style={styles.profileImage} />
          </button>
        </div>
      </div>

      <h2 style={styles.subtitle}>Recently Played Tracks</h2>
      <div style={styles.playlistContainer}>
        {recentlyPlayed.length > 0 ? (
          recentlyPlayed.map(item => (
            <div key={item.track.id} style={styles.playlistCard}>
              <a href={item.track.external_urls.spotify} target="_blank" rel="noopener noreferrer">
                <img src={item.track.album.images[0].url} alt={item.track.name} style={styles.playlistImage} />
                <p style={styles.trackTitle}>{item.track.name}</p>
                <p style={styles.artistName}>{item.track.artists.map(artist => artist.name).join(', ')}</p>
              </a>
            </div>
          ))
        ) : (
          <p>No recently played tracks found.</p>
        )}
      </div>

      <div style={styles.buttonContainer}>
        <button style={styles.generateButton} onClick={handleGeneratePlaylist}>
          Recommendations
        </button>
        <button style={styles.exportButton} onClick={handleSendPlaylistToSpotify}>
          Create Playlist
        </button>
      </div>

      <h2 style={styles.subtitle}>My Playlist</h2>
      <div style={styles.myPlaylistContainer}>
        {myPlaylist.length > 0 ? (
          myPlaylist.map((item, index) => (
            <div key={index} style={styles.playlistItem}>
              <div style={styles.playlistTitleContainer}>
                <button 
                  style={styles.deleteButton} 
                  onClick={() => handleDeleteFromMyPlaylist(index)}
                >
                  Delete
                </button>
              </div>
              <div dangerouslySetInnerHTML={{ __html: item }} style={styles.playlistContent} />
            </div>
          ))
        ) : (
          <p>No playlists saved yet.</p>
        )}
      </div>
    </div>
  );
};

export default HomePage;

// Updated styles with flex container and media queries
const styles = {
  buttonContainer: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: '20px',
    gap: '20px',
  },
  generateButton: {
    padding: '15px 30px',
    fontSize: '1.2em',
    fontWeight: 'bold',
    color: '#fff',
    background: 'linear-gradient(135deg, #4CAF50, #66BB6A)',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    boxShadow: '0px 4px 8px rgba(0, 128, 0, 0.4)',
    transition: 'all 0.3s',
    flex: 1,
  },
  exportButton: {
    padding: '15px 30px',
    fontSize: '1.2em',
    fontWeight: 'bold',
    color: '#fff',
    background: 'linear-gradient(135deg, #4CAF50, #66BB6A)',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    boxShadow: '0px 4px 8px rgba(0, 128, 0, 0.4)',
    transition: 'all 0.3s',
    flex: 1,
  },
  // Media query to center the export button on smaller screens
  '@media (max-width: 600px)': {
    buttonContainer: {
      flexDirection: 'column',
    },
    exportButton: {
      alignSelf: 'center',
      width: '100%',
      marginTop: '10px',
    },
  },
  // Other styles remain the same...



  container: {
    padding: '20px',
    backgroundColor: '#d7ff9e',
    height: '100vh',
    fontFamily: 'Arial, sans-serif',
  },
  headerContainer: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  leftHeader: {
    display: 'flex',
    alignItems: 'center',
  },
  rightHeader: {
    display: 'flex',
    gap: '10px',
  },
  title: {
    fontSize: '2.5em',
    fontWeight: 'bold',
  },
  subtitle: {
    fontSize: '1.5em',
    fontWeight: 'bold',
    marginTop: '20px',
  },
  playlistContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
    padding: '10px 0',
    marginTop: '20px',
  },
  myPlaylistContainer: {
    marginTop: '20px',
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
  },
  playlistCard: {
    width: '100%',
    textAlign: 'left',
    padding: '10px',
    backgroundColor: 'white',
    borderRadius: '10px',
    display: 'flex',
    alignItems: 'center',
  },
  playlistImage: {
    width: '80px',
    height: '80px',
    borderRadius: '10px',
    marginRight: '15px',
  },
  trackTitle: {
    margin: 0,
    fontWeight: 'bold',
  },
  artistName: {
    color: 'gray',
    margin: 0,
  },
  overlayButton: {
    marginTop: '20px',
    padding: '10px 20px',
    fontSize: '1.2em',
    cursor: 'pointer',
    backgroundColor: '#4CAF50',
    color: 'white',
    border: 'none',
    borderRadius: '5px',
  },
  dropdown: {
    marginTop: '10px',
    backgroundColor: 'white',
    boxShadow: '0px 4px 8px rgba(0,0,0,0.1)',
    borderRadius: '5px',
    width: '200px',
  },
  dropdownItem: {
    padding: '10px',
    width: '100%',
    textAlign: 'left',
    backgroundColor: 'white',
    border: 'none',
    cursor: 'pointer',
  },
  overlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    backgroundColor: 'rgba(0,0,0,0.7)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  overlayContent: {
    backgroundColor: 'white',
    padding: '20px',
    borderRadius: '10px',
    width: '80%',
    maxHeight: '80%',
    overflowY: 'auto',
  },
  closeButton: {
    backgroundColor: '#f44336',
    color: 'white',
    border: 'none',
    padding: '10px',
    cursor: 'pointer',
    fontSize: '1em',
    borderRadius: '5px',
  },
  saveButton: {
    backgroundColor: '#4CAF50',
    color: 'white',
    border: 'none',
    padding: '10px',
    cursor: 'pointer',
    fontSize: '1em',
    borderRadius: '5px',
    marginBottom: '10px',
  },
  profileImage: {
    width: '55px',
    height: '55px',
    borderRadius: '50%',
    objectFit: 'cover',
    border: 'none',
  },
  playlistItem: {
    backgroundColor: '#fff',
    borderRadius: '10px',
    padding: '10px',
    marginBottom: '10px',
  },
  playlistTitleContainer: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  playlistTitle: {
    margin: 0,
    fontWeight: 'bold',
  },
  deleteButton: {
    backgroundColor: '#f44336',
    color: 'white',
    border: 'none',
    padding: '5px 10px',
    cursor: 'pointer',
    borderRadius: '5px',
    marginLeft: '10px',
  },
  playlistContent: {
    marginTop: '10px',
  },
};