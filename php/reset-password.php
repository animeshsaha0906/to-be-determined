<?php
// Include your database connection
require 'db.php';
ini_set('SMTP', 'smtp.gmail.com');
ini_set('smtp_port', 587);
ini_set('sendmail_from', 'asaha5@buffalo.edu');
ini_set('sendmail_path', "env -i /usr/sbin/sendmail -t -i");

if ($_SERVER['REQUEST_METHOD'] == 'POST') {
    $token = $_POST['token'];
    $new_password = $_POST['password'];

    // Check if the token is valid and not expired
    $stmt = $conn->prepare("SELECT * FROM tbdusers WHERE reset_token = ? AND reset_token_expiry > NOW()");
    $stmt->bind_param('s', $token);
    $stmt->execute();
    $result = $stmt->get_result();
    $user = $result->fetch_assoc();

    if ($user) {
        // Update the user's password and clear the token
        $stmt = $conn->prepare("UPDATE tbdusers SET password = ?, reset_token = NULL, reset_token_expiry = NULL WHERE reset_token = ?");
        $stmt->bind_param('ss', $new_password, $token);
        $stmt->execute();

        echo "Your password has been reset successfully!";
    } else {
        echo "The token is invalid or has expired.";
    }
} elseif (isset($_GET['token'])) {
    // Show the password reset form if the token is provided
    $token = $_GET['token'];
?>
    <form action="reset-password.php" method="POST">
        <input type="hidden" name="token" value="<?php echo $token; ?>">
        <label for="password">New Password:</label>
        <input type="password" name="password" required>
        <button type="submit">Reset Password</button>
    </form>
<?php
}