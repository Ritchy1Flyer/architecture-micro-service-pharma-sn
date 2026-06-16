<?php

require __DIR__ . '/vendor/autoload.php';

$app = require_once __DIR__ . '/bootstrap/app.php';
$app->make('Illuminate\Contracts\Console\Kernel')->bootstrap();

$medicaments = [
    ['dci' => 'Paracétamol', 'nom_commercial' => 'Doliprane', 'dosage' => '1000mg', 'forme' => 'Comprimé', 'categorie' => 'Antalgique', 'code_cip' => '3400930000001', 'actif' => true],
    ['dci' => 'Ibuprofène', 'nom_commercial' => 'Advil', 'dosage' => '400mg', 'forme' => 'Comprimé', 'categorie' => 'AINS', 'code_cip' => '3400930000002', 'actif' => true],
    ['dci' => 'Amoxicilline', 'nom_commercial' => 'Augmentin', 'dosage' => '500mg', 'forme' => 'Gélule', 'categorie' => 'Antibiotique', 'code_cip' => '3400930000003', 'actif' => true],
    ['dci' => 'Metformine', 'nom_commercial' => 'Glucophage', 'dosage' => '850mg', 'forme' => 'Comprimé', 'categorie' => 'Antidiabétique', 'code_cip' => '3400930000004', 'actif' => true],
    ['dci' => 'Aspirine', 'nom_commercial' => 'Aspégic', 'dosage' => '500mg', 'forme' => 'Comprimé effervescent', 'categorie' => 'Antalgique', 'code_cip' => '3400930000005', 'actif' => true],
];

foreach ($medicaments as $data) {
    App\Models\Medicament::create($data);
}

echo "✓ " . count($medicaments) . " médicaments créés\n";
