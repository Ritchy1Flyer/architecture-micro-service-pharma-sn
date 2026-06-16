<?php

require __DIR__ . '/vendor/autoload.php';

$app = require_once __DIR__ . '/bootstrap/app.php';
$app->make('Illuminate\Contracts\Console\Kernel')->bootstrap();

// Stocks de test pour la pharmacie 1
$stocks = [
    ['medicament_id' => 1, 'pharmacie_id' => 1, 'quantite' => 50, 'prix_unitaire' => 2500, 'seuil_alerte' => 10],
    ['medicament_id' => 2, 'pharmacie_id' => 1, 'quantite' => 8, 'prix_unitaire' => 3000, 'seuil_alerte' => 10],
    ['medicament_id' => 3, 'pharmacie_id' => 1, 'quantite' => 0, 'prix_unitaire' => 5000, 'seuil_alerte' => 5],
    ['medicament_id' => 4, 'pharmacie_id' => 1, 'quantite' => 25, 'prix_unitaire' => 4500, 'seuil_alerte' => 10],
    ['medicament_id' => 5, 'pharmacie_id' => 1, 'quantite' => 5, 'prix_unitaire' => 2000, 'seuil_alerte' => 10],
];

foreach ($stocks as $data) {
    App\Models\Stock::create($data);
}

echo "✓ " . count($stocks) . " stocks créés\n";
