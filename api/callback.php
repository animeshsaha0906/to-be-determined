<?php
session_start();
header('Content-Type: application/json');

$client_id = 'f02797237332464387bf7d9c74b150c8';
$client_secret = '5a3ffd0d1e7b4330b4b4a81ed5ec3cf3';
$redirect_uri = 'https://se-dev.cse.buffalo.edu/CSE442/2024-Fall/asaha5/TBD/php/callback.php';
$code = isset($_GET['code']) ? $_GET['code'] : '';

if (isset($_SESSION['access_token'])) {
    echo json_encode(['access_token' => $_SESSION['access_token']]);
} elseif ($code) {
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
        header('Location: https://se-dev.cse.buffalo.edu/CSE442/2024-Fall/asaha5/TBD/#/callback'); // Redirect back to React frontend
        exit();
    } else {
        echo json_encode(['error' => 'Error obtaining access token']);
    }
} else {
    echo json_encode(['error' => 'No authorization code provided']);
}
