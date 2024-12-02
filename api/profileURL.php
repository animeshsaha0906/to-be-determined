<?php
session_start();

header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Access-Control-Allow-Credentials: true');
header("Content-Type: application/json");

include 'db_connection.php';

if (isset($_GET['username'])) {
    $username = $_GET['username'];

    // Ensure the user is logged in and get the logged-in user's ID from the session
    if (!isset($_SESSION['user_id'])) {
        echo json_encode(["error" => "User not logged in"]);
        exit();
    }

    $loggedInUserId = $_SESSION['user_id'];

    // Check if the username belongs to the logged-in user to prevent searching for own profile
    $stmtCheckOwnProfile = $conn->prepare("SELECT id FROM tbdusers WHERE username = ?");
    $stmtCheckOwnProfile->bind_param("s", $username);
    $stmtCheckOwnProfile->execute();
    $resultCheckOwnProfile = $stmtCheckOwnProfile->get_result();
    
    if ($resultCheckOwnProfile->num_rows > 0) {
        $ownUser = $resultCheckOwnProfile->fetch_assoc();
        if ($ownUser['id'] == $loggedInUserId) {
            echo json_encode(["error" => "Cannot search for your own profile"]);
            exit();
        }
    }

    // Prepare and execute the query to get the user's information by username
    $stmt = $conn->prepare("SELECT username, profile_photo FROM tbdusers WHERE username = ?");
    if ($stmt) {
        $stmt->bind_param("s", $username);
        $stmt->execute();
        $result = $stmt->get_result();

        if ($result->num_rows > 0) {
            $user = $result->fetch_assoc();
            
            $user['profile_photo'] = $user['profile_photo'] ? base64_encode($user['profile_photo']) : null;
            
            echo json_encode($user);  // Return the user's data as JSON, including profile_photo
        } else {
            echo json_encode(["error" => "User not found"]);
        }

        $stmt->close();
    } else {
        echo json_encode(["error" => "Failed to prepare statement"]);
    }
} else {
    echo json_encode(["error" => "No username provided"]);
}

$conn->close();
?>
