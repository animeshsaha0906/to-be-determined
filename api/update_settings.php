<?php

session_start(); //starts the php code 
include 'db_connection.php'; // Establish connection to the database ($conn)


// Check if the user is logged in
if (!isset($_SESSION['logged_in']) || $_SESSION['logged_in'] !== true) { //if the session is not set or if the user is NOT logged in
    echo json_encode(["success" => false, "message" => "You are not logged in."]); //throw an error
    exit(); //end 
}





?>
