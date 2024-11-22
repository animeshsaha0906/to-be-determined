<?php
session_start();

header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Access-Control-Allow-Credentials: true');

include('db_connection.php');
include('token_utils.php'); // Include centralized token handling

// Ensure the user is authenticated
if (!isset($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode(['error' => 'Unauthorized']);
    exit();
}

$user_id = $_SESSION['user_id'];
$client_id = '6af8d08dc8214a1a9970327659dcb156';
$client_secret = 'ef0df14ce9b946ab95b10d89136bcce9';

// Get the genre from the query parameter
if (!isset($_GET['genre'])) {
    echo json_encode(['error' => 'Genre not provided']);
    exit();
}

$genre = $_GET['genre']; // Grab genre from query string

try {
    // Get a valid access token
    $access_token = getValidAccessToken($user_id, $client_id, $client_secret);

    // Spotify API endpoint for getting recommendations based on the provided genre
    $recommendations_url = "https://api.spotify.com/v1/recommendations?seed_genres=" . urlencode($genre) . "&limit=20";

    $ch = curl_init();
    curl_setopt($ch, CURLOPT_URL, $recommendations_url);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_HTTPHEADER, [
        'Authorization: Bearer ' . $access_token,
    ]);

    $response = curl_exec($ch);
    curl_close($ch);

    // Check if the cURL request was successful
    if ($response === false) {
        http_response_code(500);
        echo json_encode(['error' => 'Failed to fetch recommendations']);
        exit();
    }

    // Decode the JSON response
    $recommendations_data = json_decode($response, true);

    // Process the response
    if (isset($recommendations_data['tracks'])) {
        $songs = [];
        foreach ($recommendations_data['tracks'] as $track) {
            $songs[] = [
                'uri' => $track['uri'],  // Fetching the track URI
                'song_name' => $track['name'],
                'artist_name' => $track['artists'][0]['name'],
                'album_images' => $track['album']['images'],
                'external_urls' => $track['external_urls']
            ];
        }
        echo json_encode(['songs' => $songs]);
    } else {
        echo json_encode(['error' => 'No recommendations found']);
    }
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => $e->getMessage()]);
    exit();
}
?>
