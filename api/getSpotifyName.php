<?php
session_start();

error_reporting(E_ALL);
ini_set('display_errors', 1);


// Ensure the user is authenticated
if (!isset($_SESSION['spotify_access_token'])) {
    // Redirect to login page if access token is not present
    header('Location: http://localhost/Setings.jsx'); // Redirect to your login page
    exit;
}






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

// Function to get Spotify user's display name
function getSpotifyUserName($access_token) {
    $url = 'https://api.spotify.com/v1/me';
    $headers = [
        'Authorization: Bearer ' . $access_token,
        'Content-Type: application/json'
    ];


     
    
    $ch = curl_init();
    curl_setopt($ch, CURLOPT_URL, $url);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_HTTPHEADER, $headers);
    curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, true); // Ensure SSL verification

    $response = curl_exec($ch);
    if ($response === false) {
        echo json_encode(['error' => htmlspecialchars(curl_error($ch))]);
        curl_close($ch);
        exit;
    }

    $user_data = json_decode($response, true);

  


    curl_close($ch);













    if (isset($user_data['display_name'])) {
        return htmlspecialchars($user_data['display_name']);
    } else {
        return 'Unknown User';
    }
}



// Get the Spotify user's display name
$spotify_user_name = getSpotifyUserName($_SESSION['spotify_access_token']);

// Store the user's name in the session (optional, if needed elsewhere)
$_SESSION['spotify_user_name'] = $spotify_user_name;

// Redirect to the frontend settings page with the user's name as a query parameter
header('Location: http://localhost:3000/CSE442/2024-Fall/cse-442l/settings?spotifyName=' . urlencode($spotify_user_name));
exit;
?>

