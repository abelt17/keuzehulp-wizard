<?php
/* @var mysqli $conn */
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json");

include "db.php";

$skill  = $_GET['skill']  ?? '';
$budget = $_GET['budget'] ?? '';

// Build query
if ($skill !== '' && $skill !== 'all') {
    $stmt = $conn->prepare("SELECT * FROM companies WHERE skills = ?");
    $stmt->bind_param('s', $skill);
    $stmt->execute();
    $result = $stmt->get_result();
} else {
    $result = $conn->query("SELECT * FROM companies");
}

$companies = [];
while ($row = $result->fetch_assoc()) {
    $companies[] = $row;
}

// Sort: preferred type first (by budget), then by HappyDigital score desc
$preferredType = ($budget === 'gt5k') ? 'agency' : 'freelancer';

usort($companies, function ($a, $b) use ($preferredType) {
    $aPreferred = ($a['type'] === $preferredType) ? 1 : 0;
    $bPreferred = ($b['type'] === $preferredType) ? 1 : 0;

    if ($aPreferred !== $bPreferred) {
        return $bPreferred - $aPreferred; // preferred type first
    }
    return (int)$b['score'] - (int)$a['score']; // then by score desc
});

echo json_encode([
    'companies'       => array_slice($companies, 0, 5),
    'recommendedType' => $preferredType,
]);
