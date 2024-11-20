<?php
session_start();

$client_id = '6af8d08dc8214a1a9970327659dcb156';
$client_secret = 'ef0df14ce9b946ab95b10d89136bcce9';
$redirect_uri = 'https://se-dev.cse.buffalo.edu/CSE442/2024-Fall/nafismor/php/callback.php';

$code = isset($_GET['code']) ? $_GET['code'] : '';

// Check if access token exists in session
if (isset($_SESSION['access_token'])) {
    header('Location: https://se-dev.cse.buffalo.edu/CSE442/2024-Fall/nafismor/#/callback'); // Redirect to React app
    exit();
}

// If authorization code exists, exchange it for an access token
if ($code) {
    $url = 'https://accounts.spotify.com/api/token';
    $headers = [
        'Content-Type: application/x-www-form-urlencoded',
    ];

    $post_fields = http_build_query([
        'grant_type' => 'authorization_code',
        'code' => $code,
        'redirect_uri' => $redirect_uri,
        'client_id' => $client_id,
        'client_secret' => $client_secret,
    ]);

    $ch = curl_init();
    curl_setopt($ch, CURLOPT_URL, $url);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_POST, true);
    curl_setopt($ch, CURLOPT_HTTPHEADER, $headers);
    curl_setopt($ch, CURLOPT_POSTFIELDS, $post_fields);

    $response = curl_exec($ch);
    $token_data = json_decode($response, true);
    curl_close($ch);

    if (isset($token_data['access_token'])) {
        $_SESSION['access_token'] = $token_data['access_token'];

        
        // Redirect to React frontend after storing token
        header('Location: https://se-dev.cse.buffalo.edu/CSE442/2024-Fall/nafismor/#/callback');

        exit();
    } else {
        // Display error as JSON if access token is not obtained
        header('Content-Type: application/json');
        echo json_encode(['error' => 'Error obtaining access token']);
        exit();
    }
} else {
    // Display error if no authorization code is provided
    header('Content-Type: application/json');
    echo json_encode(['error' => 'No authorization code provided']);

    exit();

}
