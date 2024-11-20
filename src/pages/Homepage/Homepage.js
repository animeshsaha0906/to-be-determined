import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';

import linkImage from './link.png';
import settingsIcon from './settingsIcon.png';
import swipeBG from '../../asset/swipeBG.png';
import CarouselComponent from './CarouselComponent';



import profileImage from '../../asset/Generic_avatar.png';
import homeIcon from './homeIcon.png';
import profileIcon from './profileIcon.png';
import shareIcon from './shareIcon.png';

import logoutIcon from './logoutIcon.png';

const HomePage = () => {
  const navigate = useNavigate();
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


  const [showMenu, setShowMenu] = useState(false); // Toggle for hamburger menu

  const [showShareOverlay, setShowShareOverlay] = useState(false); // Overlay for sharing profile
  const [spotifyProfileLink, setSpotifyProfileLink] = useState(''); 
  const [moodPlaylistName, setMoodPlaylistName] = useState('');
  const handleCloseShareOverlay = () => setShowShareOverlay(false);
  const handleCloseOverlay = () => setShowOverlay(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [showSearchOverlay, setShowSearchOverlay] = useState(false);
  const menuRef = useRef(null); // Ref for the menu element
  const [username, setUsername] = useState(null);
  
  

  const toggleMenu = () => setShowMenu((prev) => !prev);
  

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

  useEffect(() => {
    // Check if the user is logged into Spotify
    fetch('https://se-dev.cse.buffalo.edu/CSE442/2024-Fall/lianamia/php/check_login_status.php', {
      credentials: 'include', // Ensure session cookies are included
    })
      .then(response => response.json())
      .then(data => {
        if (!data.logged_in) {
          // Redirect to the /spotify page if not logged in
          navigate('/spotify'); // Use navigate() instead of history.push()
        }
      })
      .catch(error => console.error('Error checking login status:', error));
  }, [navigate]); // Dependency array with navigate

  //hamburger menu 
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
  const generateGenrePlaylist = (genre) => {
    fetch(`https://se-dev.cse.buffalo.edu/CSE442/2024-Fall/lianamia/php/getGenre.php?genre=${genre}`, {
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
    fetch(`https://se-dev.cse.buffalo.edu/CSE442/2024-Fall/lianamia/php/generateMoodPlaylist.php?mood=${mood}`, {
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

  const savePlaylistNew = (playlist, playlistType) => {

    const trackUris = playlist.map((track) => {
      if (track.uri) {
        // For mood or recent playlists, where URIs are available
        return track.uri;
      } else if (track.external_urls && track.external_urls.spotify) {
        // For genre playlists, extract track ID from Spotify URL
        const spotifyUrl = track.external_urls.spotify;
        const trackId = spotifyUrl.split('/track/')[1];
        return `spotify:track:${trackId}`;
      }
      return null; // Handle missing data gracefully
    }).filter((uri) => uri !== null); // Filter out nulls
  
    if (trackUris.length === 0) {
      alert('No tracks found to save.');
      return;
    }
  
    let playlistName = 'My Playlist';
    let playlistDescription = 'Generated playlist.';
  
    switch (playlistType) {
      case 'genre':
        playlistName = 'Genre Playlist';
        playlistDescription = 'Generated based on your selected Genre.';
        break;
      case 'mood':
        playlistName = 'Mood Playlist';
        playlistDescription = 'Generated based on your selected Mood.';
        break;
      case 'recent':
        playlistName = 'Recently Played Playlist';
        playlistDescription = 'Generated based on your recent plays.';
        break;
      default:
        break;
    }
  
    fetch('https://se-dev.cse.buffalo.edu/CSE442/2024-Fall/lianamia/php/savePlaylistToTBD.php', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        tracks: trackUris,
        name: playlistName,
        description: playlistDescription,
      }),
    })
      .then((response) => response.json())
      .then((data) => alert(data.message || 'Playlist saved!'))
      .catch((err) => console.error('Error saving playlist:', err));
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

  useEffect(() => {
    fetch('https://se-dev.cse.buffalo.edu/CSE442/2024-Fall/lianamia/php/getRecentlyPlayedTracks.php', {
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

  {/*Function to generate Recently Played Recommendations playlist and display overlay*/}
  const handleGeneratePlaylist = async () => {
    const data = {
      recentlyPlayed: recentlyPlayed.map(item => item.track.id),
    };

    try {
      const response = await fetch('https://se-dev.cse.buffalo.edu/CSE442/2024-Fall/lianamia/php/generateRecommendedPlaylist.php', {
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
    fetch('https://se-dev.cse.buffalo.edu/CSE442/2024-Fall/lianamia/php/topArtists.php', {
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

  const handleShowShareOverlay = async () => {
    try {
      // Fetch the logged-in user's username
      const response = await fetch('https://se-dev.cse.buffalo.edu/CSE442/2024-Fall/lianamia/php/getUsername.php', {
        method: 'GET',
        credentials: 'include',
      });
  
      if (!response.ok) {
        throw new Error('Failed to fetch username');
      }
  
      const data = await response.json();
      const username = data.username; // Assuming the response includes { "username": "value" }
  
      // Extract the base URL up to the first hash (#) to avoid /home inclusion
      const baseUrl = window.location.href.split('#')[0];
  
      // Construct the profile URL with the username
      const profileLink = `${baseUrl}#/profile/${username}`;
  
      // Update state to display the shareable link
      setSpotifyProfileLink(profileLink);
      setShowMenu(false);
      setShowShareOverlay(true);
    } catch (error) {
      console.error('Error generating shareable link:', error);
    }
  };

   //function called when navigating to the profile page 
   const handleProfileClick = () => {
    if (username) {
        navigate(`/profile/${username}`);
    } else {
        console.error("Username not available");
    }
  };

  useEffect(() => {
    async function fetchUsername() {
        try {
          const response = await fetch('https://se-dev.cse.buffalo.edu/CSE442/2024-Fall/lianamia/php/getUsername.php', {
            method: 'GET',
            credentials: 'include',  // Ensures cookies are sent
        });
        
            const data = await response.json();
            if (data.success) {
                setUsername(data.username);
            } else {
                console.error("Failed to fetch username:", data.message);
            }
        } catch (error) {
            console.error("Error fetching username:", error);
        }
    }
 
    fetchUsername();
 }, []);
  

  

  return (
    <div style={styles.container}>
      

      <div style={styles.headerContainer}>
        {/* Top-left "TBD" logo */}
        <div style={styles.logo}>
          <h1 style={styles.logoText}>TBD</h1>
        </div>

        {/* Centered search bar */}
        <input
          type="text"
          placeholder="Search..."
          style={styles.searchBar}
        />
      
      
      <div style={styles.header}>
   
        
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
</div>
      {/* profile button */}
      <div style={styles.iconContainer}>
          <button style={styles.iconButton} onClick={handleProfileClick}>
            <img src={profileImage} alt="Profile" style={styles.profileImage} />
          </button>
      </div>

{/*THIS IS THE START OF WHAT I WANT IN THE CAROUSEL */}

      <div>
        <CarouselComponent
          handleGeneratePlaylist={handleGeneratePlaylist}
          openGenreOverlay={openGenreOverlay}
          openMoodOverlay={openMoodOverlay}
        /> {/* Use the carousel component */}
      </div>
    
      

{/*this is wheer comment started 

      <div style={styles.generateContainer}>
        <div style={styles.recentlyPlayedBox}>
          <span style={styles.recentlyPlayedText}>Recently Played</span>
        </div>
        
        <div style={styles.generateTextBox}>
          <input
            type="text"
            placeholder="Generate 20 songs based on what you have recently played"
            style={styles.textBox}
          />
          <button style={styles.generateButton} onClick={handleGeneratePlaylist}>
            Generate
          </button>
        </div>
      </div>

      <div style={styles.generateContainer}>
        <div style={styles.recentlyPlayedBox}>
          <span style={styles.recentlyPlayedText}>Genres</span>
        </div>
        
        <div style={styles.generateTextBox}>
          <input
            type="text"
            placeholder="Generate 20 songs based on a given genre"
            style={styles.textBox}
          />

          <button style={styles.generateButton} onClick={openGenreOverlay}>
            Generate
          </button>
        </div>
      </div>

      <div style={styles.generateContainer}>
        <div style={styles.recentlyPlayedBox}>
          <span style={styles.recentlyPlayedText}>Mood</span>
        </div>
        
        <div style={styles.generateTextBox}>
          <input
            type="text"
            placeholder="Generate 20 songs based on a given mood"
            style={styles.textBox}
          />

          <button style={styles.generateButton} onClick={openMoodOverlay}>
            Generate
          </button>
        </div>
      </div>

  this si where i ened the comment */}


      {/* Genre Selection Overlay */}
      {showGenreOverlay && (
        <div style={styles.overlay}>
          <div style={styles.overlayContent}>
            <button style={styles.closeButton} onClick={closeGenreOverlay}>Close</button>
            <h3>Select a Genre</h3>
            {genres.map((genre) => (
              <button
                key={genre.value}
                style={styles.genreOption}
                onClick={() => {
                  closeGenreOverlay();
                  generateGenrePlaylist(genre.value);
                }}
              >
                {genre.name}
              </button>
            ))}
          </div>
        </div>
      )} 
  
      {/* Mood Selection Overlay */}
      {showMoodOverlay && (
        <div style={styles.overlay}>
          <div style={styles.overlayContent}>
            <button style={styles.closeButton} onClick={closeMoodOverlay}>Close</button>
            <h3>Select a Mood</h3>
            {moods.map((mood) => (
              <button
                key={mood.value}
                style={styles.genreOption}
                onClick={() => {
                  closeMoodOverlay();
                  generateMoodPlaylist(mood.value); 
                  setShowPreviewOverlay(true);
                  setSelectedMood(mood.value);
                }}
              >
                {mood.name}
              </button>
            ))}
          </div>
        </div>
      )}
  
      {/* Recently Played Overlay */}
      {showRecentlyPlayedOverlay && recommendedTrackUris && (
        <div style={styles.overlay}>
          <div style={styles.overlayContent}>
            <button style={{ ...styles.closeButton, marginRight: '8px' }} onClick={closeRecentlyPlayedOverlay}>Close</button>
            <div style={styles.tooltipContainer}>
              <button
                style={styles.overlayButton}
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
                onClick={() => savePlaylistNew(recommendedTrackUris, 'recent')}
              >
                Save to Spotify
              </button>
              {isHovered && (
                <div style={styles.tooltip}>
                  This action will import the playlist into your Spotify account and save it to your TDB account.
                </div>
              )}
            </div>
            <h3>Your Recommended Playlist</h3>
  
            {recommendedTrackUris.map((tracks) => (
              <div key={tracks.uri} style={styles.playlistCard}>
                <a href={tracks.external_url} target="_blank" rel="noopener noreferrer">
                  <img
                    src={tracks.album_image ? tracks.album_image : 'https://via.placeholder.com/80'}
                    alt={tracks.song_name}
                    className="playlist-image"
                    style={styles.playlistImage}
                  />
                  <div>
                    <p style={styles.trackTitle}>{tracks.song_name}</p>
                    <p style={styles.artistName}>
                      {tracks.artist_name}
                    </p>
                  </div>
                </a>
              </div>
            ))}
          </div>
        </div>
      )}
  
      {/* Genre Playlist Preview Overlay */}
      {showPreviewOverlay && selectedGenre && (
        <div style={styles.overlay}>
          <div style={styles.overlayContent}>
            <button style={{ ...styles.closeButton, marginRight: '8px' }} onClick={closePreviewOverlay}>Close</button>
            <div style={styles.tooltipContainer}>
              <button
                style={styles.overlayButton}
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
                onClick={() => savePlaylistNew(genrePlaylist, 'genre')}
              >
                Save to Spotify
              </button>
              {isHovered && (
                <div style={styles.tooltip}>
                  This action will import the playlist into your Spotify account and save it to your TDB account.
                </div>
              )}
            </div>
            <h3>Your {selectedGenre} Genre Playlist</h3>
            {genrePlaylist?.map((song) => (
              <div key={song.external_urls.spotify} style={styles.playlistCard}>
                <a href={song.external_urls.spotify} target="_blank" rel="noopener noreferrer">
                  <img src={song.album_images[0]?.url || 'https://via.placeholder.com/80'} alt={song.song_name} style={styles.playlistImage} />
                  <p style={styles.trackTitle}>{song.song_name}</p>
                  <p style={styles.artistName}>{song.artist_name}</p>
                </a>
              </div>
            ))}
          </div>
        </div>
      )}
  
      {/* Mood Playlist Preview Overlay */}
      {showPreviewOverlay && selectedMood && (
        <div style={styles.overlay}>
          <div style={styles.overlayContent}>
              <button style={{ ...styles.closeButton, marginRight: '8px' }} onClick={closePreviewOverlay}>Close</button>
              <div style={styles.tooltipContainer}>
                <button
                  style={styles.overlayButton}
                  onMouseEnter={() => setIsHovered(true)}
                  onMouseLeave={() => setIsHovered(false)}
                  onClick={() => savePlaylistNew(moodPlaylist, 'mood')}
                >
                  Save to Spotify
                </button>
                {isHovered && (
                  <div style={styles.tooltip}>
                    This action will import the playlist into your Spotify account and save it to your TDB account.
                  </div>
                )}
              </div>
            <h3>Your {selectedMood} Mood Playlist</h3>
            {moodPlaylist?.map((track) => (
              <div key={track.uri} style={styles.playlistCard}>
                <a href={track.external_urls?.spotify} target="_blank" rel="noopener noreferrer">
                  <img src={track.album.images[0]?.url || 'https://via.placeholder.com/80'} alt={track.name} style={styles.playlistImage} />
                  <p style={styles.trackTitle}>{track.name}</p>
                  <p style={styles.artistName}>{track.artists.map((artist) => artist.name).join(', ')}</p>
                </a>
              </div>
            ))}
          </div>
        </div>
      )}

      <h2 style={styles.subtitle}>Recently Played</h2>
  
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




      {showShareOverlay && (
        <div style={styles.shareoverlay}>
          <div style={styles.shareoverlayContent}>
            <button style={styles.sharecloseButton} onClick={handleCloseShareOverlay}>Close</button>
            <p style={styles.shareMessage}>Your TBD Profile Link:</p>
            <div style={styles.shareurlbox}>
            <a href={spotifyProfileLink} target="_blank" rel="noopener noreferrer" style={{color: 'black', fontFamily: "Pavanam"}}> 
              {spotifyProfileLink}
            </a>
            </div>
          </div>
        </div>
      )}



    </div>
  );
};
  
const colors = {
  primary: '#131312', // Black background
  secondary: '#990F02', // Red for text and highlights
  white: '#D9D9D9', // For white text if needed
};

const styles = {
  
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
    position: 'relative',
    right: '1px',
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



  container: {
    padding: '20px',
    backgroundColor: colors.primary, // Set background to black
    height: '100vh',
    fontFamily: 'Arial, sans-serif',
    color: colors.secondary, // Set text color to red
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
  },

  overlayButton: {
    marginTop: '20px',
    padding: '10px 20px',
    fontSize: '1em',
    cursor: 'pointer',
    backgroundColor: '#4CAF50',
    color: 'white',
    border: 'none',
    borderRadius: '5px',
    transition: 'background-color 0.3s ease',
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

  headerContainer: {
    display: 'flex',
    justifyContent: 'space-between', 
    alignItems: 'center',
    position: 'relative', 
  },

  title: {
    fontSize: '2.5em',
    fontWeight: 'bold',
    color: colors.secondary, // Set title text to red
  },
  subtitle: {
    fontSize: '1.5em',
    fontWeight: 'bold',
    marginTop: '20px',
    color: colors.secondary, // Set subtitle text to red
  },
  playlistContainer: {
    position: 'relative',
    display: 'flex',
    flexDirection: 'row',
    gap: '20px', //this is the space between items in the playlist
    overflowX: 'auto',
    padding: '20px 0', // Remove left and right padding
    width: '100vw', // Full viewport width
    marginLeft: 'calc(-50vw + 50%)', // Align to left edge of screen
    marginRight: 'calc(-50vw + 50%)', // Align to right edge of screen
    backgroundImage: `url(${swipeBG})`,
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    backgroundBlendMode: 'overlay', 
    height: '600px',
    alignItems: 'center',
    justifyContent: 'center',
  },

  playlistCard: {
    width: '200px',
    backgroundColor: colors.white,
    borderRadius: '8px',
    padding: '10px',
    boxShadow: '0px 4px 8px rgba(0, 0, 0, 0.1)',
    textAlign: 'left',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    flexShrink: 0,
  },
  playlistImage: {
    width: '100%', // Fixed size for the track image
    height: 'auto',
    borderRadius: '10px',
    alignSelf: 'center',
  },
  trackTitle: {
    margin: 0, // Reset default margin
    fontWeight: 'bold',
  },
  artistName: {
    color: 'gray',
    margin: 0, // Reset default margin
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
  settingsImage: {
    width: '55px',
    height: '55px',
    borderRadius: '50%',
    objectFit: 'cover',
    border: 'none',
  },
  iconButton: {
    marginTop: '10px',
    border: 'none',
    backgroundColor: 'transparent',
    cursor: 'pointer',
  },
  iconImage: {
    width: '55px',
    height: '55px',
    borderRadius: '50%',
    objectFit: 'cover',
  },

  logo: {
    position: 'relative', // Fix it to the top-left corner
    zIndex: 100, // Ensure it's above other elements
  },
  logoText: {
    color: '#990F02', // Red color
    fontSize: '4rem',
    lineHight: '4rem',
    fontWeight: 'bold',
    margin: 0, // Remove default margin
  },

  searchBar: {
    height: '30px', // Set height
    width: '50%', // Half the screen width
    backgroundColor: colors.white, // White background color
    borderRadius: '8px', // Rounded corners
    padding: '10px', // Inner spacing
    border: 'none', // No border
    fontSize: '1.2em', // Adjust font size for input text
    color: colors.primary, // Black text color
    boxShadow: '0px 4px 8px rgba(0, 0, 0, 0.2)', // Add a shadow
    outline: 'none', // Remove focus outline
    margin: '10px auto', // Center horizontally
  },

  recentlyPlayedBox: {
    backgroundColor: colors.white,
    color: colors.secondary,
    width: '250px',
    height: '250px',
    borderRadius: '5px',
    fontSize: '45px',
    fontWeight: 'bold',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    textAlign: 'center',
  },
  

  recentlyPlayedText: {
    color: colors.secondary,
    fontSize: '45px', // Adjust the font size if needed to fit inside the box
  },

  // Media queries for responsiveness
  '@media (max-width: 768px)': {
    title: {
      fontSize: '2em',
    },
    subtitle: {
      fontSize: '1.2em',
    },
    playlistCard: {
      flexDirection: 'row', // Horizontal layout for small screens
    },
    overlayButton: {
      fontSize: '1em',
    },
    profileImage: {
      width: '45px',
      height: '45px',
    },
  },

  '@media (max-width: 480px)': {
    headerContainer: {
      flexDirection: 'column', // Stack header elements on small screens
      alignItems: 'flex-start',
    },
    title: {
      fontSize: '1.5em',
    },
    subtitle: {
      fontSize: '1em',
    },
    playlistContainer: {
      padding: '5px 0',
    },
    playlistCard: {
      padding: '15px', // Increase padding for touch targets
    },
    overlayContent: {
      width: '90%', // Slightly wider on small screens
    },
  },
  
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
  welcomeMessage: {
    textAlign: 'center',
    marginBottom: '20px',
    fontWeight: 'bold',
    fontSize: '2em',
    color: colors.secondary, // Red text for welcome message
  },

  iconContainer: {
    display: 'flex',
    //flexDirection: 'column', // Align profile icon and other icons vertically
    alignItems: 'flex-start', // Align profile icon to the left
    marginLeft: '20px', // Adds a margin to the left to ensure spacing
},

  iconOtherContainer: {
    display: 'flex',
    justifyContent: 'flex-end', // Align other icons to the right in this container
  },

  genreButton:{
    backgroundColor: colors.secondary, 
    color: 'white', 
    border: 'none',
    borderRadius: '8px',
    padding: '20px 40px',
    fontSize: '1.2em',
    fontWeight: 'bold',
    cursor: 'pointer',
    transition: 'background-color 0.3s ease',
    boxShadow: '0px 4px 8px rgba(0, 0, 0, 0.2)',
    width: '200px', 
    textAlign: 'center', 
  },
  generateContainer: {
    display: 'flex',
    justifyContent: 'center', // Center the left and right sections horizontally
    alignItems: 'center', // Align everything vertically
    gap: '20px', // Space between the left and right sections
    //height: '100vh', // Center the entire layout in the viewport
    padding: '0 20px', // Optional: Add horizontal padding for spacing
  },

  generateTextBox: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center', // Center the text box and button within the right section
    gap: '10px', // Space between the text box and button
    width: '300px',
  },
  

  textBox: {
    width: '100%',
    height: '40px',
    padding: '10px',
    borderRadius: '5px',
    color: 'white', // White text
    backgroundColor: 'transparent', // No background color
    border: '1px solid white', // Optional: Add a border for better visibility
  },
  
  generateButton: {
    padding: '12px 24px',
    backgroundColor: colors.secondary, // Red background
    color: 'white',
    border: 'none',
    borderRadius: '5px',
    cursor: 'pointer',
    fontSize: '1em',
  },
  
  carouselButton: {
    padding: '15px',
    fontSize: '20px',
    fontWeight: 'bold',
    borderRadius: '50%',
    backgroundColor: colors.white, // Red background
    color: 'white',
    border: 'none',
    cursor: 'pointer',
    width: '50px', // Size of the circle
    height: '50px', // Size of the circle
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
  },
  carouselContent: {
    display: 'flex',
    overflow: 'hidden',
    width: '600px', // Width of the carousel container
    flexDirection: 'column',
    alignItems: 'center',
    textAlign: 'center',
  },

  // Add this style under your existing `styles` object
  genreOption: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#D9D9D9', // Light gray background color similar to the example
    color: '#333', // Dark text color
    fontSize: '20px', // Adjust font size for consistency
    fontWeight: 'bold',
    width: '120px', // Fixed width for consistency
    height: '60px', // Fixed height for consistency
    margin: '10px', // Space around each button
    borderRadius: '8px', // Rounded corners
    cursor: 'pointer',
    transition: 'transform 0.2s ease', // Smooth hover effect
    boxShadow: '0px 4px 8px rgba(0, 0, 0, 0.1)',
  },
};

export default HomePage;
