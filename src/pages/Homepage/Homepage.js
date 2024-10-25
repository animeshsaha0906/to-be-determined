import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import profileImage from './Generic_avatar.png'; // Import profile image
import linkImage from './link.png'; // Import link image
<<<<<<< Updated upstream
=======
import settingsImage from './gear.png'
>>>>>>> Stashed changes

const HomePage = () => {
  const [recentlyPlayed, setRecentlyPlayed] = useState([]);
  const [mood, setMood] = useState('happy'); // Track selected mood
  const [moodPlaylist, setMoodPlaylist] = useState(null); // Store generated playlist
  const [showPlaylistOverlay, setShowPlaylistOverlay] = useState(false);
  const [showOverlay, setShowOverlay] = useState(false); // Overlay for top artists
  const [topArtistsContent, setTopArtistsContent] = useState('');
  const [showShareOverlay, setShowShareOverlay] = useState(false); // Overlay for sharing profile
  const [spotifyProfileLink, setSpotifyProfileLink] = useState(''); // Store profile link

  const navigate = useNavigate();

  const genres = [
    { name: 'Pop', value: 'pop' },
    { name: 'R&B', value: 'r-n-b' },
    { name: 'Disney', value: 'disney' },
    { name: 'Broadway', value: 'show-tunes' },
    { name: 'J-Pop', value: 'j-pop' },
    { name: 'Hip-Hop', value: 'hip-hop' },
    { name: 'Sleep', value: 'sleep' },
    { name: 'Folk', value: 'folk' },
    { name: 'K-Pop', value: 'k-pop' },
    { name: 'Country', value: 'country' },
    { name: 'Jazz', value: 'jazz' },
    { name: 'Punk', value: 'punk' },
    { name: 'Rock', value: 'rock' },
    { name: 'Latino', value: 'latino' },
    { name: 'Classical', value: 'classical' },
    { name: 'Anime', value: 'anime' },
    // Add more genres as needed
];

const savePlaylistToTBD = async () => {
  try {
    const response = await fetch('https://se-dev.cse.buffalo.edu/CSE442/2024-Fall/nafismor/moodplaylist/php/savePlaylistToTBD.php', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        tracks: moodPlaylist.map(track => track.uri), // Send the track URIs
      }),
    });

    const result = await response.json();
    if (result.message) {
      alert(result.message);
    } else {
      alert('Failed to save the playlist.');
    }
  } catch (error) {
    console.error('Error saving playlist:', error);
    alert('An error occurred while saving the playlist.');
  }
};

  useEffect(() => {
    fetch('https://se-dev.cse.buffalo.edu/CSE442/2024-Fall/skim243/php/getRecentlyPlayedTracks.php', {
    fetch('https://se-dev.cse.buffalo.edu/CSE442/2024-Fall/nafismor/moodplaylist/php/getRecentlyPlayedTracks.php', {
>>>>>>> Stashed changes
      method: 'GET',
      credentials: 'include',
    })
      .then((response) => response.json())
      .then((data) => {
        if (data && data.items) {
          setRecentlyPlayed(data.items);
          localStorage.setItem('recentlyPlayed', JSON.stringify(data.items));
        }
      })
      .catch((err) => console.error('Error fetching recently played tracks:', err));
  }, []);


  const handleMoodChange = (e) => setMood(e.target.value);

  const generatePlaylist = () => {
    fetch(`https://se-dev.cse.buffalo.edu/CSE442/2024-Fall/nafismor/moodplaylist/php/generateMoodPlaylist.php?mood=${mood}`, {
      method: 'GET',
      credentials: 'include',
    })
      .then((response) => response.json())
      .then((data) => {
        if (data.tracks) {
          setMoodPlaylist(data.tracks); // Store the list of tracks
        } else {
          console.error('No tracks found in the playlist.');
        }
      })
      .catch((err) => console.error('Error generating playlist:', err));
  };

  const savePlaylistToSpotify = () => {
    const trackUris = moodPlaylist.map((track) => track.uri); // Collect all track URIs

    console.log('Collected Track URIs:', trackUris); // Log the URIs to debug

    if (trackUris.length === 0) {
      alert('No tracks found to save.');
      return;
    }

    fetch('https://se-dev.cse.buffalo.edu/CSE442/2024-Fall/nafismor/moodplaylist/php/savePlaylist.php', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tracks: trackUris }),
    })
      .then((response) => response.json())
      .then((data) => alert(data.message || 'Playlist saved!'))
      .catch((err) => console.error('Error saving playlist:', err));
  };
  const openPlaylistOverlay = () => setShowPlaylistOverlay(true);
  const closePlaylistOverlay = () => setShowPlaylistOverlay(false);

  const handleShowOverlay = () => {
    fetch('https://se-dev.cse.buffalo.edu/CSE442/2024-Fall/nafismor/moodplaylist/php/topArtists.php', {
      method: 'GET',
      credentials: 'include',
    })
      .then((response) => response.text())
      .then((data) => {
        setTopArtistsContent(data);
        setShowOverlay(true);
      })
      .catch((err) => console.error('Error fetching top artists:', err));
  };

  const savePlaylist=()=>{
    savePlaylistToSpotify();
    savePlaylistToTBD();
  }

  const handleShowShareOverlay = () => {
<<<<<<< Updated upstream
    fetch('https://se-dev.cse.buffalo.edu/CSE442/2024-Fall/nafismor/moodplaylist/php/profile.php', {
      method: 'GET',
      credentials: 'include',
    })
      .then((response) => response.json())
      .then((data) => {
        if (data && data.profileLink) {
          setSpotifyProfileLink(data.profileLink);
          setShowShareOverlay(true);
        }
      })
      .catch((err) => console.error('Error fetching Spotify profile link:', err));
  };

  const handleCloseOverlay = () => setShowOverlay(false);
  const handleCloseShareOverlay = () => setShowShareOverlay(false);

=======
    // Extract the base URL up to the first hash (#) to avoid /home inclusion
    const baseUrl = window.location.href.split('#')[0]; 
    
    // Construct the correct profile URL
    const profileLink = `${baseUrl}#/profile`;
  
    setSpotifyProfileLink(profileLink);
    setShowShareOverlay(true);
  };
  
  
  const handleCloseOverlay = () => setShowOverlay(false);
  const handleCloseShareOverlay = () => setShowShareOverlay(false);
  const [isHovered, setIsHovered] = useState(false);
>>>>>>> Stashed changes
  return (
    <div style={styles.container}>
      <div style={styles.headerContainer}>
        <div style={styles.leftHeader}>
          <h1 style={styles.title}>Your Library</h1>
        </div>
        <div style={styles.rightHeader}>
<<<<<<< Updated upstream
          <button style={styles.iconButton} onClick={() => navigate('/settings')}>
            <img src={profileImage} alt="Profile" style={styles.iconImage} />
          </button>
          {/* Share Profile Button (using link.png instead of emoji) */}
=======
        <button style={styles.iconButton} onClick={() => navigate('/profile')}>
            <img src={profileImage} alt="Profile" style={styles.iconImage} />
          </button>
          <button style={styles.iconButton} onClick={() => navigate('/settings')}>
            <img src={settingsImage} alt="Settings" style={styles.iconImage} />
          </button>
>>>>>>> Stashed changes
          <button style={styles.iconButton} onClick={handleShowShareOverlay}>
            <img src={linkImage} alt="Share Link" style={styles.iconImage} />
          </button>
        </div>
      </div>
  
      <h2 style={styles.subtitle}>Recently Played Tracks</h2>
      <div style={styles.playlistContainer}>
        {recentlyPlayed.length > 0 ? (
          recentlyPlayed.map((item) => (
            <div key={item.track.id} style={styles.playlistCard}>
              <a href={item.track.external_urls.spotify} target="_blank" rel="noopener noreferrer">
                <img src={item.track.album.images[0].url} alt={item.track.name} style={styles.playlistImage} />
                <p style={styles.trackTitle}>{item.track.name}</p>
                <p style={styles.artistName}>{item.track.artists.map((artist) => artist.name).join(', ')}</p>
              </a>
            </div>
          ))
        ) : (
          <p>No recently played tracks found.</p>
        )}
      </div>
      <h2 style={styles.subtitle}>genres</h2>
      <div style={styles.genresContainer}>
        {genres.map((genre, index) => (
          <div
            key={index}
            style={styles.genreCard}
            onMouseEnter={(e) => (e.currentTarget.style.transform = 'scale(1.05)')}
            onMouseLeave={(e) => (e.currentTarget.style.transform = 'scale(1)')}
            onClick={() => navigate('/playlist', { state: { genreValue: genre.value, genreName: genre.name } })}
          >
            <h3 style={styles.genreCardTitle}>{genre.name}</h3>
          </div>
        ))}
      </div>
  
      <button style={styles.overlayButton} onClick={handleShowOverlay}>
        Show Top Artists
      </button>
  
      {showOverlay && (
        <div style={styles.overlay}>
          <div style={styles.overlayContent}>
            <button style={styles.closeButton} onClick={handleCloseOverlay}>
              Close
            </button>
            <div dangerouslySetInnerHTML={{ __html: topArtistsContent }} />
          </div>
        </div>
      )}
  
      {showShareOverlay && (
        <div style={styles.overlay}>
          <div style={styles.overlayContent}>
            <button style={styles.closeButton} onClick={handleCloseShareOverlay}>
              Close
            </button>
            <p>Your Spotify Profile Link:</p>
            <a href={spotifyProfileLink} target="_blank" rel="noopener noreferrer">
              {spotifyProfileLink}
            </a>
          </div>
        </div>
      )}
  
      <div style={styles.moodSelector}>
        <label htmlFor="mood" style={styles.moodLabel}>
          Select Mood:{' '}
        </label>
        <select id="mood" value={mood} onChange={handleMoodChange} style={styles.moodDropdown}>
          <option value="happy">Happy</option>
          <option value="sad">Sad</option>
<<<<<<< Updated upstream
          <option value="energetic">Energetic</option>
=======
          <option value="work-out">-Out</option>
>>>>>>> Stashed changes
          <option value="chill">Chill</option>
        </select>
        <button style={styles.overlayButton} onClick={generatePlaylist}>
          Generate Playlist
        </button>
      </div>
  
      {moodPlaylist && (
        <div>
          <button style={styles.overlayButton} onClick={openPlaylistOverlay}>
            Preview Playlist
          </button>
        </div>
      )}
  
      {showPlaylistOverlay && moodPlaylist && (
        <div style={styles.overlay}>
          <div style={styles.overlayContent}>
            <button style={styles.closeButton} onClick={closePlaylistOverlay}>
              Close
            </button>
            <h3>Your Generated Playlist</h3>
            {moodPlaylist.map((track) => (
              <div key={track.id} style={styles.playlistCard}>
                {/* Clickable link to the track on Spotify */}
                <a
                  href={track.external_urls.spotify}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={styles.trackLink}
                >
                  <img src={track.album.images[0].url} alt={track.name} style={styles.playlistImage} />
                  <div>
                    <p style={styles.trackTitle}>{track.name}</p>
                    <p style={styles.artistName}>
                      {track.artists.map((artist) => artist.name).join(', ')}
                    </p>
                  </div>
                </a>
              </div>
            ))}
<<<<<<< Updated upstream
            <button style={styles.overlayButton} onClick={savePlaylist}>
              Save to Spotify
            </button>
=======
           <div style={styles.tooltipContainer}>
         
  <button
    style={styles.overlayButton}
    onMouseEnter={() => setIsHovered(true)}
    onMouseLeave={() => setIsHovered(false)}
    onClick={savePlaylist}
  >
    Save to Spotify
  </button>
  {isHovered && (
    <div style={styles.tooltip}>
      This action will import the playlist into your Spotify account and save it to your TDB account.
    </div>
  )}


</div>

>>>>>>> Stashed changes
          </div>
        </div>
      )}
    </div>
  );
}  

const styles = {
  container: {
    padding: '20px',
    backgroundColor: '#d7ff9e',
    height: '100vh',
    fontFamily: 'Arial, sans-serif',
  },
  genresContainer: {
    display: 'flex',
    flexDirection: 'row', // Horizontal layout
    overflowX: 'auto', // Allow horizontal scrolling
    gap: '20px', // Space between cards
    marginTop: '20px',
    padding: '10px', // Add some padding if needed
    width: '100%', // Make sure the container takes full width
    whiteSpace: 'nowrap', // Prevent wrapping
},
genreCard: {
    width: '200px',
    height: '100px',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#D9D9D9',
    borderRadius: '8px',
    boxShadow: '0px 4px 8px rgba(0, 0, 0, 0.1)',
    cursor: 'pointer',
    transition: 'transform 0.2s ease',
    flexShrink: 0, // Prevent cards from shrinking
},
genreCardHover: {
    transform: 'scale(1.05)',
},
genreCardTitle: {
    fontSize: '25px',
    color: '#333',
    textAlign: 'center',
},
  moodSelector: {
    marginTop: '20px',
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  },
  moodLabel: {
    fontSize: '1.2em',
    fontWeight: 'bold',
  },
  moodDropdown: {
    padding: '10px 15px',
    fontSize: '1.1em',
    borderRadius: '10px',
    border: '1px solid #4CAF50',
    backgroundColor: '#fff',
    color: '#333',
    cursor: 'pointer',
    transition: 'border-color 0.3s ease',
  },
  moodDropdownHover: {
    borderColor: '#388E3C',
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
    transition: 'background-color 0.3s ease',
  },
  overlayButtonHover: {
    backgroundColor: '#388E3C',
  },
  headerContainer: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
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
    flexDirection: 'row', // Change this to 'row' for horizontal layout
    overflowX: 'auto', // Enable horizontal scrolling
    gap: '20px',
    padding: '10px 0',
    marginTop: '20px',
  },
  playlistCard: {
    flex: '0 0 auto', // Prevent flex items from shrinking
    width: '200px', // Set a fixed width for each card
    textAlign: 'center',
    padding: '10px',
    backgroundColor: 'white',
    borderRadius: '10px',
  },
  playlistImage: {
    width: '100%',
    borderRadius: '10px',
  },
  trackTitle: {
    marginTop: '10px',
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
  iconButton: {
    backgroundColor: 'transparent',
    border: 'none',
    fontSize: '1.5em',
    cursor: 'pointer',
  },
  iconImage: {
    width: '55px',
    height: '55px',
    borderRadius: '50%',
    objectFit: 'cover',
  },
  moodSelector: { marginTop: '20px' },
<<<<<<< Updated upstream
=======

  //for hovering 
  tooltipContainer: {
    position: 'relative',
    display: 'inline-block',
  },
  tooltip: {
    position: 'absolute',
    top: '50%', // Position vertically centered to the button
    left: '105%', // Position right next to the button
    transform: 'translateY(-50%)', // Adjust vertically centered
    backgroundColor: '#333',
    color: '#fff',
    padding: '8px 12px',
    borderRadius: '5px',
    fontSize: '0.9em',
    whiteSpace: 'nowrap',
    zIndex: 1000,
    boxShadow: '0 4px 8px rgba(0, 0, 0, 0.2)', // Add shadow for visibility
    
    animation: 'fadeIn 0.3s forwards',
  },
  
  
>>>>>>> Stashed changes
};

export default HomePage;