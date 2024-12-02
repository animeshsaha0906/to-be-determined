<?php
session_start();

header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Access-Control-Allow-Credentials: true');
header("Content-Type: application/json");

include 'db_connection.php';

// Ensure the user is logged in
if (!isset($_SESSION['user_id'])) {
    echo json_encode(["success" => false, "message" => "User not logged in"]);
    exit();
}

$loggedInUserId = $_SESSION['user_id'];

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    // Validate input
    if (!isset($_POST['friendUsername']) || empty(trim($_POST['friendUsername']))) {
        echo json_encode(["success" => false, "message" => "Invalid friend username"]);
        exit();
    }

    $friendUsername = trim($_POST['friendUsername']);

    // Check if the friend username exists in the logged-in user's "following" list
    $stmt = $conn->prepare("SELECT following FROM tbdusers WHERE id = ?");
    $stmt->bind_param("i", $loggedInUserId);
    $stmt->execute();
    $result = $stmt->get_result();

    if ($result->num_rows > 0) {
        $user = $result->fetch_assoc();
        $followingList = $user['following'] ? explode(',', $user['following']) : [];

        if (in_array($friendUsername, $followingList)) {
            echo json_encode(["success" => true, "following" => true]);
        } else {
            echo json_encode(["success" => true, "following" => false]);
        }
    } else {
        echo json_encode(["success" => false, "message" => "User not found"]);
    }

    $stmt->close();
} else {
    echo json_encode(["success" => false, "message" => "Invalid request method"]);
}

$conn->close();
?>
