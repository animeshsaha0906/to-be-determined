<?php
session_start();

$client_id = '6af8d08dc8214a1a9970327659dcb156';
$redirect_uri = 'https://localhost:8000/callback.php';
$scope = implode(' ', [
    'user-read-private',           // Access user's subscription details and country
    'user-read-email',             // Access the user's email address
    'user-library-read',           // Access user's saved tracks and albums
    'user-library-modify',         // Manage user's saved tracks and albums
    'playlist-read-private',       // Access user's private playlists
    'playlist-read-collaborative', // Access user's collaborative playlists
    'playlist-modify-public',      // Manage user's public playlists
    'playlist-modify-private',     // Manage user's private playlists
    'user-follow-read',            // Access user's followed artists and playlists
    'user-follow-modify',          // Manage user's followed artists and playlists
    'user-top-read',               // Access user's top artists and tracks
    'user-read-recently-played',   // Access user's recently played tracks
    'user-read-playback-position', // Access user's playback position for content like audiobooks and podcasts
    'user-read-playback-state',    // Access information about the user's current playback state
    'user-modify-playback-state',  // Control playback on user's Spotify clients and devices
    'user-read-currently-playing', // Access user's currently playing track
    'streaming',                   // Control playback of Spotify tracks (for apps with Spotify Connect)
    'app-remote-control',          // Control Spotify on other devices
    'ugc-image-upload'             // Upload images to Spotify on user's behalf (for playlist images)
]);

// Redirect to Spotify authorization page
header("Location: https://accounts.spotify.com/authorize?response_type=code&client_id=$client_id&redirect_uri=" . urlencode($redirect_uri) . "&scope=$scope");
exit();
?>
