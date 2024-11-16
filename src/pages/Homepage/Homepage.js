import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import profileImage from './Generic_avatar.png';
import linkImage from './link.png';
import settingsIcon from './settingsIcon.png';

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
  const [showShareOverlay, setShowShareOverlay] = useState(false); // Overlay for sharing profile
  const [spotifyProfileLink, setSpotifyProfileLink] = useState(''); 
  const [moodPlaylistName, setMoodPlaylistName] = useState('');
  const [profilePhoto, setProfilePhoto] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [showSearchOverlay, setShowSearchOverlay] = useState(false);

    //to get username for profile page 
  const [username, setUsername] = useState(null);

  //function to get logged in user's username 
  //(to then be able to redirect them to their own profile page with a custom url)
   useEffect(() => {
    async function fetchUsername() {
        try {
          const response = await fetch('https://se-dev.cse.buffalo.edu/CSE442/2024-Fall/nafismor/php/getUsername.php', {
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

useEffect(() => {
  const fetchProfilePhoto = async () => {
    if (!username) return; // Ensure username is available

    try {
      const response = await fetch(`https://se-dev.cse.buffalo.edu/CSE442/2024-Fall/nafismor/php/getProfilePhoto.php?username=${username}`, {
        method: 'GET',
        credentials: 'include',
      });

      if (response.ok) {
        const blob = await response.blob();
        const photoUrl = URL.createObjectURL(blob);
        setProfilePhoto(photoUrl);
      } else {
        console.error('Profile photo not found. Falling back to default.');
        setProfilePhoto(profileImage); // Default image if no profile photo
      }
    } catch (error) {
      console.error('Error fetching profile photo:', error);
      setProfilePhoto(profileImage); // Default image on error
    }
  };

  fetchProfilePhoto();
}, [username]); // Re-fetch when username changes


//function called when navigating to the profile page 
  const handleProfileClick = () => {
  if (username) {
      navigate(`/profile/${username}`);
  } else {
      console.error("Username not available");
  }
};

  

  //search
  const [accessToken, setAccessToken] = useState('');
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

  useEffect(() => {
    const fetchAccessToken = async () => {
      try {
        const response = await fetch('https://se-dev.cse.buffalo.edu/CSE442/2024-Fall/nafismor/php/callback.php', {
          method: 'GET',
          credentials: 'include',
        });
        const data = await response.json();
        
        if (data.access_token) {
          setAccessToken(data.access_token);
        } else {
          console.error('Access token is missing or invalid:', data);
        }
      } catch (error) {
        console.error('Error fetching access token:', error);
      }
    };
  
    fetchAccessToken();
  }, []);
  useEffect(() => {
    fetch('https://se-dev.cse.buffalo.edu/CSE442/2024-Fall/nafismor/php/getRecentlyPlayedTracks.php', {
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
      const response = await fetch(`https://se-dev.cse.buffalo.edu/CSE442/2024-Fall/nafismor/php/searchUsers.php?query=${encodeURIComponent(searchQuery)}`, {
        method: 'GET',
        credentials: 'include',
      });
      const data = await response.json();
      
      if (data.success) {
        setSearchResults(data.users);
        setShowSearchOverlay(true); // Show overlay when there are results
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
  const handleShowShareOverlay = () => {
    // Extract the base URL up to the first hash (#) to avoid /home inclusion
    const baseUrl = window.location.href.split('#')[0]; 
    
    // Construct the correct profile URL
    const profileLink = `${baseUrl}#/profile/`;
  
    setSpotifyProfileLink(profileLink);
    setShowShareOverlay(true);
  };
  const handleCloseShareOverlay = () => setShowShareOverlay(false);
  const handleCloseOverlay = () => setShowOverlay(false);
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
    fetch('https://se-dev.cse.buffalo.edu/CSE442/2024-Fall/nafismor/php/php/savePlaylistToTBD.php', {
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
    fetch(`https://se-dev.cse.buffalo.edu/CSE442/2024-Fall/nafismor/php/getGenre.php?genre=${genre}`, {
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
    fetch(`https://se-dev.cse.buffalo.edu/CSE442/2024-Fall/nafismor/php/generateMoodPlaylist.php?mood=${mood}`, {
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
      const response = await fetch('https://se-dev.cse.buffalo.edu/CSE442/2024-Fall/nafismor/php/generateRecommendedPlaylist.php', {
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
    fetch('https://se-dev.cse.buffalo.edu/CSE442/2024-Fall/nafismor/php/topArtists.php', {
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

      <div style={styles.searchContainer}>
        <input
          type="text"
          value={searchQuery}
          onChange={handleSearchChange}
          placeholder="Search for Spotify account"
          style={styles.searchInput}
        />
        
      </div>

      {showSearchOverlay && (
        <div style={styles.searchoverlay}>
          <div style={styles.overlayContainer}>
            <button style={styles.closeButton} onClick={handleCloseSearchOverlay}>Close</button>
            <h3>Search Results</h3>
            <div style={styles.searchResultsContainer}>
              {searchResults.length > 0 ? (
                searchResults.map((user) => (
                  
                  
                  <div key={user.id} style={styles.searchResultItem}>
                    <img src={profileImage} alt="User Profile" style={styles.userImage} />
                    <div>
                     <p><a href="https://se-dev.cse.buffalo.edu/CSE442/2024-Fall/asaha5/#/profile">{user.username}</a></p> 
                    </div>
                  </div>
                ))
              ) : (
                <p>No users found.</p>
              )}
            </div>
          </div>
        </div>
      )}
      <div style={styles.headerContainer}>
        <div style={styles.welcomeMessage}>
          <h1>Welcome to TBD!</h1>
          <p>Playlists Just For You</p>
        </div>
        
        <div style={styles.iconContainer}>

        <button style={styles.iconButton} onClick={handleProfileClick}>
    <img
      src={profilePhoto || profileImage} // Dynamically set the source
      alt="Profile"
      style={styles.profileImage}
    />
  </button>


        
          <button style={styles.iconButton} onClick={() => navigate('/settings')}>
            <img src={settingsIcon} alt="Settings" style={styles.settingsImage} />
          </button>
          <button style={styles.iconButton} onClick={handleShowShareOverlay}>
            <img src={linkImage} alt="Share Link" style={styles.iconImage} />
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
  
      <h2 style={styles.subtitle}>Playlists based on</h2>
      <div style={styles.generationContainer}>
        <button style={styles.genreButton} onClick={openGenreOverlay}>Genre</button>
        <button style={styles.genreButton} onClick={openMoodOverlay}>Mood</button>
        <button style={styles.genreButton} onClick={handleGeneratePlaylist}>Recently Played</button>
      </div>
  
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
            <div style={styles.moodContainer}> 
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
        </div>
      )}
  
      {/* Recently Played Overlay */}
      {/* Recently Played Overlay */}
{showRecentlyPlayedOverlay && recommendedTrackUris && (
  <div style={styles.overlay}>
    <div style={styles.overlayContent}>
      <button style={styles.closeButton} onClick={closeRecentlyPlayedOverlay}>Close</button>
      <h3>Your Recommended Playlist</h3>
      <div style={styles.gridContainer}> {/* Apply 5x4 grid layout */}
        {recommendedTrackUris.slice(0, 20).map((tracks) => ( // Limit to 20 tracks for a 5x4 grid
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
    </div>
  </div>
)}

  
      {/* Genre Playlist Preview Overlay */}
      {/* Genre Playlist Preview Overlay */}
{showPreviewOverlay && selectedGenre && (
  <div style={styles.overlay}>
    <div style={styles.overlayContent}>
      <button style={styles.closeButton} onClick={closePreviewOverlay}>Close</button>
      <h3>Your {selectedGenre} Genre Playlist</h3>
      <div style={styles.gridContainer}> {/* Apply 5x4 grid layout */}
        {genrePlaylist?.slice(0, 20).map((song) => ( // Limit to 20 songs for a 5x4 grid
          <div key={song.external_urls.spotify} style={styles.playlistCard}>
            <a href={song.external_urls.spotify} target="_blank" rel="noopener noreferrer">
              <img src={song.album_images[0]?.url || 'https://via.placeholder.com/80'} alt={song.song_name} style={styles.playlistImage} />
              <p style={styles.trackTitle}>{song.song_name}</p>
              <p style={styles.artistName}>{song.artist_name}</p>
            </a>
          </div>
        ))}
      </div>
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
    </div>
  </div>
)}

  
      {/* Mood Playlist Preview Overlay */}
      {/* Mood Playlist Preview Overlay */}
{showPreviewOverlay && selectedMood && (
  <div style={styles.overlay}>
    <div style={styles.overlayContent}>
      <button style={styles.closeButton} onClick={closePreviewOverlay}>Close</button>
      <h3>Your {selectedMood} Mood Playlist</h3>
      <div style={styles.gridContainer}> {/* Apply 5x4 grid layout */}
        {moodPlaylist?.slice(0, 20).map((track) => ( // Limit to 20 tracks for a 5x4 grid
          <div key={track.uri} style={styles.playlistCard}>
            <a href={track.external_urls?.spotify} target="_blank" rel="noopener noreferrer">
              <img src={track.album.images[0]?.url || 'https://via.placeholder.com/80'} alt={track.name} style={styles.playlistImage} />
              <p style={styles.trackTitle}>{track.name}</p>
              <p style={styles.artistName}>{track.artists.map((artist) => artist.name).join(', ')}</p>
            </a>
          </div>
        ))}
      </div>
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
    </div>
  </div>
)}

    </div>
  );
};
  


const styles = {
  //link style change
  a:{
    color: '#333', 
    textDecoration: 'none'
},

 
  //search
  
  container: {
    padding: '20px',
    backgroundColor: '#d7ff9e',
    fontFamily: 'Arial, sans-serif',
  },
  searchContainer: {
    display: 'flex',
    marginBottom: '20px',
    position: 'relative',
  },
  searchInput: {
    width: '300px',
    padding: '10px',
    fontSize: '1em',
  },
  searchOverlay: {
    position: 'absolute',
    top: '100%', // Position below the search bar
    left: '0',
    width: '300px', // Match the search bar width
    backgroundColor: 'white',
    border: '1px solid #ddd',
    borderRadius: '5px',
    boxShadow: '0px 4px 8px rgba(0,0,0,0.1)',
    zIndex: 1000,
    marginTop: '5px',
  },
  searchResultsContainer: {
    padding: '10px',
    maxHeight: '200px',
    overflowY: 'auto',
  },
  searchResultItem: {
    display: 'flex',
    alignItems: 'center',
    padding: '10px 0',
    borderBottom: '1px solid #ddd',
  },
  userImage: {
    width: '40px',
    height: '40px',
    borderRadius: '50%',
    marginRight: '10px',
  },
  noResults: {
    padding: '10px',
    textAlign: 'center',
    color: 'gray',
  },
  //mood container horizontal view
  moodContainer: {
    display: 'flex',
    flexDirection: 'row',  // Set mood buttons to display in a row
    gap: '10px',           // Add space between each button
    justifyContent: 'center',  // Center the buttons horizontally
    flexWrap: 'wrap',      // Wrap to the next line if there are many items
  },

  //generated mood in 5*4 
  gridContainer: {
    display: 'grid',
    gridTemplateColumns: 'repeat(5, 1fr)',  // 5 columns
    gap: '20px',                             // Space between each item
    marginTop: '20px',
    justifyItems: 'center',                  // Center items within each grid cell
  },
  container: {
    padding: '20px',
    backgroundColor: '#d7ff9e',
    height: '100vh',
    fontFamily: 'Arial, sans-serif',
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
    justifyContent: 'center', 
    alignItems: 'center',
    position: 'relative', 
    marginBottom: '20px',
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
    flexDirection: 'row', 
    gap: '20px', // Gap between items
    overflowX: 'auto',
    padding: '10px 0',
    marginTop: '20px',
  },
  playlistCard: {
    width: '200px',
    backgroundColor: 'white',
    borderRadius: '8px',
    padding: '10px',
    boxShadow: '0px 4px 8px rgba(0, 0, 0, 0.1)',
    textAlign: 'left',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    marginTop:'10px',
    flexShrink: 0,
  },
  playlistImage: {
    width: '90%', // Fixed size for the track image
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
    border: 'none',
    backgroundColor: 'transparent',
    cursor: 'pointer',
  },
  iconImage: {
    width: '55px',
    height: '55px',
    
    objectFit: 'cover',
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
    fontSize: '2em'
  },

  iconContainer: {
    position: 'absolute', 
    right: '20px',
    top: '0',
    display: 'flex',
    gap: '10px',
  },
  genreButton:{
    backgroundColor: '#4CAF50', 
    color: 'white', 
    border: 'none',
    borderRadius: '8px',
    padding: '20px 40px',
    fontSize: '1.5em',
    fontWeight: 'bold',
    cursor: 'pointer',
    transition: 'background-color 0.3s ease',
    boxShadow: '0px 4px 8px rgba(0, 0, 0, 0.2)',
    width: '600px', 
    textAlign: 'center', 
  },
  generationContainer: {
    display: 'flex',
    justifyContent: 'space-between',
    marginTop: '20px',
    gap: '20px',
    width: '100%',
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