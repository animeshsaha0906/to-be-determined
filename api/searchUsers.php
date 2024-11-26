<?php
session_start();
include 'db_connection.php'; // Establish connection to the database ($conn)

// CORS headers
header('Access-Control-Allow-Origin: https://se-dev.cse.buffalo.edu/CSE442/2024-Fall/asaha5/');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS'); // Add other methods if needed
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Access-Control-Allow-Credentials: true');
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
    exit(0);
}

if (!isset($_SESSION['logged_in']) || $_SESSION['logged_in'] !== true) {
    echo json_encode(["success" => false, "message" => "User not logged in."]);
    exit();
}

// Check if the search query parameter is set
if (isset($_GET['query'])) {
    $query = $_GET['query'];
    
    // Search for users with usernames matching the search query
    $stmt = $conn->prepare("SELECT id, username FROM tbdusers WHERE username LIKE CONCAT('%', ?, '%')");
    $stmt->bind_param("s", $query);
    $stmt->execute();
    $result = $stmt->get_result();

    $users = [];
    while ($row = $result->fetch_assoc()) {
        $users[] = $row;
    }

    // Corrected this line to use $users instead of $user
    echo json_encode(["success" => true, "users" => $users]);
} else {
    echo json_encode(["success" => false, "message" => "No search query provided."]);
}

$stmt->close();
$conn->close();
?>
