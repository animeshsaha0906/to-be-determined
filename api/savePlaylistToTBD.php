<?php
session_start();

// Enable error reporting for debugging (should be turned off in production)
error_reporting(E_ALL);
ini_set('display_errors', 1);

// Add CORS headers
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Access-Control-Allow-Credentials: true');
header('Content-Type: application/json');

// Handle preflight request
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

include('db_connection.php');
include('token_utils.php'); // Include centralized token handling

// Ensure session variables are set
if (!isset( $_SESSION['username'], $_SESSION['user_id'])) {
    echo json_encode(['success' => false, 'message' => 'Session not properly set.']);
    exit;
}

// Extract session variables
$userName = $_SESSION['username'];
$userId = $_SESSION['user_id'];
$client_id = '6af8d08dc8214a1a9970327659dcb156';
$client_secret = 'ef0df14ce9b946ab95b10d89136bcce9';

try {
    // Get valid access token
    $accessToken = getValidAccessToken($userId, $client_id, $client_secret);
    if (!$accessToken) {
        throw new Exception('Access token is invalid or expired.');
    }

    // Parse incoming JSON data
    $data = json_decode(file_get_contents('php://input'), true);

    // Validate input data
    if (!isset($data['tracks']) || empty($data['tracks'])) {
        echo json_encode(['success' => false, 'message' => 'No tracks provided.']);
        exit;
    }

    $trackUris = $data['tracks']; // Array of track URIs
    $playlistName = $data['name'] ?? 'Default Playlist Name';
    $playlistDescription = $data['description'] ?? 'Default playlist description.';
    $genre = $data['genre'] ?? null;
    $mood = $data['mood'] ?? null;

    // Determine the base name and pattern for matching existing playlists
    if ($genre) {
        $baseName = ucfirst($genre) . ' Songs';
    } elseif ($mood) {
        $baseName = ucfirst($mood) . ' Songs';
    } else {
        $baseName = 'My Playlist';
    }

    $pattern = "/^" . preg_quote($baseName, '/') . " (\\d+)$/" ;

    // Function to fetch all playlists from Spotify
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
                throw new Exception('Failed to fetch playlists.');
            }

            $playlistsData = json_decode($playlistsResponse, true);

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

    // Fetch all existing playlists from Spotify
    $playlists = fetchAllPlaylists($accessToken);

    // Calculate the max count for playlists with the same base name
    $maxCount = 0;
    foreach ($playlists as $playlist) {
        if (preg_match($pattern, $playlist['name'], $matches)) {
            $count = intval($matches[1]);
            if ($count > $maxCount) {
                $maxCount = $count;
            }
        }
    }

    // Generate the new playlist name
    $playlistName = $baseName . ' ' . ($maxCount + 1);

    // Log the new playlist name
    error_log('New Playlist Name: ' . $playlistName);

    // Step 1: Create a new playlist on Spotify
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
                throw new Exception('Database connection failed: ' . $conn->connect_error);
            }

            $trackUrisString = implode(';', $trackUris); // Convert track URIs array to a semicolon-separated string

            // Prepare and bind the SQL statement
            $stmt = $conn->prepare("INSERT INTO playlists (user_id, userName, playlist_id, playlist_name, track_uris, track_name, track_artist) VALUES (?, ?, ?, ?, ?, ?, ?)");
            $stmt->bind_param("issssss", $userId, $userName, $playlistId, $playlistName, $trackUrisString, $trackNamesString, $trackArtistsString);

            // Execute the statement
            if ($stmt->execute()) {
                echo json_encode(['success' => true, 'message' => 'Playlist created, saved to Spotify, and stored in the database!', 'playlistName' => $playlistName]);
            } else {
                throw new Exception('Failed to save playlist to the database: ' . $stmt->error);
            }

            // Close the statement and connection
            $stmt->close();
            $conn->close();
        } else {
            throw new Exception('Failed to add tracks: ' . $addResponse);
        }
    } else {
        throw new Exception('Failed to create playlist: ' . $response);
    }
} catch (Exception $e) {
    // Log and send error response
    error_log('Error: ' . $e->getMessage());
    echo json_encode(['success' => false, 'message' => $e->getMessage()]);
}
?>
