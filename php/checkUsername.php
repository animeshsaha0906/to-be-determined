<?php
session_start();

// CORS headers
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Access-Control-Allow-Credentials: true');

include 'db_connection.php';

// Check if the `username` parameter is provided
if (!isset($_GET['username'])) {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "Username parameter is missing."]);
    exit();
}

$username = $_GET['username'];

// Check if the user exists in the database
$stmt = $conn->prepare("SELECT id FROM tbdusers WHERE username = ?");
$stmt->bind_param("s", $username);

if ($stmt->execute()) {
    $result = $stmt->get_result();
    if ($result->num_rows > 0) {
        echo json_encode(["success" => true]);
    } else {
        http_response_code(404);
        echo json_encode(["success" => false, "message" => "User not found."]);
    }
} else {
    http_response_code(500);
    echo json_encode(["success" => false, "message" => "Database query error."]);
}

$stmt->close();
$conn->close();
?>
