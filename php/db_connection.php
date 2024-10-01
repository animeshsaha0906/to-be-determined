<?php
$servername = "localhost";
$username = "root"; // phpMyAdmin의 사용자 이름
$password = ""; // root 계정의 기본 비밀번호가 없다면 빈 문자열 사용
$dbname = "test_login"; // 데이터베이스 이름

// 데이터베이스 연결 생성
$conn = new mysqli($servername, $username, $password, $dbname);

// 연결 상태 확인
if ($conn->connect_error) {
    die(json_encode(["success" => false, "message" => "Connection failed: " . $conn->connect_error]));
}
?>
