<?php
session_start();

// Enable error reporting for debugging
error_reporting(E_ALL);
ini_set('display_errors', 1);

// Add CORS headers
header('Access-Control-Allow-Origin: https://se-dev.cse.buffalo.edu/CSE442/2024-Fall/asaha5/');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Access-Control-Allow-Credentials: true');
header('Content-Type: application/json');

// Handle preflight request
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// Fetch data from the request
$accessToken = $_SESSION['access_token']; 
$data = json_decode(file_get_contents('php://input'), true);

// Validate the input data
if (!isset($data['tracks']) || !is_array($data['tracks']) || empty($data['tracks'])) {
    echo json_encode(['success' => false, 'message' => 'No valid track URIs provided.']);
    exit;
}

$trackUris = $data['tracks'];
$mood = $data['mood'] ?? null;
$genre = $data['genre'] ?? null;
$playlistDescription = $data['description'] ?? 'Default playlist description.';

// Determine the base name and pattern for matching existing playlists
if ($genre) {
    // Handle genre-based playlist
    $baseName = ucfirst($genre) . ' Songs';
} else if ($mood) {
    // Handle mood-based playlist
    $baseName = ucfirst($mood) . ' Songs';
} else {
    // Default playlist
    $baseName = 'My Playlist';
}

$pattern = "/^" . preg_quote($baseName, '/') . " (\\d+)$/";

// Function to fetch all playlists
function fetchAllPlaylists($accessToken) {
    $playlists = [];
    $limit = 50;
    $offset = 0;
    $total = null;

    do {
        $playlistsEndpoint = "https://api.spotify.com/v1/me/playlists?limit=$limit&offset=$offset";
        $ch = curl_init($playlistsEndpoint);
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        curl_setopt($ch, CURLOPT_HTTPHEADER, [
            "Authorization: Bearer $accessToken",
            "Content-Type: application/json",
        ]);

        $playlistsResponse = curl_exec($ch);
        $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);

        if ($httpCode >= 400) {
            error_log('Failed to fetch playlists. HTTP status code: ' . $httpCode . '. Response: ' . $playlistsResponse);
            echo json_encode(['success' => false, 'message' => 'Failed to fetch playlists.', 'error' => $playlistsResponse]);
            exit;
        }

        $playlistsData = json_decode($playlistsResponse, true);

        // Log the fetched data
        error_log('Fetched Playlists Data: ' . print_r($playlistsData, true));

        if (isset($playlistsData['items'])) {
            $playlists = array_merge($playlists, $playlistsData['items']);
            $offset += $limit;
            $total = $playlistsData['total'];
        } else {
            break;
        }
    } while ($total !== null && count($playlists) < $total);

    return $playlists;
}

// Fetch all existing playlists
$playlists = fetchAllPlaylists($accessToken);

// Calculate the max count
$maxCount = 0;
foreach ($playlists as $playlist) {
    if (preg_match($pattern, $playlist['name'], $matches)) {
        $count = intval($matches[1]);
        if ($count > $maxCount) {
            $maxCount = $count;
        }
    }
}

// Log the max count
error_log('Max Count Found: ' . $maxCount);

// Generate the new playlist name
$playlistName = $baseName . ' ' . ($maxCount + 1);

// Log the new playlist name
error_log('New Playlist Name: ' . $playlistName);

// Create the new playlist
$createPlaylistEndpoint = "https://api.spotify.com/v1/me/playlists";
$playlistData = json_encode([
    'name' => $playlistName,
    'description' => $playlistDescription,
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
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);

$playlist = json_decode($response, true);

// Check if the playlist creation was successful
if ($httpCode === 201 && isset($playlist['id'])) {
    $playlistId = $playlist['id'];

    // Step 3: Add tracks to the created playlist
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
    $addHttpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);

    error_log('Add Tracks Response: ' . print_r($addResult, true));

    if ($addHttpCode === 201 && isset($addResult['snapshot_id'])) {
        echo json_encode(['success' => true, 'message' => 'Playlist created and saved to Spotify!', 'playlistName' => $playlistName]);
    } else {
        error_log('Failed to add tracks: ' . $addResponse);
        echo json_encode(['success' => false, 'message' => 'Failed to add tracks to the playlist.', 'error' => $addResponse]);
    }
} else {
    error_log('Failed to create playlist: ' . $response);
    echo json_encode(['success' => false, 'message' => 'Failed to create playlist.', 'error' => $response]);
}
?>
