<?php
session_start();
$accessToken = $_SESSION['access_token']; 
$data = json_decode(file_get_contents('php://input'), true);
$trackUris = $data['tracks']; // Array of track URIs

// Debug: Log received URIs to ensure they're valid
error_log('Received URIs: ' . print_r($trackUris, true));

// Check if we have valid URIs
if (empty($trackUris)) {
    echo json_encode(['message' => 'No track URIs provided.']);
    exit;
}

// Step 1: Create a new playlist for the user
$createPlaylistEndpoint = "https://api.spotify.com/v1/me/playlists";
$playlistData = json_encode([
    'name' => 'Mood Playlist',
    'description' => 'Generated based on your selected mood.',
    'public' => false,
]);


$ch = curl_init($createPlaylistEndpoint);
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_POST, true);
curl_setopt($ch, CURLOPT_HTTPHEADER, [
    "Authorization: Bearer $accessToken",
    "Content-Type: application/json"
]);
curl_setopt($ch, CURLOPT_POSTFIELDS, $playlistData);

$response = curl_exec($ch);
$playlist = json_decode($response, true);
curl_close($ch);

if (isset($playlist['id'])) {
    $playlistId = $playlist['id'];

    // Step 2: Add tracks to the created playlist
    $addTracksEndpoint = "https://api.spotify.com/v1/playlists/{$playlistId}/tracks";
    $trackData = json_encode(['uris' => $trackUris]);

    $ch = curl_init($addTracksEndpoint);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_POST, true);
    curl_setopt($ch, CURLOPT_HTTPHEADER, [
        "Authorization: Bearer $accessToken",
        "Content-Type: application/json"
    ]);
    curl_setopt($ch, CURLOPT_POSTFIELDS, $trackData);

    $addResponse = curl_exec($ch);
    $addResult = json_decode($addResponse, true);
    curl_close($ch);
    
    if (isset($addResult['snapshot_id'])) {
        echo json_encode(['message' => 'Playlist created and saved to Spotify!']);
    } else {
        error_log('Failed to add tracks: ' . $addResponse); // Log the error
        echo json_encode(['message' => 'Failed to add tracks to the playlist.', 'error' => $addResponse]);
    }
} else {
    error_log('Failed to create playlist: ' . $response); // Log the error
    echo json_encode(['message' => 'Failed to create playlist.', 'error' => $response]);
}
?>