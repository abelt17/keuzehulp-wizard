<?php
/** @var mysqli $conn */
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json");

include "db.php";

$sql = "SELECT * FROM companies";
$result = $conn->query($sql);

$companies = [];

while ($row = $result->fetch_assoc()) {
    $companies[] = $row;
}

echo json_encode($companies);
