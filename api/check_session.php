<?php
session_start(); // Start the session

// Check if the user is logged in using cookies or session
if (isset($_COOKIE['logged_in']) && $_COOKIE['logged_in'] == true) {
    // If logged in using cookies, restore session variables
    $_SESSION['username'] = $_COOKIE['username'];
    $_SESSION['logged_in'] = true;
    echo json_encode(["success" => true, "message" => "Logged in automatically from cookie."]);
} elseif (isset($_SESSION['logged_in']) && $_SESSION['logged_in'] == true) {
    // If logged in using session, return success message
    echo json_encode(["success" => true, "message" => "Logged in from session."]);
} else {
    // If not logged in, return failure message
    echo json_encode(["success" => false, "message" => "Not logged in."]);
}
?>
