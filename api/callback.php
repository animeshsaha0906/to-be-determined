<?php
session_start();
header('Content-Type: text/html');

error_reporting(E_ALL);
ini_set('display_errors', 1);

// Hardcoded client ID and secret
$client_id = '6af8d08dc8214a1a9970327659dcb156';
$client_secret = 'ef0df14ce9b946ab95b10d89136bcce9';
$redirect_uri = 'http://localhost/callback.php';
$code = isset($_GET['code']) ? $_GET['code'] : '';

// Check if code is provided
if ($code) {
    // Request access token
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
    curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, true); // Ensure SSL verification

    $response = curl_exec($ch);
    if ($response === false) {
        echo 'Curl error: ' . htmlspecialchars(curl_error($ch));
        curl_close($ch);
        exit;
    }

    $token_data = json_decode($response, true);
    curl_close($ch);

    // Check if access token was received
    if (isset($token_data['access_token'])) {
        $access_token = $token_data['access_token'];


        // Optionally set a session variable (arianna added )
        $_SESSION['spotify_access_token'] = $access_token;
        

        // Redirect to the settings page (arianna added)
        header('Location: http://localhost/getSpotifyName.php'); // Change to your actual settings page URL
        exit; // Make sure to exit after redirecting

        /*
        // Fetch user's top artists
        $url = "https://api.spotify.com/v1/me/top/artists?time_range=long_term&limit=5&offset=0";
        $ch = curl_init();
        curl_setopt($ch, CURLOPT_URL, $url);
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        curl_setopt($ch, CURLOPT_HTTPHEADER, [
            'Authorization: Bearer ' . $access_token,
            'Content-Type: application/json'
        ]);
       

        $response = curl_exec($ch);
        if ($response === false) {
            echo 'Curl error: ' . htmlspecialchars(curl_error($ch));
            curl_close($ch);
            exit;
        }

        $top_data = json_decode($response, true);
        curl_close($ch);

        // Check for errors in the response
        if (isset($top_data['error'])) {
            echo "<h1>Error fetching top artists</h1>";
            echo "<p>" . htmlspecialchars($top_data['error']) . ": " . htmlspecialchars($top_data['error_description']) . "</p>";
        } elseif (isset($top_data['items']) && is_array($top_data['items'])) {
            // Render the top artists
            echo "<!DOCTYPE html>
            <html>
            <head>
                <title>Your Top Artists</title>
                <style>
                    body { text-align: center; margin-top: 5%; }
                    h1 { font-size: 2em; }
                    ul { list-style-type: none; padding: 0; }
                    li { margin: 10px; }
                    img { width: 100px; height: auto; }
                </style>
            </head>
            <body>
                <h1>Your Top 5 Artists of All Time</h1>
                <ul>";

            foreach ($top_data['items'] as $item) {
                $item_name = htmlspecialchars($item['name']);
                $item_link = htmlspecialchars($item['external_urls']['spotify']);
                $item_image = !empty($item['images']) ? htmlspecialchars($item['images'][0]['url']) : 'default_image_url.jpg'; // Fallback image URL

                echo "<li>
                        <a href='$item_link' target='_blank'>
                            <img src='$item_image' alt='$item_name' />
                            $item_name
                        </a>
                      </li>";
            }

            echo "</ul>
            </body>
            </html>";
        } else {
            echo "<h1>No Top Artists Found</h1>";
            echo "<p>Could not fetch top artists for your account. Please make sure you have granted the required permissions.</p>";
        }
        */
    } else {
        echo "<h1>Error Obtaining Access Token</h1>";
        echo "<p>" . htmlspecialchars($token_data['error'] ?? 'Unknown error') . "</p>";
    }
} else {
    echo "<h1>Error</h1>";
    echo "<p>Authorization code not provided</p>";
}
?>
