<?php
/* @var mysqli $conn */
header("Content-Type: text/plain");
include "db.php";

// Drop and recreate table
$conn->query("DROP TABLE IF EXISTS companies");
$conn->query("CREATE TABLE companies (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    name        VARCHAR(150) NOT NULL,
    score       INT DEFAULT 0,
    status      VARCHAR(50),
    type        ENUM('freelancer','agency') NOT NULL,
    skills      VARCHAR(50),
    website     VARCHAR(255),
    social      VARCHAR(255),
    description TEXT,
    tagline     TEXT,
    projects    TEXT
)");

// Import CSV
$csvPath = 'C:/Users/Abel/Downloads/HappyDigital - CCC - Top 250.csv';
$file = fopen($csvPath, 'r');
if (!$file) {
    die("CSV file not found at: $csvPath");
}

$stmt = $conn->prepare("INSERT INTO companies
    (name, score, status, type, skills, website, social, description, tagline, projects)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");

fgetcsv($file); // skip header row
$inserted = 0;
$skipped  = 0;

while (($row = fgetcsv($file)) !== false) {
    if (count($row) < 10) { $skipped++; continue; }

    $name        = trim($row[0]);
    $score       = is_numeric(trim($row[1])) ? (int) trim($row[1]) : 0;
    $status      = trim($row[2]);
    $rawType     = strtolower(trim($row[3]));
    $skills      = trim($row[4]);
    $website     = trim($row[5]);
    $social      = trim($row[6]);
    $description = trim($row[7]);
    $tagline     = trim($row[8]);
    $projects    = trim($row[9]);

    if ($rawType !== 'agency' && $rawType !== 'freelancer') { $skipped++; continue; }
    if ($name === '') { $skipped++; continue; }

    $stmt->bind_param('sissssssss',
        $name, $score, $status, $rawType, $skills,
        $website, $social, $description, $tagline, $projects
    );
    $stmt->execute();
    $inserted++;
}

fclose($file);
echo "Done. Inserted: $inserted, Skipped: $skipped.";
