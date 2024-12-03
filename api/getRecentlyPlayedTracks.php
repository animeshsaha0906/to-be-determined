<?php
session_start();
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Access-Control-Allow-Credentials: true');

include('db_connection.php');
include('token_utils.php');

if (!isset($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode(['error' => 'Unauthorized']);
    exit();
}

$user_id = $_SESSION['user_id'];

$client_id = '6af8d08dc8214a1a9970327659dcb156';
$client_secret = 'ef0df14ce9b946ab95b10d89136bcce9';


try {
    // Get a valid access token using the utility function
    $access_token = getValidAccessToken($user_id, $client_id, $client_secret);

    // Fetch recently played tracks from Spotify API
    $recently_played_url = "https://api.spotify.com/v1/me/player/recently-played?limit=10";
    $ch = curl_init();
    curl_setopt($ch, CURLOPT_URL, $recently_played_url);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_HTTPHEADER, [
        'Authorization: Bearer ' . $access_token,
    ]);

    $response = curl_exec($ch);
    curl_close($ch);

    if ($response === false) {
        http_response_code(500);
        echo json_encode(['error' => 'Failed to fetch recently played tracks']);
        exit();
    }

    // Return the recently played tracks to the frontend
    echo $response;
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => $e->getMessage()]);
    exit();
}

?>

