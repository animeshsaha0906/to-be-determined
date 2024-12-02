<?php
session_start();

header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Access-Control-Allow-Credentials: true');

include('db_connection.php');
include('token_utils.php'); // Include the centralized token utility

// Ensure the user is authenticated
if (!isset($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode(['error' => 'Unauthorized']);
    exit();
}

$user_id = $_SESSION['user_id'];

$client_id = '6af8d08dc8214a1a9970327659dcb156';
$client_secret = 'ef0df14ce9b946ab95b10d89136bcce9';


$mood = $_GET['mood']; // Get mood from query parameters

try {
    // Get a valid access token
    $access_token = getValidAccessToken($user_id, $client_id, $client_secret);


    // Search for tracks based on the mood (searching for tracks containing the mood keyword)
    $endpoint = "https://api.spotify.com/v1/search?q=genre:{$mood}&type=track&limit=20";

    $ch = curl_init($endpoint);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_HTTPHEADER, [
        "Authorization: Bearer $access_token"
    ]);

    $response = curl_exec($ch);
    curl_close($ch);

    if ($response === false) {
        http_response_code(500);

        echo json_encode(['error' => 'Failed to fetch mood playlist']);

        exit();
    }

    // Debug: Log the response to ensure tracks have URIs

    error_log('Spotify Search Response: ' . $response);

    // Parse the response to extract the tracks
    $data = json_decode($response, true);
    $tracks = $data['tracks']['items'] ?? [];

    // Return the response to the frontend
    echo json_encode(['tracks' => $tracks]);

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => $e->getMessage()]);
    exit();
}

?>

