<?php
session_start(); // Start the session

include 'db_connection.php'; // Establish database connection

// Enable error reporting
error_reporting(E_ALL);
ini_set('display_errors', 1);

// CORS headers
header("Access-Control-Allow-Origin: *");
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Access-Control-Allow-Credentials: true');
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
    exit(0); // Handle preflight request
}

// Check if the user is logged in
if (!isset($_SESSION['logged_in']) || $_SESSION['logged_in'] !== true) {
    echo json_encode(["success" => false, "message" => "You are not logged in."]);
    exit();
}

if ($_SERVER['REQUEST_METHOD'] == 'POST') {
    $data = json_decode(file_get_contents('php://input'), true);

    $username = isset($data['username']) ? trim($data['username']) : null;
    $email = isset($data['email']) ? trim($data['email']) : null;
    $password = isset($data['password']) ? trim($data['password']) : null;
    $confirmPassword = isset($data['confirm_password']) ? trim($data['confirm_password']) : null;

    if ($password && $password !== $confirmPassword) {
        echo json_encode(["success" => false, "message" => "Passwords do not match."]);
        exit();
    }

    if (!isset($_SESSION['user_id'])) {
        echo json_encode(["success" => false, "message" => "User ID not found in session."]);
        exit();
    }

    if ($email && !filter_var($email, FILTER_VALIDATE_EMAIL)) {
        echo json_encode(["success" => false, "message" => "Invalid email format."]);
        exit();
    }

    $userId = $_SESSION['user_id'];
    $updateFields = [];

    // Validate username if provided
    if (!empty($username)) {
        if (!preg_match('/^[a-z0-9._]+$/', $username)) {
            echo json_encode(["success" => false, "message" => "Invalid username format. Only lowercase letters, numbers, underscores, and periods are allowed."]);
            exit();
        }

        $stmt = $conn->prepare("SELECT id FROM tbdusers WHERE username = ? AND id != ?");
        $stmt->bind_param("si", $username, $userId);
        $stmt->execute();
        $result = $stmt->get_result();

        if ($result->num_rows > 0) {
            echo json_encode(["success" => false, "message" => "Username is already taken."]);
            exit();
        }

        $stmt->close();
        $updateFields['username'] = $username;
    }

    // Validate email uniqueness if provided
    if (!empty($email)) {
        $stmt = $conn->prepare("SELECT id FROM tbdusers WHERE email = ? AND id != ?");
        $stmt->bind_param("si", $email, $userId);
        $stmt->execute();
        $result = $stmt->get_result();

        if ($result->num_rows > 0) {
            echo json_encode(["success" => false, "message" => "Email is already taken."]);
            exit();
        }

        $stmt->close();
        $updateFields['email'] = $email;
    }

    if (!empty($password)) {
        $hashedPassword = password_hash($password, PASSWORD_DEFAULT);
        $updateFields['password'] = $hashedPassword;
    }

    if (empty($updateFields)) {
        echo json_encode(["success" => false, "message" => "No fields to update."]);
        exit();
    }

    $setFields = [];
    $params = [];
    $paramTypes = "";

    foreach ($updateFields as $field => $value) {
        $setFields[] = "$field = ?";
        $params[] = $value;
        $paramTypes .= is_int($value) ? 'i' : 's';
    }

    $setFieldsString = implode(", ", $setFields);
    $sql = "UPDATE tbdusers SET $setFieldsString WHERE id = ?";
    $params[] = $userId;
    $paramTypes .= 'i';

    $stmt = $conn->prepare($sql);
    $stmt->bind_param($paramTypes, ...$params);

    if ($stmt->execute()) {
        echo json_encode(["success" => true, "message" => "Settings updated successfully!"]);
    } else {
        echo json_encode(["success" => false, "message" => "Error updating settings: " . $stmt->error]);
    }

    $stmt->close();
}

$conn->close();
?>
