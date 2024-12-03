<?php
session_start();
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Access-Control-Allow-Credentials: true');

// Handle preflight OPTIONS request
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    // Set response headers for the OPTIONS request (CORS preflight)
    header('Access-Control-Allow-Origin: *');
    header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type, Authorization');
    header('Access-Control-Allow-Credentials: true');
    http_response_code(200); // OK status
    exit;
}

include('db_connection.php');
include('token_utils.php');

// Ensure the user is authenticated
if (!isset($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Unauthorized']);
    exit;
}

$user_id = $_SESSION['user_id'];
$client_id = '6af8d08dc8214a1a9970327659dcb156';
$client_secret = 'ef0df14ce9b946ab95b10d89136bcce9';

// Function to make Spotify API requests
function makeSpotifyApiRequest($url, $accessToken, $method = 'GET', $data = null) {
    $ch = curl_init($url);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_HTTPHEADER, [
        "Authorization: Bearer $accessToken",
        'Content-Type: application/json'
    ]);

    if ($method === 'POST' && $data) {
        curl_setopt($ch, CURLOPT_POST, true);
        curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($data));
    }

    $response = curl_exec($ch);

    // Check for cURL errors
    if ($response === false) {
        return ['error' => curl_error($ch)];
    }

    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);

    // Log the HTTP code for debugging
    file_put_contents('debug.log', "HTTP Code: $httpCode\n", FILE_APPEND);

    // Check for non-2xx HTTP responses
    if ($httpCode < 200 || $httpCode >= 300) {
        return ['error' => "HTTP Code $httpCode", 'response' => $response];
    }

    return json_decode($response, true);
}

// Handle POST request for generating recommendations
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    try {
        // Get a valid access token
        $accessToken = getValidAccessToken($user_id, $client_id, $client_secret);

        // Fetch Recently Played Tracks
        $recentlyPlayedUrl = "https://api.spotify.com/v1/me/player/recently-played?limit=20";
        $recentlyPlayedResponse = makeSpotifyApiRequest($recentlyPlayedUrl, $accessToken, 'GET');

        // Log the response for debugging
        file_put_contents('debug.log', "Recently Played Response: " . json_encode($recentlyPlayedResponse) . "\n", FILE_APPEND);

        // Check for errors in Recently Played Tracks response
        if (isset($recentlyPlayedResponse['error']) || empty($recentlyPlayedResponse['items'])) {
            echo json_encode([
                'success' => false,
                'message' => 'Failed to get recently played tracks',
                'error' => $recentlyPlayedResponse['error'] ?? 'No tracks found'
            ]);
            exit;
        }

        // Create recommendations from Recently Played Tracks
        $recommendedTrackUris = [];
        foreach ($recentlyPlayedResponse['items'] as $item) {
            $track = $item['track'];
            $recommendedTrackUris[] = [
                'uri' => $track['uri'],
                'song_name' => $track['name'],
                'artist_name' => $track['artists'][0]['name'], // First artist
                'album_image' => $track['album']['images'][0]['url'], // Album image
                'external_url' => $track['external_urls']['spotify'] // Spotify URL
            ];
        }

        if (empty($recommendedTrackUris)) {
            echo json_encode(['success' => false, 'message' => 'No recommended tracks found']);
            exit;
        }

        // Return recommended track URIs
        echo json_encode(['success' => true, 'recommendedTrackUris' => $recommendedTrackUris]);
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['success' => false, 'message' => $e->getMessage()]);
        exit;
    }
}
?>
