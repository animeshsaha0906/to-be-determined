<?php
session_start();
error_reporting(E_ALL);
ini_set('display_errors', 1);

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Credentials: true");

include 'db_connection.php';

if (!isset($_SESSION['user_id'])) {
    http_response_code(400);
    die(json_encode(["success" => false, "message" => "User ID is not set in the session."]));
}

$userId = $_SESSION['user_id'];

if (!isset($_FILES['profile_photo']) || $_FILES['profile_photo']['error'] !== UPLOAD_ERR_OK) {
    http_response_code(400);
    die(json_encode(["success" => false, "message" => "No file uploaded or file upload error."]));
}

// Validate image file
$allowedTypes = ['image/jpeg', 'image/png'];
$fileType = mime_content_type($_FILES['profile_photo']['tmp_name']);
if (!in_array($fileType, $allowedTypes)) {
    http_response_code(400);
    die(json_encode(["success" => false, "message" => "Invalid file type. Only JPEG and PNG allowed."]));
}

// Get image data
$imageData = file_get_contents($_FILES['profile_photo']['tmp_name']);

// Prepare SQL statement to update profile photo in the database
$stmt = $conn->prepare("UPDATE tbdusers SET profile_photo = ? WHERE id = ?");
if (!$stmt) {
    http_response_code(500);
    die(json_encode(["success" => false, "message" => "Failed to prepare statement: " . $conn->error]));
}

// Bind parameters and send binary data
$null = NULL;
$stmt->bind_param("bi", $null, $userId);
$stmt->send_long_data(0, $imageData);

if ($stmt->execute()) {
    echo json_encode(["success" => true, "message" => "Photo uploaded successfully."]);
} else {
    http_response_code(500);
    echo json_encode(["success" => false, "message" => "Failed to execute statement: " . $stmt->error]);
}

$stmt->close();
$conn->close();
?>
