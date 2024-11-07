<?php
$servername = "localhost";
$username = "asaha5";  
$password = "50537657";        
$dbname = "asaha5_db";

// Create connection
$conn = new mysqli($servername, $username, $password, $dbname);

// Check connection
if ($conn->connect_error) {
    die("Connection failed: " . $conn->connect_error);
} else {
    echo "\n";
}
?>
