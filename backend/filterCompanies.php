<?php
/* @var mysqli $conn */
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json");

include "db.php";

$skill  = $_GET['skill']  ?? '';
$budget = $_GET['budget'] ?? '';
$offset = max(0, (int) ($_GET['offset'] ?? 0));
$limit  = min(50, max(1, (int) ($_GET['limit'] ?? 10)));

// ── Build WHERE ──
$whereClauses = [];

if ($skill !== '' && $skill !== 'all') {
    $whereClauses[] = "skills = '$skill'"; // skill is constrained to 4 known values below
}
if ($budget === 'lt5k') {
    $whereClauses[] = "type = 'freelancer'";
} elseif ($budget === 'gt5k') {
    $whereClauses[] = "type = 'agency'";
}

// Validate skill to prevent injection (only these 4 values are valid)
$allowedSkills = ['WordPress', 'Webflow', 'Shopify', 'Framer'];
if ($skill !== '' && $skill !== 'all' && !in_array($skill, $allowedSkills)) {
    $skill = '';
    $whereClauses = array_filter($whereClauses, fn($c) => strpos($c, 'skills') === false);
}

$whereSQL = count($whereClauses) > 0 ? 'WHERE ' . implode(' AND ', $whereClauses) : '';

// ── ORDER BY ──
if ($budget === 'gt5k') {
    $orderSQL = "ORDER BY score DESC";
} elseif ($budget === 'lt5k') {
    $orderSQL = "ORDER BY score DESC";
} else {
    $orderSQL = "ORDER BY score DESC";
}

// ── Total count ──
$total = (int) $conn->query("SELECT COUNT(*) FROM companies $whereSQL")->fetch_row()[0];

// ── Paginated data ──
$stmt = $conn->prepare("SELECT * FROM companies $whereSQL $orderSQL LIMIT ? OFFSET ?");
$stmt->bind_param('ii', $limit, $offset);
$stmt->execute();
$result = $stmt->get_result();

$companies = [];
while ($row = $result->fetch_assoc()) {
    $companies[] = $row;
}

echo json_encode([
    'companies' => $companies,
    'total'     => $total,
]);
