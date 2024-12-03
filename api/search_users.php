<?php
include 'db_connection.php'; // Include the database connection

header('Content-Type: application/json');

// Get the search query from the request
$searchQuery = isset($_GET['query']) ? $_GET['query'] : '';

if ($searchQuery !== '') {
    $stmt = $conn->prepare("SELECT username FROM tbdusers WHERE username LIKE CONCAT('%', ?, '%') LIMIT 10");
    $stmt->bind_param("s", $searchQuery);
    $stmt->execute();
    $result = $stmt->get_result();
    
    $usernames = [];
    while ($row = $result->fetch_assoc()) {
        $usernames[] = $row['username'];
    }
    
    $stmt->close();
    $conn->close();
    
    echo json_encode($usernames);
} else {
    echo json_encode([]);
}
?>
