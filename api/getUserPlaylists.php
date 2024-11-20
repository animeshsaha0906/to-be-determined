<?php
session_start();

header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Access-Control-Allow-Credentials: true');
header('Content-Type: application/json');

include('db_connection.php');
include('token_utils.php'); // Include the centralized token utility

try {
    // Database connection details
    $servername = "localhost";
    $username = "anasca";
    $password = "50445248";
    $dbname = "cse442_2024_fall_team_l_db";

    // Create connection
    $conn = new mysqli($servername, $username, $password, $dbname);

    // Check connection
    if ($conn->connect_error) {
        throw new Exception('Database connection failed: ' . $conn->connect_error);
    }

    // Get the username from the query parameter
    $usernameParam = $_GET['username'] ?? null;

    if (!$usernameParam) {
        http_response_code(400);
        throw new Exception('Username is required');
    }

    // Fetch user_id based on the provided username
    $sqlUserId = "SELECT id, spotify_access_token FROM tbdusers WHERE username = ?";
    $stmtUserId = $conn->prepare($sqlUserId);
    $stmtUserId->bind_param("s", $usernameParam);
    $stmtUserId->execute();
    $resultUserId = $stmtUserId->get_result();

    if ($resultUserId->num_rows === 0) {
        http_response_code(404);
        echo json_encode([]); // Return an empty array if the user is not found
        exit;
    }

    $user = $resultUserId->fetch_assoc();
    $userId = $user['id'];
    $spotifyAccessToken = $user['spotify_access_token'];
    $stmtUserId->close();

    // Check if the user is connected to Spotify
    if (empty($spotifyAccessToken)) {
        echo json_encode([]); // Return an empty array if the user is not connected to Spotify
        exit;
    }

    $client_id = '6af8d08dc8214a1a9970327659dcb156';
    $client_secret = 'ef0df14ce9b946ab95b10d89136bcce9';
    $access_token = getValidAccessToken($userId, $client_id, $client_secret);

    if (!$access_token) {
        echo json_encode([]); // Return an empty array if no valid access token
        exit;
    }

    // Fetch playlists and their associated tracks for the user
    $sql = "SELECT playlist_id, playlist_name, track_uris, track_name, track_artist 
            FROM playlists 
            WHERE user_id = ?";
    $stmt = $conn->prepare($sql);
    $stmt->bind_param("s", $userId);
    $stmt->execute();
    $result = $stmt->get_result();

    if ($result->num_rows === 0) {
        echo json_encode([]); // Return an empty array if no playlists found
        exit;
    }

    $playlists = [];
    while ($row = $result->fetch_assoc()) {
        $playlistId = $row['playlist_id'];

        // If this playlist ID hasn't been seen yet, initialize a new playlist entry
        if (!isset($playlists[$playlistId])) {
            $playlists[$playlistId] = [
                'playlist_id' => $row['playlist_id'],
                'playlist_name' => $row['playlist_name'],
                'tracks' => [] // Initialize tracks array
            ];
        }

        // Split track_uris, track_name, and track_artist by semicolons to get individual tracks
        $trackUris = explode(';', $row['track_uris']);
        $trackNames = explode(';', $row['track_name']);
        $trackArtists = explode(';', $row['track_artist']);

        // Loop through each track to fetch its album image and other details
        for ($i = 0; $i < count($trackUris); $i++) {
            $trackUri = $trackUris[$i] ?? ''; // Fallback if array length doesn't match
            $trackName = $trackNames[$i] ?? '';
            $trackArtist = $trackArtists[$i] ?? '';

            // Fetch album image for each track
            $albumImage = fetchAlbumImage($trackUri, $access_token);

            // Add each track's information to the playlist's tracks array
            $playlists[$playlistId]['tracks'][] = [
                'albumImage' => $albumImage,
                'name' => $trackName,
                'artist' => $trackArtist,
                'track_uri' => $trackUri
            ];
        }
    }

    // Re-index playlists for JSON output
    echo json_encode(array_values($playlists));
} catch (Exception $e) {
    error_log('Error: ' . $e->getMessage());
    echo json_encode([]); // Return an empty array on error
} finally {
    if (isset($conn)) {
        $conn->close();
    }
}

// Function to fetch album image from Spotify API
function fetchAlbumImage($trackUri, $access_token) {
    $trackId = substr($trackUri, strrpos($trackUri, ":") + 1);
    $trackUrl = "https://api.spotify.com/v1/tracks/$trackId";

    $ch = curl_init();
    curl_setopt($ch, CURLOPT_URL, $trackUrl);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_HTTPHEADER, [
        'Authorization: Bearer ' . $access_token,
    ]);

    $response = curl_exec($ch);
    curl_close($ch);

    if ($response === false) {
        error_log('Failed to fetch track details for URI: ' . $trackUri);
        return ''; // Return empty string if fetching fails
    }

    $trackDetails = json_decode($response, true);
    return $trackDetails['album']['images'][0]['url'] ?? ''; // Return the first image URL
}
