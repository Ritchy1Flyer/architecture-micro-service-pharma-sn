<?php

use App\Http\Controllers\PharmacieController;
use Illuminate\Support\Facades\Route;

// Healthcheck
Route::get('/up', fn() => response()->json(['status' => 'ok', 'service' => 'pharmacie']));

// Routes protégées JWT
Route::middleware('auth:api')->group(function () {
    Route::get('/pharmacies', [PharmacieController::class, 'index']);
    Route::get('/pharmacies/proximite', [PharmacieController::class, 'proximite']); // AVANT {id}
    Route::post('/pharmacies', [PharmacieController::class, 'store']);
    Route::get('/pharmacies/{id}', [PharmacieController::class, 'show']);
    Route::put('/pharmacies/{id}', [PharmacieController::class, 'update']);
});
