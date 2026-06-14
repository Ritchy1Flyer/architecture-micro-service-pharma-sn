<?php

use App\Http\Controllers\MedicamentController;
use Illuminate\Support\Facades\Route;

// Healthcheck
Route::get('/up', fn() => response()->json(['status' => 'ok', 'service' => 'catalogue']));

// Routes protégées JWT
Route::middleware('auth:api')->group(function () {
    Route::get('/medicaments', [MedicamentController::class, 'index']);
    Route::get('/medicaments/recherche', [MedicamentController::class, 'recherche']); // AVANT {id}
    Route::get('/medicaments/{id}', [MedicamentController::class, 'show']);
    Route::post('/medicaments', [MedicamentController::class, 'store']);
    Route::put('/medicaments/{id}', [MedicamentController::class, 'update']);
});
