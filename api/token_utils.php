<?php
include('db_connection.php');

function getValidAccessToken($user_id, $client_id, $client_secret) {
    global $conn; // Use the database connection from db_connection.php

    // Get the current token and expiry info from the database
    $stmt = $conn->prepare("SELECT spotify_access_token, reset_token, reset_token_expiry FROM tbdusers WHERE id = ?");
    $stmt->bind_param("i", $user_id);
    $stmt->execute();
    $result = $stmt->get_result();
    $user_data = $result->fetch_assoc();

    $access_token = $user_data['spotify_access_token'];
    $refresh_token = $user_data['reset_token'];
    $expiry_time = strtotime($user_data['reset_token_expiry']);
    $stmt->close();

    // Check if the token is expired
    if (time() >= $expiry_time) {
        // Token expired, refresh it
        $url = 'https://accounts.spotify.com/api/token';
        $headers = ['Content-Type: application/x-www-form-urlencoded'];
        $post_fields = http_build_query([
            'grant_type' => 'refresh_token',
            'refresh_token' => $refresh_token,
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
        $response_data = json_decode($response, true);
        curl_close($ch);

        if (isset($response_data['access_token'])) {
            // Update the database with the new access token and expiry
            $new_access_token = $response_data['access_token'];
            $expires_in = $response_data['expires_in'];
            $new_expiry = date('Y-m-d H:i:s', time() + $expires_in);

            $stmt = $conn->prepare("UPDATE tbdusers SET spotify_access_token = ?, reset_token_expiry = ? WHERE id = ?");
            $stmt->bind_param("ssi", $new_access_token, $new_expiry, $user_id);
            $stmt->execute();
            $stmt->close();

            $access_token = $new_access_token; // Use the new token
        } else {
            // Handle refresh token failure
            throw new Exception("Failed to refresh Spotify access token.");
        }
    }

    return $access_token;
}
?>
