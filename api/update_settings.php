<?php

session_start(); //starts the php code 
include 'db_connection.php'; // Establish connection to the database ($conn)


// Check if the user is logged in
if (!isset($_SESSION['logged_in']) || $_SESSION['logged_in'] !== true) { //if the session is not set or if the user is NOT logged in
    echo json_encode(["success" => false, "message" => "You are not logged in."]); //throw an error
    exit(); //end 
}









// Check if the request method is POST (aka waiting for a post reuqet)
if ($_SERVER['REQUEST_METHOD'] == 'POST') {

     // Retrieve the user's input from the POST request
     $username = isset($_POST['username']) ? $conn->real_escape_string(trim($_POST['username'])) : null;
     $email = isset($_POST['email']) ? $conn->real_escape_string(trim($_POST['email'])) : null;
     $password = isset($_POST['password']) ? $conn->real_escape_string(trim($_POST['password'])) : null;
     $confirmPassword = isset($_POST['confirm_password']) ? $conn->real_escape_string(trim($_POST['confirm_password'])) : null;
 

     //VALIDATE INPUTS:



    
     // Password matches confirm password 
    if ($password && $password !== $confirmPassword) { //if password exists AND doesnt match confirm password 
        echo json_encode(["success" => false, "message" => "Passwords do not match."]); //throw an error
        exit(); //exit 
    }


   // Prepare to update user information in the database
   $userId = $_SESSION['user_id']; // Assume you saved user ID in session during login (AND put user_id in database during registration)
   $updateFields = []; // Array to hold the fields we want to update



   // Check if the username is provided
   if (!empty($username)) {//if username is given
    $updateFields[] = "name='$username'";//             name='$username' (updated into list)
    }

    // Check if the email is provided
    if (!empty($email)) {//if email is given 
        $updateFields[] = "email='$email'";//      email='$email' (updated into list)
    }

    // Check if the password is provided
    if (!empty($password)) {//if password is given 
        $hashedPassword = password_hash($password, PASSWORD_DEFAULT); // Hash the password
        $updateFields[] = "password='$hashedPassword'";//   password='$hashedPassword' (updated into list)
    }

    // If no fields to update, return a message
    if (empty($updateFields)) {//checks if updateFields is empty (nothing to update)
        echo json_encode(["success" => false, "message" => "No fields to update."]);//Throws an error 
        exit();//exists 
    }


    // Turn updateFields list into a string for the SQL query (below) 
    $setFields = implode(", ", $updateFields);

    // Update query
    $sql = "UPDATE users SET $setFields WHERE id='$userId'";





    //send request to update settings 
    if ($conn->query($sql) === TRUE) {//check if request updated successfully 
        echo json_encode(["success" => true, "message" => "Settings updated successfully!"]);//if yes, good message 
    } else {
        echo json_encode(["success" => false, "message" => "Error updating settings: " . $conn->error]);//if no, error message 
    }

}


// Close the connection to the database ($conn)
$conn->close();

?>
