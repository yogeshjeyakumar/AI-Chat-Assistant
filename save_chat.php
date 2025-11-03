<?php

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");

$conn = new mysqli("localhost:3307","root","","chatai");
if($conn->connect_error){ die("Connection failed: ".$conn->connect_error); }

$user = $_POST['user'] ?? '';
$ai   = $_POST['ai'] ?? '';

if($user && $ai){
    $stmt = $conn->prepare("INSERT INTO chat_history (user_message, ai_response) VALUES (?, ?)");
    $stmt->bind_param("ss", $user, $ai);
    $stmt->execute();
    $stmt->close();
    echo json_encode(["status"=>"success"]);
    
} else {
    echo json_encode(["status"=>"error","message"=>"Missing data"]);
}
//hello
$conn->close();
?>
