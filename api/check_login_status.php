<?php
session_start();
include('db_connection.php');

// Check if user_id exists in the session
if (!isset($_SESSION['user_id'])) {
    echo json_encode(['logged_in' => false]);
    exit();
}

$user_id = $_SESSION['user_id'];

// Prepare and execute the query
$stmt = $conn->prepare("SELECT spotify_access_token FROM tbdusers WHERE id = ?");
if (!$stmt) {
    error_log("Database error: " . $conn->error); // Log the error for debugging
    echo json_encode(['logged_in' => false]);
    exit();
}

$stmt->bind_param("i", $user_id);
$stmt->execute();
$stmt->bind_result($spotify_access_token);
$stmt->fetch();
$stmt->close();

// Check if the user has a Spotify access token
if (empty($spotify_access_token)) {
    echo json_encode(['logged_in' => false]);
} else {
    echo json_encode(['logged_in' => true]);
}

$conn->close();
?>
