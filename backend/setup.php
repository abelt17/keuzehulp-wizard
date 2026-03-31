<?php
/* @var mysqli $conn */
header("Content-Type: text/plain");
include "db.php";

$conn->query("CREATE TABLE companies (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    type ENUM('freelancer','agency') NOT NULL,
    description TEXT,
    budget_min INT NOT NULL,
    budget_max INT DEFAULT NULL,
    specializations JSON,
    services JSON,
    target_audience JSON,
    complexity JSON,
    price_indication VARCHAR(50)
)");

$companies = [
    [
        'name'            => 'Mark de Vries',
        'type'            => 'freelancer',
        'description'     => 'Freelance webdesigner met focus op kleine bedrijven en portfoliowebsites. Snel, betaalbaar en persoonlijk.',
        'budget_min'      => 500,
        'budget_max'      => 2500,
        'specializations' => ['bedrijfswebsite','portfolio'],
        'services'        => ['design','snelle_oplevering'],
        'target_audience' => ['kleine_bedrijven','startups'],
        'complexity'      => ['simpel','gemiddeld'],
        'price_indication'=> '€500 – €2.500',
    ],
    [
        'name'            => 'Studio Noor',
        'type'            => 'agency',
        'description'     => 'Creatief webdesign bureau gespecialiseerd in bedrijfswebsites en webshops met sterke focus op design.',
        'budget_min'      => 3000,
        'budget_max'      => 15000,
        'specializations' => ['bedrijfswebsite','webshop'],
        'services'        => ['design','seo','onderhoud'],
        'target_audience' => ['kleine_bedrijven','ecommerce','corporate'],
        'complexity'      => ['gemiddeld','complex'],
        'price_indication'=> '€3.000 – €15.000',
    ],
    [
        'name'            => 'Lisa Bakker',
        'type'            => 'freelancer',
        'description'     => 'Freelance designer met oog voor detail. Gespecialiseerd in minimalistische portfolio- en bedrijfswebsites.',
        'budget_min'      => 500,
        'budget_max'      => 1500,
        'specializations' => ['portfolio','bedrijfswebsite'],
        'services'        => ['design'],
        'target_audience' => ['kleine_bedrijven','startups'],
        'complexity'      => ['simpel'],
        'price_indication'=> '€500 – €1.500',
    ],
    [
        'name'            => 'Digital Crafters',
        'type'            => 'agency',
        'description'     => 'Full-service digital agency voor complexe maatwerk platformen en grote webshops.',
        'budget_min'      => 8000,
        'budget_max'      => null,
        'specializations' => ['maatwerk','webshop'],
        'services'        => ['design','seo','onderhoud'],
        'target_audience' => ['ecommerce','corporate'],
        'complexity'      => ['complex'],
        'price_indication'=> '€8.000+',
    ],
    [
        'name'            => 'QuickWeb',
        'type'            => 'freelancer',
        'description'     => 'Snelle oplevering van professionele bedrijfswebsites. Ideaal voor ondernemers die snel online willen.',
        'budget_min'      => 750,
        'budget_max'      => 2000,
        'specializations' => ['bedrijfswebsite'],
        'services'        => ['snelle_oplevering'],
        'target_audience' => ['kleine_bedrijven','startups'],
        'complexity'      => ['simpel','gemiddeld'],
        'price_indication'=> '€750 – €2.000',
    ],
    [
        'name'            => 'E-shop Masters',
        'type'            => 'agency',
        'description'     => 'Specialist in professionele webshops voor e-commerce bedrijven met focus op conversie en SEO.',
        'budget_min'      => 3000,
        'budget_max'      => 10000,
        'specializations' => ['webshop'],
        'services'        => ['seo','onderhoud'],
        'target_audience' => ['ecommerce'],
        'complexity'      => ['gemiddeld','complex'],
        'price_indication'=> '€3.000 – €10.000',
    ],
    [
        'name'            => 'Thomas Smit',
        'type'            => 'freelancer',
        'description'     => 'SEO-specialist en webdeveloper. Bouwt bedrijfswebsites en portfolios die goed scoren in zoekmachines.',
        'budget_min'      => 1000,
        'budget_max'      => 4000,
        'specializations' => ['bedrijfswebsite','portfolio'],
        'services'        => ['seo'],
        'target_audience' => ['kleine_bedrijven','startups'],
        'complexity'      => ['simpel','gemiddeld'],
        'price_indication'=> '€1.000 – €4.000',
    ],
    [
        'name'            => 'Innovate Studio',
        'type'            => 'agency',
        'description'     => 'Strategisch digitaal bureau voor startups en corporate klanten. Gespecialiseerd in maatwerk applicaties.',
        'budget_min'      => 10000,
        'budget_max'      => null,
        'specializations' => ['maatwerk','bedrijfswebsite'],
        'services'        => ['design','onderhoud'],
        'target_audience' => ['startups','corporate'],
        'complexity'      => ['complex'],
        'price_indication'=> '€10.000+',
    ],
    [
        'name'            => 'WebPlus',
        'type'            => 'agency',
        'description'     => 'Veelzijdig webbureau voor alle soorten websites. Sterke focus op SEO en langetermijn onderhoud.',
        'budget_min'      => 2000,
        'budget_max'      => 8000,
        'specializations' => ['bedrijfswebsite','webshop','portfolio'],
        'services'        => ['seo','onderhoud','design'],
        'target_audience' => ['kleine_bedrijven','ecommerce','startups'],
        'complexity'      => ['simpel','gemiddeld'],
        'price_indication'=> '€2.000 – €8.000',
    ],
    [
        'name'            => 'Femke Jansen',
        'type'            => 'freelancer',
        'description'     => 'Creatieve freelancer met passie voor design. Werkt voor kleine bedrijven en zelfstandigen.',
        'budget_min'      => 800,
        'budget_max'      => 3000,
        'specializations' => ['portfolio','bedrijfswebsite'],
        'services'        => ['design','snelle_oplevering'],
        'target_audience' => ['kleine_bedrijven','startups'],
        'complexity'      => ['simpel','gemiddeld'],
        'price_indication'=> '€800 – €3.000',
    ],
];

$stmt = $conn->prepare("INSERT INTO companies
    (name, type, description, budget_min, budget_max, specializations, services, target_audience, complexity, price_indication)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");

foreach ($companies as $c) {
    $name   = $c['name'];
    $type   = $c['type'];
    $desc   = $c['description'];
    $bmin   = $c['budget_min'];
    $bmax   = $c['budget_max'];
    $specs  = json_encode($c['specializations']);
    $svcs   = json_encode($c['services']);
    $aud    = json_encode($c['target_audience']);
    $cplx   = json_encode($c['complexity']);
    $price  = $c['price_indication'];

    $stmt->bind_param('sssiisssss', $name, $type, $desc, $bmin, $bmax, $specs, $svcs, $aud, $cplx, $price);
    $stmt->execute();
}

echo "Setup complete. " . count($companies) . " companies inserted.";
