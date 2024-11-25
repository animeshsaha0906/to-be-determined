<?php
session_start();
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Access-Control-Allow-Credentials: true');
header("Content-Type: application/json");

include 'db_connection.php';

if (!isset($_SESSION['user_id'])) {
    echo json_encode(["success" => false, "message" => "User not logged in"]);
    exit();
}

$loggedInUserId = $_SESSION['user_id'];

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $stmt = $conn->prepare("SELECT following FROM tbdusers WHERE id = ?");
    $stmt->bind_param("i", $loggedInUserId);
    $stmt->execute();
    $result = $stmt->get_result();
    $userData = $result->fetch_assoc();

    if ($userData && $userData['following']) {
        $followedUsernames = array_filter(explode(',', $userData['following']));

        $users = [];
        foreach ($followedUsernames as $username) {
            $stmt = $conn->prepare("SELECT username, profile_photo FROM tbdusers WHERE username = ?");
            $stmt->bind_param("s", $username);
            $stmt->execute();
            $result = $stmt->get_result();
            if ($row = $result->fetch_assoc()) {
                $users[] = [
                    "username" => $row['username'],
                    "profile_photo" => $row['profile_photo'] ? base64_encode($row['profile_photo']) : null,
                ];
            }
        }

        echo json_encode(["success" => true, "followedUsers" => $users]);
    } else {
        echo json_encode(["success" => false, "message" => "No followed users found"]);
    }
} else {
    echo json_encode(["success" => false, "message" => "Invalid request method"]);
}
$conn->close();
?>
