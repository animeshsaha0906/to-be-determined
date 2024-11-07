<?php

$servername = "localhost"; 
$username = "asaha5";     
$password = "50537657";  
$dbname = "asaha5_db";     

$conn = new mysqli($servername, $username, $password, $dbname);

if ($conn->connect_error) {
    die(json_encode(["success" => false, "message" => "Connection failed: " . $conn->connect_error]));
}
?>
