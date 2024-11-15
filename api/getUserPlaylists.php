<?php
session_start();
header('Access-Control-Allow-Origin: *');
header('Content-Type: application/json');

// Database connection details
$servername = "localhost";
$username = "skim243";
$password = "50440102";
$dbname = "cse442_2024_fall_team_l_db";

// Create connection
$conn = new mysqli($servername, $username, $password, $dbname);

// Check connection
if ($conn->connect_error) {
    die(json_encode(['message' => 'Database connection failed: ' . $conn->connect_error]));
}

// Get the username from the query parameter
$usernameParam = $_GET['username'] ?? null;

if (!$usernameParam) {
    echo json_encode(['message' => 'Username is required']);
    http_response_code(400);
    exit;
}

// Fetch user_id based on the provided username
$sqlUserId = "SELECT id FROM tbdusers WHERE username = ?";
$stmtUserId = $conn->prepare($sqlUserId);
$stmtUserId->bind_param("s", $usernameParam);
$stmtUserId->execute();
$resultUserId = $stmtUserId->get_result();

if ($resultUserId->num_rows === 0) {
    echo json_encode(['message' => 'User not found']);
    http_response_code(404);
    exit;
}

$userId = $resultUserId->fetch_assoc()['id'];

// Fetch playlists and their associated tracks for the user
$sql = "SELECT playlist_id, playlist_name, track_uris, track_name, track_artist 
        FROM playlists 
        WHERE user_id = ?";
$stmt = $conn->prepare($sql);
$stmt->bind_param("s", $userId);
$stmt->execute();
$result = $stmt->get_result();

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
        $albumImage = fetchAlbumImage($trackUri);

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

$stmt->close();
$conn->close();

// Function to fetch album image from Spotify API
function fetchAlbumImage($trackUri) {
    // Extract the track ID from the URI
    $trackId = substr($trackUri, strrpos($trackUri, ":") + 1);
    $accessToken = $_SESSION['access_token']; // Ensure access token is set

    // Spotify API URL to get track details
    $trackUrl = "https://api.spotify.com/v1/tracks/$trackId";

    $ch = curl_init();
    curl_setopt($ch, CURLOPT_URL, $trackUrl);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_HTTPHEADER, [
        'Authorization: Bearer ' . $accessToken,
    ]);

    $response = curl_exec($ch);
    curl_close($ch);

    if ($response === false) {
        return ''; // Return empty string if fetching fails
    }

    $trackDetails = json_decode($response, true);
    return $trackDetails['album']['images'][0]['url'] ?? ''; // Return the first image URL
}
