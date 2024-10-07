<?php

session_start(); //starts the php code 
include 'db_connection.php'; // Establish connection to the database ($conn)


// Check if the user is logged in
if (!isset($_SESSION['logged_in']) || $_SESSION['logged_in'] !== true) { //if the session is not set or if the user is NOT logged in
    echo json_encode(["success" => false, "message" => "You are not logged in."]); //throw an error
    exit(); //end 
}
//EVERYTHING ABOVE SEEMS TO BE OKAY???








// Check if the request method is POST (aka waiting for a post reuqet)
if ($_SERVER['REQUEST_METHOD'] == 'POST') {
   
     // Retrieve the user's input from the POST request
     $username = isset($_POST['username']) ? $conn->real_escape_string(trim($_POST['username'])) : null;
     $email = isset($_POST['email']) ? $conn->real_escape_string(trim($_POST['email'])) : null;
     $password = isset($_POST['password']) ? $conn->real_escape_string(trim($_POST['password'])) : null;
     $confirmPassword = isset($_POST['confirm_password']) ? $conn->real_escape_string(trim($_POST['confirm_password'])) : null;
 

  

   

 
}








//EVERYTHING BELOW IS CORRECT (it seems for now) 
// Close the connection
$conn->close();

?>
