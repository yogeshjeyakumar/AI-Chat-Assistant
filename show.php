<?php
header("Access-Control-Allow-Origin: *"); // allow all origins
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");

$conn = new mysqli("localhost:3307","root","","chatai");
if($conn->connect_error){ die("Connection failed: ".$conn->connect_error); }

$sql = "SELECT * FROM chat_history";
$result = $conn->query($sql);

$data = [];

if ($result->num_rows > 0) {
    while($row = $result->fetch_assoc()) {
        $data[] = $row;
    }
}

$conn->close();

// JSON output test
header('Content-Type: application/json');
echo json_encode($data);
?>