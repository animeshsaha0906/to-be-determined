

<?php
session_start();

// Spotify app credentials
$client_id = 'f02797237332464387bf7d9c74b150c8';
$redirect_uri = 'https://se-dev.cse.buffalo.edu/CSE442/2024-Fall/asaha5/php/callback.php';

// Scopes required for your app
$scope = implode(' ', [
    'user-read-private',
    'user-read-email',
    'user-library-read',
    'user-top-read',
    'playlist-read-private',
    'user-read-recently-played',
    'playlist-modify-public',
    'playlist-modify-private'
]);

// Build the authorization URL
$params = [
    'response_type' => 'code',
    'client_id' => $client_id,
    'redirect_uri' => $redirect_uri,
    'scope' => $scope
];

$auth_url = 'https://accounts.spotify.com/authorize?' . http_build_query($params);
    'user-read-private', 'user-read-email', 'user-library-read', 'user-top-read',
    'playlist-read-private', 'user-read-recently-played','playlist-modify-public',  // Allows creating and modifying public playlists
    'playlist-modify-private'  // Allows creating and modifying private playlists
]);

// Redirect to Spotify authorization page
header("Location: $auth_url");
exit();
?>

?>