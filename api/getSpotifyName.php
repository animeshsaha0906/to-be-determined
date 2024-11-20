<?php
session_start();

header("Access-Control-Allow-Origin: *");
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Access-Control-Allow-Credentials: true');

include('db_connection.php');
include('token_utils.php'); // Include centralized token handling

// Check if a username parameter is provided
if (!isset($_GET['username'])) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Username is required']);
    exit;
}

$username = $_GET['username'];

try {
    // Get the user record associated with the provided username
    $stmt = $conn->prepare("SELECT id, spotify_access_token FROM tbdusers WHERE username = ?");
    $stmt->bind_param("s", $username);
    $stmt->execute();
    $result = $stmt->get_result();

    if ($result->num_rows === 0) {
        http_response_code(404);
        echo json_encode(['success' => false, 'message' => 'User not found']);
        exit;
    }

    $row = $result->fetch_assoc();
    $user_id = $row['id'];
    $spotify_access_token = $row['spotify_access_token'];
    $stmt->close();

    // If no Spotify access token is found, return "Not Connected"
    if (empty($spotify_access_token)) {
        echo json_encode(['spotifyName' => 'Not Connected']);
        exit;
    }

    $client_id = '6af8d08dc8214a1a9970327659dcb156';
    $client_secret = 'ef0df14ce9b946ab95b10d89136bcce9';

    // Get valid access token
    $access_token = getValidAccessToken($user_id, $client_id, $client_secret);
    if (!$access_token) {
        echo json_encode(['spotifyName' => 'Not Connected']);
        exit;
    }

    // Fetch user profile information from Spotify API
    $user_profile_url = "https://api.spotify.com/v1/me";

    $ch = curl_init();
    curl_setopt($ch, CURLOPT_URL, $user_profile_url);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_HTTPHEADER, [
        'Authorization: Bearer ' . $access_token,
    ]);

    $response = curl_exec($ch);
    curl_close($ch);

    // Check for errors in the response
    if ($response === false) {
        http_response_code(500);
        echo json_encode(['error' => 'Failed to fetch user profile']);
        exit();
    }

    // Decode the JSON response
    $user_profile = json_decode($response, true);

    // Extract the display name
    if (isset($user_profile['display_name'])) {
        echo json_encode(['spotifyName' => $user_profile['display_name']]);
    } else {
        echo json_encode(['spotifyName' => 'Not Connected']);
    }
} catch (Exception $e) {
    // Catch any exceptions (e.g., token issues or failed API request)
    http_response_code(500);
    echo json_encode(['error' => $e->getMessage()]);
}
?>
