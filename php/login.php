<?php
header('Content-Type: application/json'); // Set response content type as JSON
header('Access-Control-Allow-Origin: *'); // Allow requests from any origin (CORS)
header('Access-Control-Allow-Methods: POST'); // Allow POST requests
header('Access-Control-Allow-Headers: Content-Type'); // Allow specific headers

error_reporting(E_ALL); // Display all errors (for debugging)
ini_set('display_errors', 1); // Enable display of errors

include 'db_connection.php'; // Include database connection file

session_start(); // Start the session

// Read the JSON data from the POST request
$data = json_decode(file_get_contents('php://input'), true);

if ($_SERVER['REQUEST_METHOD'] == 'POST') {
    $email = $data['username']; // Extract the email from the JSON data
    $password = $data['password']; // Extract the password from the JSON data
    $rememberMe = isset($data['rememberMe']) ? $data['rememberMe'] : false; // Check if the Remember Me option is set

    // Output POST data for debugging purposes
    var_dump($email, $password, $rememberMe);

    // Validate the user by checking the database
    $stmt = $conn->prepare("SELECT * FROM users WHERE email = ? AND password = ?");
    if (!$stmt) {
        echo json_encode(["success" => false, "message" => "Error preparing statement: " . $conn->error]);
        exit();
    }

    $stmt->bind_param("ss", $email, $password); // Bind the email and password parameters to the query
    $stmt->execute();
    $result = $stmt->get_result();

    if ($result->num_rows > 0) {
        // If login is successful, store user information in the session
        $_SESSION['username'] = $email;
        $_SESSION['logged_in'] = true;

        // If Remember Me is checked, set a cookie
        if ($rememberMe) {
            // Set cookie expiration time (e.g., 7 days)
            $cookieExpiration = time() + (7 * 24 * 60 * 60); // 7 days
            setcookie("username", $email, $cookieExpiration, "/");
            setcookie("logged_in", true, $cookieExpiration, "/");

            // Set session expiration time (7 days)
            $_SESSION['expire'] = $cookieExpiration;
        } else {
            // If Remember Me is not checked, set a shorter session expiration time (30 minutes)
            $_SESSION['expire'] = time() + (30 * 60); // Set session expiration to 30 minutes
        }

        echo json_encode(["success" => true, "message" => "Login successful!"]);
    } else {
        echo json_encode(["success" => false, "message" => "Invalid email or password."]);
    }

    $stmt->close(); // Close the statement
}
$conn->close(); // Close the database connection
?>
