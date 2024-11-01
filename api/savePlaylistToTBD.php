<?php
session_start();

// Enable error reporting for debugging
error_reporting(E_ALL);
ini_set('display_errors', 1);

$accessToken = $_SESSION['access_token'];
$data = json_decode(file_get_contents('php://input'), true);

$trackUris = $data['tracks']; // Array of track URIs
$mood = $data['mood'] ?? null;
$genre = $data['genre'] ?? null;
$playlistDescription = $data['description'] ?? 'Generated playlist description.';

// Debug: Log received URIs to ensure they're valid
error_log('Received URIs: ' . print_r($trackUris, true));

// Check if we have valid URIs
if (empty($trackUris)) {
    echo json_encode(['success' => false, 'message' => 'No track URIs provided.']);
    exit;
}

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

// Step 1: Create a new playlist for the user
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
    $addHttpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);

    error_log('Add Tracks Response: ' . print_r($addResult, true));

    if ($addHttpCode === 201 && isset($addResult['snapshot_id'])) {
        // Step 3: Connect to MySQL database and save playlist info
        $servername = "localhost";
        $username = "skim243";
        $password = "50440102";
        $dbname = "skim243_db";

        // Create connection
        $conn = new mysqli($servername, $username, $password, $dbname);

        // Check connection
        if ($conn->connect_error) {
            echo json_encode(['success' => false, 'message' => 'Database connection failed.', 'error' => $conn->connect_error]);
            exit;
        }

        $userId = $_SESSION['user_id']; // Assuming user_id is stored in session
        $trackUrisString = implode(';', $trackUris); // Convert track URIs array to a semicolon-separated string

        // Prepare and bind the SQL statement
        $stmt = $conn->prepare("INSERT INTO playlists (user_id, playlist_id, playlist_name, track_uris) VALUES (?, ?, ?, ?)");
        $stmt->bind_param("ssss", $userId, $playlistId, $playlistName, $trackUrisString);

        // Execute the statement
        if ($stmt->execute()) {
            echo json_encode(['success' => true, 'message' => 'Playlist created, saved to Spotify, and stored in the database!', 'playlistName' => $playlistName]);
        } else {
            echo json_encode(['success' => false, 'message' => 'Failed to save playlist to the database.', 'error' => $stmt->error]);
        }

        // Close the statement and connection
        $stmt->close();
        $conn->close();
    } else {
        error_log('Failed to add tracks: ' . $addResponse);
        echo json_encode(['success' => false, 'message' => 'Failed to add tracks to the playlist.', 'error' => $addResponse]);
    }
} else {
    error_log('Failed to create playlist: ' . $response);
    echo json_encode(['success' => false, 'message' => 'Failed to create playlist.', 'error' => $response]);
}
?>
