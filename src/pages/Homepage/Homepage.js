import React, { useEffect, useState, useRef } from 'react';


import { useNavigate } from 'react-router-dom';
import profileImage from './Generic_avatar.png';
import homeIcon from './homeIcon.png';
import profileIcon from './profileIcon.png';
import shareIcon from './shareIcon.png';
import settingsIcon from './settingsIcon.png';
import logoutIcon from './logoutIcon.png';

const HomePage = () => {
  const navigate = useNavigate();
  const [showMenu, setShowMenu] = useState(false); // Toggle for hamburger menu
  const [recommendedTrackUris, setRecommendedTrackUris] = useState([]);
  const [recentlyPlayed, setRecentlyPlayed] = useState([]);
  const [showOverlay, setShowOverlay] = useState(false);
  const [topArtistsContent, setTopArtistsContent] = useState(''); // State to store the fetched data
  const [mood, setMood] = useState('happy');
  const [showGenreOverlay, setShowGenreOverlay] = useState(false);
  const [showMoodOverlay, setShowMoodOverlay] = useState(false);
  const [showRecentlyPlayedOverlay, setShowRecentlyPlayedOverlay] = useState(false);
  const [genrePlaylist, setGenrePlaylist] = useState(null);
  const [moodPlaylist, setMoodPlaylist] = useState(null);
  const [selectedGenre, setSelectedGenre] = useState(null);
  const [selectedMood, setSelectedMood] = useState(null);
  const [showPreviewOverlay, setShowPreviewOverlay] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [showShareOverlay, setShowShareOverlay] = useState(false); // Overlay for sharing profile
  const [spotifyProfileLink, setSpotifyProfileLink] = useState(''); 
  const [moodPlaylistName, setMoodPlaylistName] = useState('');
  const handleCloseShareOverlay = () => setShowShareOverlay(false);
  const handleCloseOverlay = () => setShowOverlay(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [showSearchOverlay, setShowSearchOverlay] = useState(false);
  const menuRef = useRef(null); // Ref for the menu element
  
  

  const toggleMenu = () => setShowMenu((prev) => !prev);
  

  
  const handleShowShareOverlay = () => {
    // Extract the base URL up to the first hash (#) to avoid /home inclusion
    const baseUrl = window.location.href.split('#')[0]; 
    
    // Construct the correct profile URL
    const profileLink = `${baseUrl}#/profile`;
  
    setSpotifyProfileLink(profileLink);
    setShowShareOverlay(true);
  };




 

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      if (searchQuery) {
        handleSearch();
      } else {
        setShowSearchOverlay(false); // Hide overlay if query is cleared
        setSearchResults([]);
      }
    }, 500); // 500ms delay for debounce

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery]);


  //close the menu while clicing outside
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

  useEffect(() => {
    fetch('https://se-dev.cse.buffalo.edu/CSE442/2024-Fall/asaha5/TBD/php/getRecentlyPlayedTracks.php', {
      method: 'GET',
      credentials: 'include',
    })
      .then((response) => response.json())
      .then((data) => {
        if (data && data.items) {
          setRecentlyPlayed(data.items);
        }
      })
      .catch((err) => console.error('Error fetching recently played tracks:', err));
  }, []);

  const handleSearchChange = (event) => {
    setSearchQuery(event.target.value);
  };

  const handleSearch = async () => {
    try {
      const response = await fetch(`https://se-dev.cse.buffalo.edu/CSE442/2024-Fall/asaha5/php/searchUsers.php?query=${encodeURIComponent(searchQuery)}`, {
        method: 'GET',
        credentials: 'include',
      });
      const data = await response.json();
      
      if (data.success) {
        setSearchResults(data.users);
        setShowSearchOverlay(true); 
        console.log("Search results:", data.users);
      } else {
        console.error(data.message);
      }
    } catch (error) {
      console.error('Error fetching user data:', error);
    }
  };

  const handleCloseSearchOverlay = () => {
    setShowSearchOverlay(false);
    setSearchQuery('');
  };
  const savePlaylistNew = (playlist, playlistType) => {
    let trackUris = [];
  
    if (playlistType === 'mood' || playlistType === 'recent') {
      trackUris = playlist.map((track) => {
        if (track.uri) {
          return track.uri;
        } else if (track.id) {
          return `spotify:track:${track.id}`;
        } else {
          console.error('Track missing URI and ID:', track);
          return null;
        }
      });
    } else if (playlistType === 'genre') {
      trackUris = playlist.map((track) => {
        if (track.uri) {
          return track.uri;
        } else if (track.external_urls && track.external_urls.spotify) {
          const spotifyUrl = track.external_urls.spotify;
          const trackId = spotifyUrl.split('/track/')[1].split('?')[0];
          return `spotify:track:${trackId}`;
        } else if (track.id) {
          return `spotify:track:${track.id}`;
        } else {
          console.error('Track missing URI and ID:', track);
          return null;
        }
      });
    }
  
    // Filter out any null or undefined values
    trackUris = trackUris.filter((uri) => uri !== null);
  
    if (trackUris.length === 0) {
      alert('No tracks found to save.');
      return;
    }
  
    console.log('Track URIs:', trackUris);
  
    let moodValue = '';
    let genreValue = '';
    let playlistName = 'My Playlist';
    let playlistDescription = 'Generated playlist.';
  
    if (playlistType === 'mood') {
      moodValue = mood; // Use the mood from state
      playlistName = `${moodValue.charAt(0).toUpperCase() + moodValue.slice(1)} Songs`;
      playlistDescription = `You are ${moodValue}, so are we. Here is the playlist by TBD based on your ${moodValue} mood`;
    } else if (playlistType === 'genre') {
      genreValue = selectedGenre; // Use the selected genre from your state
      playlistName = `${genreValue.charAt(0).toUpperCase() + genreValue.slice(1)} Songs`;
      playlistDescription = `Here is a playlist of ${genreValue} songs.`;
    }
  
    // Prepare the request body
    const requestBodySpotify = {
      tracks: trackUris,
      name: playlistName,
      description: playlistDescription,
      mood: moodValue,
      genre: genreValue,
    };
  
    const requestBodyTBD = {
      tracks: trackUris,
      name: playlistName,
      description: playlistDescription,
    };
  
    // First, save to Spotify
    fetch('https://se-dev.cse.buffalo.edu/CSE442/2024-Fall/asaha5/php/savePlaylistToTBD.php', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(requestBodySpotify),
    })
  
      .then((response) => response.json())
      .then((data) => {
        alert(data.message || 'Playlist saved to TBD!');
      })
      .catch((err) => console.error('Error saving playlist:', err));
  };
  
  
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
  ];

  const moods = [
    { name: 'Happy', value: 'happy' },
    { name: 'Sad', value: 'sad' },
    { name: 'Energetic', value: 'work-out' },
    { name: 'Chill', value: 'chill' },
  ];

  const generateGenrePlaylist = (genre) => {
    fetch(`https://se-dev.cse.buffalo.edu/CSE442/2024-Fall/skim243/php/getGenre.php?genre=${genre}`, {
      method: 'GET',
      credentials: 'include',
    })
      .then((response) => response.json())
      .then((data) => {
        if (data.songs) {
          setGenrePlaylist(data.songs);
          setShowPreviewOverlay(true);
          setSelectedGenre(genre);
        }
      })
      .catch((err) => console.error('Error generating playlist:', err));
  };
  const handleMoodChange = (e) => setMood(e.target.value);
  const generateMoodPlaylist = (mood) => {
    setMood(mood);
    fetch(`https://se-dev.cse.buffalo.edu/CSE442/2024-Fall/skim243/php/generateMoodPlaylist.php?mood=${mood}`, {
      method: 'GET',
      credentials: 'include',
    })
      .then((response) => response.json())
      .then((data) => {
        if (data.tracks) {
          setMoodPlaylist(data.tracks);
          setShowPreviewOverlay(true);
          setSelectedMood(mood);
        }
      })
      .catch((err) => console.error('Error generating playlist:', err));
  };

  
  const openGenreOverlay = () => setShowGenreOverlay(true);
  const closeGenreOverlay = () => setShowGenreOverlay(false);

  const openMoodOverlay = () => setShowMoodOverlay(true);
  const closeMoodOverlay = () => setShowMoodOverlay(false);

  const closeRecentlyPlayedOverlay = () => setShowRecentlyPlayedOverlay(false);


  const closePreviewOverlay = () => {
    setShowPreviewOverlay(false);
    setSelectedGenre(null);
    setSelectedMood(null);
    setGenrePlaylist(null);
    setMoodPlaylist(null);
  };

  

  {/*Function to generate Recently Played Recommendations playlist and display overlay*/}
  const handleGeneratePlaylist = async () => {
    const data = {
      recentlyPlayed: recentlyPlayed.map(item => item.track.id),
    };

    try {
      const response = await fetch('https://se-dev.cse.buffalo.edu/CSE442/2024-Fall/asaha5/TBD/php/generateRecommendedPlaylist.php', {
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
        setShowRecentlyPlayedOverlay(true);
      } else {
        alert('Oops! Failed to generate recommended playlist.');
      }
    } catch (err) {
      console.error('Error generating recommended playlist:', err);
    }
  };
  const handleShowOverlay = () => {
    fetch('https://se-dev.cse.buffalo.edu/CSE442/2024-Fall/skim243/php/topArtists.php', {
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


  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1 style={styles.logo}>TBD</h1>
        <input
          type="text"
          value={searchQuery}
          onChange={handleSearchChange}
          placeholder="Search for TBD account"
          style={styles.searchInput}
        />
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
      </div>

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
        <img src={profileIcon} alt="Profile" style={styles.icon} /> Profile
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

      <div style={styles.mainContent}>
        <button style={styles.recentlyPlayedButton}>Recently Played</button>
        <p style={styles.generateText}>Generate 20 songs based on what you have recently played</p>
        <button style={styles.generateButton} onClick={handleGeneratePlaylist}>Generate</button>
      </div>

      <h2 style={styles.subtitle}>Recently Played</h2>
      <div style={styles.recentlyPlayedContainer}>
        {recentlyPlayed.length > 0 ? (
          recentlyPlayed.map((item) => (
            <div key={item.track.id} style={styles.recentlyPlayedCard}>
              <img src={item.track.album.images[0].url} alt={item.track.name} style={styles.trackImage} />
              <p style={styles.trackTitle}>{item.track.name}</p>
              <p style={styles.artistName}>{item.track.artists.map(artist => artist.name).join(', ')}</p>
            </div>
          ))
        ) : (
          <p>No recently played tracks found.</p>
        )}
      </div>

    </div>
  );
  
};

const styles = {

  //for menu 
  menuToggle: {
    position: 'fixed',
    top: '20px',
    right: '20px',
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
  },
  menu: {
    position: 'fixed',
    top: 0,
    right: 0,
    height: '100%',
    backgroundColor: '#1c1c1c',
    width: '250px',
    boxShadow: '0 4px 8px rgba(0, 0, 0, 0.2)',
    padding: '20px 0',
    zIndex: 1000, // Lower than menuToggle but still above most elements
    transform: 'translateX(100%)', // Start off-screen
    opacity: 0,
    visibility: 'hidden',
    transition: 'transform 0.3s ease, opacity 0.3s ease, visibility 0.3s ease',
  },
  menuVisible: {
    transform: 'translateX(0)', // Slide into view
    opacity: 1,
    visibility: 'visible',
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
    color: '#fff',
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
  searchInput: {
    flex: 1,
    margin: '0 20px',
    padding: '10px',
    borderRadius: '5px',
    border: 'none',
  },
  menuToggle: {
    backgroundColor: 'transparent',
    border: 'none',
    cursor: 'pointer',
  },
  hamburger: {
    color: '#000000',
    width: '25px',
    height: '3px',
    backgroundColor: '#fff',
    margin: '4px 0',
  },
  menu: {
    position: 'fixed',
    top: 0,
    right: 0,
    height: '100%',
    backgroundColor: '#f5f5f5',
    width: '250px',
    boxShadow: '0 4px 8px rgba(0, 0, 0, 0.1)',
    borderRadius: '0',  // Remove rounded corners for full height
    zIndex: 1000,
    padding: '20px 0',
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
    color: '#000',  // Make text black
    fontSize: '1.1em',
    fontWeight: 'bold',
  },
  icon: {
    width: '20px',
    height: '20px',
    marginRight: '15px',
  },
  mainContent: {
    textAlign: 'center',
    marginTop: '40px',
  },
  recentlyPlayedButton: {
    backgroundColor: '#D32F2F',
    color: '#fff',
    border: 'none',
    borderRadius: '10px',
    padding: '20px',
    fontSize: '1.5em',
    cursor: 'pointer',
    marginBottom: '20px',
  },
  generateText: {
    marginBottom: '20px',
    fontSize: '1em',
  },
  generateButton: {
    backgroundColor: '#D32F2F',
    color: '#fff',
    border: 'none',
    borderRadius: '10px',
    padding: '15px',
    fontSize: '1em',
    cursor: 'pointer',
  },
  subtitle: {
    fontSize: '1.2em',
    fontWeight: 'bold',
    marginTop: '20px',
  },
  recentlyPlayedContainer: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '20px',
    justifyContent: 'center',
    marginTop: '20px',
  },
  recentlyPlayedCard: {
    backgroundColor: '#333',
    borderRadius: '8px',
    padding: '10px',
    textAlign: 'center',
    width: '120px',
  },
  trackImage: {
    width: '100%',
    borderRadius: '5px',
  },
  trackTitle: {
    fontWeight: 'bold',
    marginTop: '10px',
  },
  artistName: {
    color: '#bbb',
  },
};

export default HomePage;
