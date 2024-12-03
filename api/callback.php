<?php
session_start();



include ('db_connection.php');

$client_id = '6af8d08dc8214a1a9970327659dcb156';
$client_secret = 'ef0df14ce9b946ab95b10d89136bcce9';
$redirect_uri = 'https://se-dev.cse.buffalo.edu/CSE442/2024-Fall/nafismor/php/callback.php';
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
        // Extract necessary data from the response
        $access_token = $token_data['access_token'];
        $refresh_token = isset($token_data['refresh_token']) ? $token_data['refresh_token'] : null; // May not always be present
        $expires_in = isset($token_data['expires_in']) ? $token_data['expires_in'] : 3600; // Default to 1 hour
        $token_expiry = date('Y-m-d H:i:s', time() + $expires_in); // Calculate expiry time

        // Replace with actual session variable storing user ID
        $user_id = $_SESSION['user_id']; 

        // Prepare SQL query to update the tokens and expiry in the database
        $stmt = $conn->prepare("
            UPDATE tbdusers 
            SET 
                spotify_access_token = ?, 
                reset_token = ?, 
                reset_token_expiry = ?
            WHERE id = ?
        ");
        $stmt->bind_param("sssi", $access_token, $refresh_token, $token_expiry, $user_id);

        // Execute the query and check for success
        if ($stmt->execute()) {

            header('Location: https://se-dev.cse.buffalo.edu/CSE442/2024-Fall/nafismor/#/callback'); // Redirect back to React frontend

            exit();
        } else {
            echo 'Error saving tokens to the database: ' . $conn->error;
        }

        $stmt->close();
    } else {
        echo 'Error obtaining access token';
    }
} else {
    echo 'No authorization code provided';
}

$conn->close(); // Close the database connection
?>

