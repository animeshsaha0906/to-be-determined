<?php
session_start();
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Credentials: true"); 


error_reporting(E_ALL);
ini_set('display_errors', 1);

include 'db_connection.php';

// Check if the `username` parameter is provided in the GET request
if (!isset($_GET['username'])) {
    http_response_code(400);
    die("Username parameter is missing.");
}

$username = $_GET['username'];


// Query the database to get the profile photo for the given username
$stmt = $conn->prepare("SELECT profile_photo FROM tbdusers WHERE username = ?");
$stmt->bind_param("s", $username);

if ($stmt->execute()) {
    $result = $stmt->get_result();
    if ($row = $result->fetch_assoc()) {
        if (!empty($row['profile_photo'])) {
            header("Content-Type: image/jpeg"); 
            echo $row['profile_photo'];
        } else {
            http_response_code(404);
            echo "Image does not exist.";
        }
    } else {
        http_response_code(404);
        echo "User data does not exist";
    }
} else {
    http_response_code(500);
    echo "An error occurred while executing the query.";
}

$stmt->close();
$conn->close();
?>
