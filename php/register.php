<?php
// Enable error reporting for debugging purposes
ini_set('display_errors', 1);
ini_set('display_startup_errors', 1);
error_reporting(E_ALL);

// Allow requests from the React app
header('Access-Control-Allow-Origin: *');
header("Access-Control-Allow-Methods: POST, GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");

// Handle OPTIONS request for CORS preflight
if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
    exit(0);
}

// Include the database connection
include 'db_connection.php';

// Check if the request method is POST
if ($_SERVER["REQUEST_METHOD"] == "POST") {
    $data = file_get_contents("php://input");
    parse_str($data, $form_data);

    if (!$form_data) {
        echo "Registration Failed: No data received.";
        exit();
    }

    // Sanitize and validate inputs
    $username = $conn->real_escape_string(trim(htmlspecialchars($form_data['name'])));
    $email = $conn->real_escape_string(trim(filter_var($form_data['email'], FILTER_SANITIZE_EMAIL)));
    $password = $conn->real_escape_string(trim($form_data['password']));
    $confirmPassword = $conn->real_escape_string(trim($form_data['confirmPassword']));

    // Username validation: lowercase letters, underscores, or periods
    if (!preg_match('/^[a-z0-9._]+$/', $username)) {
        echo "Invalid username. Only lowercase letters, underscores, and periods are allowed.";
        exit();
    }

    // Check if username already exists
    $checkUsernameQuery = "SELECT * FROM tbdusers WHERE username='$username'";
    $usernameResult = $conn->query($checkUsernameQuery);
    if ($usernameResult->num_rows > 0) {
        echo "Username already exists.";
        exit();
    }

    // Validate email
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        echo "Invalid email format.";
        exit();
    }

    // Check password length
    if (strlen($password) < 8) {
        echo "Password must be at least 8 characters long.";
        exit();
    }

    // Check if passwords match
    if ($password !== $confirmPassword) {
        echo "Passwords do not match.";
        exit();
    }

    // Hash the password and insert user
    $hashedPassword = password_hash($password, PASSWORD_DEFAULT);

    try {
        $sql = "INSERT INTO tbdusers (username, email, password) VALUES ('$username', '$email', '$hashedPassword')";
        $conn->query($sql);
        echo "Registration successful!";
    } catch (mysqli_sql_exception $e) {
        // Check for duplicate entry error
        if ($conn->errno === 1062) {
            echo "Email already in use.";
        } else {
            echo "An error occurred. Please try again.";
        }
    }
}

$conn->close();
?>
