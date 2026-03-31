<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json");

include "db.php";

$websiteType   = $_GET['websiteType']   ?? '';
$budget        = $_GET['budget']        ?? '';
$projectSize   = $_GET['projectSize']   ?? '';
$complexity    = $_GET['complexity']    ?? '';
$services      = $_GET['services']      ?? '';
$targetAudience = $_GET['targetAudience'] ?? '';

$servicesArr = $services !== '' ? explode(',', $services) : [];

// Map budget option values to numeric ranges
$budgetRanges = [
    'lt1000'  => [0,     1000],
    '1k-5k'   => [1000,  5000],
    '5k-10k'  => [5000,  10000],
    'gt10k'   => [10000, PHP_INT_MAX],
];
$userBudget = $budgetRanges[$budget] ?? [0, PHP_INT_MAX];

$result = $conn->query("SELECT * FROM companies");
$companies = [];
while ($row = $result->fetch_assoc()) {
    $companies[] = $row;
}

foreach ($companies as &$company) {
    $score = 0;

    $specs    = json_decode($company['specializations'], true) ?? [];
    $svcs     = json_decode($company['services'], true) ?? [];
    $audience = json_decode($company['target_audience'], true) ?? [];
    $cplx     = json_decode($company['complexity'], true) ?? [];

    // Budget overlap: company range vs user range
    $compMin = (int) $company['budget_min'];
    $compMax = $company['budget_max'] !== null ? (int) $company['budget_max'] : PHP_INT_MAX;
    if ($compMin <= $userBudget[1] && $compMax >= $userBudget[0]) {
        $score += 3;
    }

    // Website type
    if ($websiteType && in_array($websiteType, $specs)) {
        $score += 3;
    }

    // Complexity
    if ($complexity && in_array($complexity, $cplx)) {
        $score += 2;
    }

    // Target audience
    if ($targetAudience && in_array($targetAudience, $audience)) {
        $score += 2;
    }

    // Extra services (+1 each)
    foreach ($servicesArr as $svc) {
        if (in_array($svc, $svcs)) {
            $score += 1;
        }
    }

    $company['score']           = $score;
    $company['specializations'] = $specs;
    $company['services']        = $svcs;
    $company['target_audience'] = $audience;
    $company['complexity']      = $cplx;
}
unset($company);

// Sort by score descending
usort($companies, fn($a, $b) => $b['score'] - $a['score']);

// Determine recommended party type based on answers
$recommendedType = 'both';
if ($budget === 'lt1000' || ($projectSize === 'klein' && $complexity === 'simpel')) {
    $recommendedType = 'freelancer';
} elseif ($budget === 'gt10k' || ($projectSize === 'groot' && $complexity === 'complex')) {
    $recommendedType = 'agency';
}

echo json_encode([
    'companies'       => $companies,
    'recommendedType' => $recommendedType,
]);
