<?php
// Start the session to access session variables
session_start();

// CORS headers
header("Access-Control-Allow-Origin: *");
header('Access-Control-Allow-Methods: GET, POST, OPTIONS'); // Add other methods if needed
header('Access-Control-Allow-Headers: Content-Type, Authorization'); // Allow headers you need
header('Access-Control-Allow-Credentials: true'); // Allow cookies, authorization headers with HTTPS
header('Content-Type: application/json');

// Include the database connection file
require_once 'db_connection.php';

// Check if the user is logged in
if (!isset($_SESSION['user_id'])) {
    echo json_encode(["success" => false, "message" => "User not logged in."]);
    exit();
}

// Get the current password from the POST request
$data = json_decode(file_get_contents("php://input"), true);
$current_password = $data['current_password'] ?? null;

// Validate input
if (!$current_password) {
    echo json_encode(["success" => false, "message" => "Password is required."]);
    exit();
}

// Get the user ID from the session
$user_id = $_SESSION['user_id'];

// Prepare and execute the query to fetch the hashed password
$sql = "SELECT password FROM tbdusers WHERE id = ?";
$stmt = $conn->prepare($sql);
$stmt->bind_param("i", $user_id); // 'i' for integer type
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows === 0) {
    echo json_encode(["success" => false, "message" => "User not found."]);
    exit();
}

// Fetch the hashed password from the database
$row = $result->fetch_assoc();
$hashed_password = $row['password'];

// Verify the entered password with the hashed password
if (password_verify($current_password, $hashed_password)) {
    echo json_encode(["success" => true, "message" => "Password verified."]);
} else {
    echo json_encode(["success" => false, "message" => "Incorrect password."]);
}

// Close the statement and connection
$stmt->close();
$conn->close();
?>
