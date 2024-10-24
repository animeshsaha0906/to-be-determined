<?php
session_start();
//$_SESSION['callbacl=k']=10;
//error_log("Callback.php " . print_r($_SESSION, true));

$client_id = '6a987feaac4f4e08a407cdcb8e1fef75';
$client_secret = 'a4c0cb10e14b4a16bc84c7e28c26256d';
$redirect_uri = 'https://se-dev.cse.buffalo.edu/CSE442/2024-Fall/skim243/php/callback.php';
$code = isset($_GET['code']) ? $_GET['code'] : '';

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
        $accessToken = $token_data['access_token'];
        header('Location: https://se-dev.cse.buffalo.edu/CSE442/2024-Fall/skim243/tbd/#/callback'); // Redirect back to React frontend
        exit();
    } else {
        echo 'Error obtaining access token';
    }
} else {
    echo 'No authorization code provided';
}
