<?php
session_start();

// Enable error reporting for debugging
error_reporting(E_ALL);
ini_set('display_errors', 1);

// Add CORS headers
header('Access-Control-Allow-Origin: https://se-dev.cse.buffalo.edu/CSE442/2024-Fall/skim243/');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Access-Control-Allow-Credentials: true');
header('Content-Type: application/json');

// Handle preflight request
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

$accessToken = $_SESSION['access_token'];
$data = json_decode(file_get_contents('php://input'), true);
$trackUris = $data['tracks']; // Array of track URIs
$userName = $_SESSION['username']; // Assuming username is stored in session
$userId = $_SESSION['user_id']; // Assuming user_id is stored in session
$playlistName = $data['name'] ?? 'Default Playlist Name';
$playlistDescription = $data['description'] ?? 'Default playlist description.';

// Step 1: Create a new playlist for the user on Spotify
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
$playlist = json_decode($response, true);
curl_close($ch);

if (isset($playlist['id'])) {
    $playlistId = $playlist['id'];

    // Step 2: Add tracks to the created playlist on Spotify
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
        // Step 3: Retrieve track details and create track_name and track_artist strings
        $trackNames = [];
        $trackArtists = [];
        foreach ($trackUris as $uri) {
            $trackId = str_replace("spotify:track:", "", $uri);
            $trackDetailsEndpoint = "https://api.spotify.com/v1/tracks/{$trackId}";

            $ch = curl_init($trackDetailsEndpoint);
            curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
            curl_setopt($ch, CURLOPT_HTTPHEADER, [
                "Authorization: Bearer $accessToken"
            ]);

            $trackResponse = curl_exec($ch);
            $trackInfo = json_decode($trackResponse, true);
            curl_close($ch);

            if (isset($trackInfo['name']) && isset($trackInfo['artists'][0]['name'])) {
                $trackNames[] = $trackInfo['name'];
                $trackArtists[] = $trackInfo['artists'][0]['name'];
            }
        }

        // Join track names and artist names into single strings separated by semicolons
        $trackNamesString = implode('; ', $trackNames);
        $trackArtistsString = implode('; ', $trackArtists);

        // Step 4: Connect to MySQL database and save playlist info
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

        $trackUrisString = implode(';', $trackUris); // Convert track URIs array to a semicolon-separated string

        // Prepare and bind the SQL statement
        $stmt = $conn->prepare("INSERT INTO playlists (user_id, userName, playlist_id, playlist_name, track_uris, track_name, track_artist) VALUES (?, ?, ?, ?, ?, ?, ?)");
        $stmt->bind_param("issssss", $userId, $userName, $playlistId, $playlistName, $trackUrisString, $trackNamesString, $trackArtistsString);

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
