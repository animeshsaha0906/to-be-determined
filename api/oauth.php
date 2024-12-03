
<?php
session_start();

// Spotify app credentials


$client_id = '6af8d08dc8214a1a9970327659dcb156';
$redirect_uri = 'https://se-dev.cse.buffalo.edu/CSE442/2024-Fall/nafismor/php/callback.php';




// Scopes required for your app
$scope = implode(' ', [
    'user-read-private',
    'user-read-email',
    'user-library-read',
    'user-top-read',
    'playlist-read-private',
    'user-read-recently-played',
    'playlist-modify-public',  // Allows creating and modifying public playlists
    'playlist-modify-private'  // Allows creating and modifying private playlists
]);

// Build the authorization URL
$params = [
    'response_type' => 'code',
    'client_id' => $client_id,
    'redirect_uri' => $redirect_uri,
    'scope' => $scope
];

$auth_url = 'https://accounts.spotify.com/authorize?' . http_build_query($params);

// Redirect to Spotify authorization page
header("Location: $auth_url");
exit();

