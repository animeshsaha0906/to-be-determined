import React, { useState } from 'react';

const CarouselComponent = ({
    handleGeneratePlaylist,
    openGenreOverlay,
    openMoodOverlay,
  }) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  const generateContainers = [
    {
      title: "Recently Played",
      placeholder: "Generate 20 songs based on what you have recently played",
      buttonText: "Generate",
      onClick: handleGeneratePlaylist,
    },
    {
      title: "Genres",
      placeholder: "Generate 20 songs based on a given genre",
      buttonText: "Generate",
      onClick: openGenreOverlay,
    },
    {
      title: "Mood",
      placeholder: "Generate 20 songs based on a given mood",
      buttonText: "Generate",
      onClick: openMoodOverlay,
    },
  ];

  const goToNext = () => {
    setCurrentIndex((prevIndex) => (prevIndex + 1) % generateContainers.length);
  };

  const goToPrev = () => {
    setCurrentIndex((prevIndex) => (prevIndex - 1 + generateContainers.length) % generateContainers.length);
  };

  return (
    <div style={styles.carouselContainer}>
      <div style={styles.generateContainer}>
        <h2 style={styles.recentlyPlayedText}>
          {generateContainers[currentIndex].title}
        </h2>
        <p style={styles.placeholderText}>
          {generateContainers[currentIndex].placeholder}
        </p>
        <button
          style={styles.generateButton}
          onClick={generateContainers[currentIndex].onClick}
        >
          {generateContainers[currentIndex].buttonText}
        </button>
      </div>

      <div style={styles.carouselNav}>
        <button onClick={goToPrev} style={styles.carouselButton}>Prev</button>
        <button onClick={goToNext} style={styles.carouselButton}>Next</button>
      </div>
    </div>
  );
};

const styles = {
  carouselContainer: {
    padding: '20px',
    backgroundColor: '#131312',
    borderRadius: '8px',
    color: '#131312',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
  },
  generateContainer: {
    textAlign: 'center',
    marginBottom: '20px',
  },
  recentlyPlayedText: {
    color: '#fff',
    fontSize: '1.5em',
    fontWeight: 'bold',
  },
  placeholderText: {
    marginTop: '10px',
    fontSize: '1.2em',
    color: '#ccc',
  },
  generateButton: {
    padding: '10px 20px',
    fontSize: '1.2em',
    marginTop: '10px',
    backgroundColor: '#990F02',
    color: '#fff',
    border: 'none',
    borderRadius: '5px',
    cursor: 'pointer',
  },
  carouselNav: {
    display: 'flex',
    justifyContent: 'space-between',
    width: '50%',
  },
  carouselButton: {
    padding: '10px 20px',
    fontSize: '1.2em',
    backgroundColor: '#D9D9D9',
    color: '#131312',
    border: 'none',
    borderRadius: '5px',
    cursor: 'pointer',
  },
};

export default CarouselComponent;
