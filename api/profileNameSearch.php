<?php
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Access-Control-Allow-Credentials: true');
header("Content-Type: application/json");

include 'db_connection.php';

// Check if 'username' and 'loggedInUsername' are sent in the POST request
if (isset($_POST['username']) && isset($_POST['loggedInUsername'])) {
    $username = $_POST['username'];
    $loggedInUsername = $_POST['loggedInUsername'];

    // Check if the username is the same as the logged-in user's username
    if ($username === $loggedInUsername) {
        echo json_encode(["success" => false, "message" => "You cannot add yourself as a friend."]);
        exit();
    }

    // Prepare and execute a SQL query to search for the username and profile picture
    $stmt = $conn->prepare("SELECT username, profile_photo FROM tbdusers WHERE username = ?");
    $stmt->bind_param("s", $username);
    $stmt->execute();
    $result = $stmt->get_result();

    // Check if a user was found
    if ($result->num_rows > 0) {
        $user = $result->fetch_assoc();

        // Encode the profile_photo data as base64 if it exists
        $user['profile_photo'] = $user['profile_photo'] ? base64_encode($user['profile_photo']) : null;

        echo json_encode([
            "success" => true,
            "username" => $user['username'],
            "profile_photo" => $user['profile_photo']
        ]);
    } else {
        echo json_encode(["success" => false, "message" => "User not found"]);
    }

    $stmt->close();
} else {
    echo json_encode(["success" => false, "message" => "Required parameters missing"]);
}

$conn->close();
?>
