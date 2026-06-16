<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\PharmacieController;
use App\Http\Controllers\MedicamentController;

// Pharmacies
Route::get('/pharmacies', [PharmacieController::class, 'index']);
Route::get('/pharmacies/proximite', [PharmacieController::class, 'proximite']); // AVANT /{id}
Route::get('/pharmacies/{id}', [PharmacieController::class, 'show']);
Route::post('/pharmacies', [PharmacieController::class, 'store']);
Route::put('/pharmacies/{id}', [PharmacieController::class, 'update']);

// Médicaments
Route::get('/medicaments', [MedicamentController::class, 'index']);
Route::get('/medicaments/recherche', [MedicamentController::class, 'recherche']); // AVANT /{id}
Route::get('/medicaments/{id}', [MedicamentController::class, 'show']);
Route::post('/medicaments', [MedicamentController::class, 'store']);
Route::put('/medicaments/{id}', [MedicamentController::class, 'update']);

// Healthcheck
Route::get('/up', fn() => response()->json(['status' => 'ok', 'service' => 'referentiels']));
