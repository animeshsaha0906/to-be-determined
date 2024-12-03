<?php
session_start();

header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Access-Control-Allow-Credentials: true');
header("Content-Type: application/json");

include 'db_connection.php';

if (!isset($_SESSION['user_id'])) {
    echo json_encode(["success" => false, "message" => "User not logged in"]);
    exit();
}

$loggedInUserId = $_SESSION['user_id'];

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (!isset($_POST['friendUsername']) || empty(trim($_POST['friendUsername']))) {
        echo json_encode(["success" => false, "message" => "Invalid friend username"]);
        exit();
    }

    $friendUsername = trim($_POST['friendUsername']);

    // Get the friend user's ID
    $stmt = $conn->prepare("SELECT id FROM tbdusers WHERE username = ?");
    $stmt->bind_param("s", $friendUsername);
    $stmt->execute();
    $result = $stmt->get_result();

    if ($result->num_rows > 0) {
        $friendData = $result->fetch_assoc();
        $friendId = $friendData['id'];

        // Remove the friend from the logged-in user's following list
        $stmt = $conn->prepare("UPDATE tbdusers SET following = REPLACE(following, ?, '') WHERE id = ?");
        $stmt->bind_param("si", $friendUsername, $loggedInUserId);
        $stmt->execute();

        // Remove the logged-in user from the friend's followers list
        $stmt = $conn->prepare("UPDATE tbdusers SET followers = REPLACE(followers, ?, '') WHERE id = ?");
        $stmt->bind_param("si", $_SESSION['username'], $friendId);
        $stmt->execute();

        echo json_encode(["success" => true, "message" => "User unfollowed successfully"]);
    } else {
        echo json_encode(["success" => false, "message" => "Friend username not found"]);
    }

    $stmt->close();
} else {
    echo json_encode(["success" => false, "message" => "Invalid request method"]);
}

$conn->close();
?>
