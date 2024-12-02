import React, { useState, useEffect } from 'react';
import recentplayed from './icons8-replay-90.png';
import genre from './icons8-music-note-128.png';
import mood from './icons8-theatre-100.png';

const CarouselComponent = ({ handleGeneratePlaylist, openGenreOverlay, openMoodOverlay }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);

  const generateContainers = [
    {
      title: "Recently Played",
      placeholder: "Generate 20 songs based on what you have recently played",
      buttonText: "Generate",
      onClick: handleGeneratePlaylist,
      image: recentplayed,
    },
    {
      title: "Genres",
      placeholder: "Generate 20 songs based on a given genre",
      buttonText: "Generate",
      onClick: openGenreOverlay,
      image: genre,
    },
    {
      title: "Mood",
      placeholder: "Generate 20 songs based on a given mood",
      buttonText: "Generate",
      onClick: openMoodOverlay,
      image: mood,
    },
  ];

  const goToNext = () => {
    setCurrentIndex((prevIndex) => (prevIndex + 1) % generateContainers.length);
  };

  const goToPrev = () => {
    setCurrentIndex((prevIndex) => (prevIndex - 1 + generateContainers.length) % generateContainers.length);
  };

  const { title, placeholder, buttonText, onClick, image } = generateContainers[currentIndex];

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 768);
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  const styles = {
    carouselContainer: {
      paddingTop: '30px',
      paddingLeft: '20px',
      paddingRight: '20px',
      backgroundColor: '#131312',
      borderRadius: '8px',
      color: '#131312',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center',
    },
    generateContainer: {
      display: 'flex',
      textAlign: 'center',
      marginBottom: '20px',
      alignItems: 'center',
      ...(isMobile && {
        flexDirection: 'column', // Stack items vertically for mobile
      }),
    },
    recentlyPlayedBox: {
      backgroundColor: '#D9D9D9',
      color: '#990F02',
      width: isMobile ? '200px' : '250px', // Adjust size for mobile
      height: isMobile ? '200px' : '250px',
      borderRadius: '20px',
      fontSize: isMobile ? '30px' : '45px', // Adjust text size for mobile
      fontWeight: 'bold',
      display: 'flex',
      flexDirection: 'column', // Stack items vertically
      alignItems: 'center',
      justifyContent: 'center',
      textAlign: 'center',
      padding: '10px', // Optional padding to space things out
    },
    recentlyPlayedText: {
      color: '#990F02',
      fontSize: '1em', // Adjust font size to be more readable
      fontWeight: 'bold',
      marginBottom: '10px', // Add margin to create space between the text and the image
    },
    recentlyPlayedImage: {
      width: isMobile ? '50%' : '30%', // Adjust image size for mobile
      height: 'auto', // Let the height adjust proportionally to the width
      objectFit: 'cover', // Ensure the image looks good
      borderRadius: '5px', // Match the border radius of the box
    },
    transparentBox: {
      backgroundColor: 'transparent', // Fully transparent background
      width: '300px', // Set fixed width
      height: '100px', // Set fixed height
      display: 'flex', // Use Flexbox for centering the text
      justifyContent: 'center', // Center horizontally
      alignItems: 'center', // Center vertically
      padding: '10px',
      border: 'none', // No border
    },
    placeholderText: {
      fontSize: '1.5em', // Slightly larger font size
      color: '#ccc', // Keep light gray text color
      textAlign: 'center', // Center the text inside the box
    },
    generateButton: {
      padding: '10px 20px',
      fontSize: isMobile ? '1em' : '1.2em', // Adjust button size for mobile
      marginTop: '10px',
      backgroundColor: '#990F02',
      color: '#fff',
      border: 'none',
      borderRadius: '5px',
      cursor: 'pointer',
    },
    carouselButton: {
      width: isMobile ? '25px' : '30px', // Adjust size for mobile
      height: isMobile ? '25px' : '30px',
      fontSize: isMobile ? '0.7em' : '0.8em',
      backgroundColor: '#D9D9D9',
      color: '#131312',
      border: 'none',
      borderRadius: '50%', // Keeps the button round
      cursor: 'pointer',
      display: 'flex', // Flexbox for centering the icon
      justifyContent: 'center',
      alignItems: 'center',
      margin: isMobile ? '10px 0' : '0 25px', // Adjust spacing for mobile
    },
    generateTextBox: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      marginLeft: isMobile ? 0 : '50px', // Adjust alignment for mobile
    },
  };

  return (
    <div style={styles.carouselContainer}>
      <div style={styles.generateContainer}>
        <button onClick={goToPrev} style={styles.carouselButton}>&lt;</button>
        <div style={styles.recentlyPlayedBox}>
          <span style={styles.recentlyPlayedText}>{title}</span>
          <img src={image} alt={title} style={styles.recentlyPlayedImage} />
        </div>
        <div style={styles.generateTextBox}>
          <div style={styles.transparentBox}>
            <p style={styles.placeholderText}>{placeholder}</p>
          </div>
          <button style={styles.generateButton} onClick={onClick}>
            {buttonText}
          </button>
        </div>
        <button onClick={goToNext} style={styles.carouselButton}>&gt;</button>
      </div>
    </div>
  );
};

export default CarouselComponent;
