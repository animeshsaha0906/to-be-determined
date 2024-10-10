<?php




session_start(); //starts the php code 

/*
// Debug: Print the session user ID
if (isset($_SESSION['user_id'])) {
    echo "User ID: " . $_SESSION['user_id'];
} else {
    echo "User ID is not set.";
}
    */


include 'db_connection.php'; // Establish connection to the database ($conn)


// Enable error reporting
error_reporting(E_ALL);
ini_set('display_errors', 1);

// CORS headers
header("Access-Control-Allow-Origin: http://localhost:3000"); // Adjust the origin to your React app's address
header("Access-Control-Allow-Methods: POST");
header("Access-Control-Allow-Headers: Content-Type");
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
    // Handle preflight request
    header("Access-Control-Allow-Origin: http://localhost:3000");
    header("Access-Control-Allow-Methods: POST");
    header("Access-Control-Allow-Headers: Content-Type");
    header("Access-Control-Allow-Credentials: true");
    exit(0);
}

/*
// Check if the user is logged in (MAKING THIS FOR TESTING)
if (!isset($_SESSION['logged_in']) || $_SESSION['logged_in'] !== true) { //if the session is not set or if the user is NOT logged in
    echo json_encode(["success" => false, "message" => "You are not logged in."]); //throw an error
    exit(); //end 
}

*/







// Check if the request method is POST (aka waiting for a post reuqet)
if ($_SERVER['REQUEST_METHOD'] == 'POST') {

     // Get the JSON raw body
    $data = json_decode(file_get_contents('php://input'), true);

    // Retrieve the user's input from the decoded JSON
    $username = isset($data['username']) ? $conn->real_escape_string(trim($data['username'])) : null;
    $email = isset($data['email']) ? $conn->real_escape_string(trim($data['email'])) : null;
    $password = isset($data['password']) ? $conn->real_escape_string(trim($data['password'])) : null;
    $confirmPassword = isset($data['confirm_password']) ? $conn->real_escape_string(trim($data['confirm_password'])) : null;


     //VALIDATE INPUTS:



    
     // Password matches confirm password 
    if ($password && $password !== $confirmPassword) { //if password exists AND doesnt match confirm password 
        echo json_encode(["success" => false, "message" => "Passwords do not match."]); //throw an error
        exit(); //exit 
    }


   // Prepare to update user information in the database
   $userId = 1; //$_SESSION['user_id'];// MAKING THIS FOR TESTING $_SESSION['user_id']; // Assume you saved user ID in session during login (AND put user_id in database during registration)
   $updateFields = []; // Array to hold the fields we want to update

   if (isset($_SESSION['user_id'])) {
    echo "User ID: " . $_SESSION['user_id'];
} else {
    echo "User ID is not set.";
}

   // Check if the username is provided
   if (!empty($username)) {//if username is given
    $updateFields[] = "username='$username'";//             name='$username' (updated into list)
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
    $sql = "UPDATE tbdusers SET $setFields WHERE id='$userId'";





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
