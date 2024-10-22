import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import profileImage from './Generic_avatar.png'; // Import your profile image
import settingsIcon from './settingsIcon.png';

const HomePage = () => {
  const [recentlyPlayed, setRecentlyPlayed] = useState([]);
  
  const navigate = useNavigate();
    {/*Heres all the genres!!!*/}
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




  
  
  useEffect(() => {
    // Fetch the recently played tracks from the backend
    fetch('https://se-prod.cse.buffalo.edu/CSE442/2024-Fall/cse-442l/php/getRecentlyPlayedTracks.php', {
      method: 'GET',
      credentials: 'include', // Ensure session cookies are included
    })
    .then(response => response.json())
    .then(data => {
      if (data && data.items) {
        setRecentlyPlayed(data.items);
        localStorage.setItem('recentlyPlayed', JSON.stringify(data.items)); // Store locally for caching
      }
    })
    .catch(err => console.error('Error fetching recently played tracks:', err));
  }, []);

  return (
    <div style={styles.container}>
      <div style={styles.headerContainer}>
        <div style={styles.leftHeader}>
          <h1 style={styles.title}>Your Library</h1>
        </div>
        <div style={styles.rightHeader}>
          {/* Profile image button */}
          <button style={styles.iconButton} onClick={() => navigate('/profile')}>
            <img src={profileImage} alt="Profile" style={styles.profileImage} />
          </button>
          <button style={styles.iconButton} onClick={() => navigate('/settings')}>
            <img src={settingsIcon} alt="Settings" style={styles.settingsImage} />
          </button>
          
        </div>

      </div>
      
      <h2 style={styles.subtitle}>Recently Played Tracks</h2>

      <div style={styles.playlistContainer}>
        {recentlyPlayed && recentlyPlayed.length > 0 ? (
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


        <h2 style={styles.subtitle}>Genres</h2>



<div style={styles.genresContainer}>
            {genres.map((genre, index) => (
                <div
                    key={index}
                    style={styles.genreCard}
                    onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
                    onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
                    onClick={() => navigate('/playlist', { state: { genreValue: genre.value, genreName: genre.name } })}
                >
                    <h3 style={styles.genreCardTitle}>{genre.name}</h3>
                </div>
            ))}
        </div>






        
    </div>
  );
};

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
  iconButton: {
    backgroundColor: 'transparent',
    border: 'none',
    fontSize: '1.5em',
    cursor: 'pointer',
  },
  subtitle: {
    fontSize: '1.5em',
    fontWeight: 'bold',
    marginTop: '20px',
  },
  playlistContainer: {
    display: 'flex', // Flexbox for horizontal layout
    overflowX: 'scroll', // Horizontal scroll
    gap: '20px', // Gap between items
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
  },
};

export default HomePage;
