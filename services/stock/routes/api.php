<?php

use App\Http\Controllers\StockController;
use Illuminate\Support\Facades\Route;

// Healthcheck
Route::get('/up', fn() => response()->json(['status' => 'ok', 'service' => 'stock']));

// Routes stock (TODO: ajouter auth:api quand JWT sera configuré)
Route::get('/', [StockController::class, 'index']);
Route::get('/{medicament_id}', [StockController::class, 'show']);
Route::put('/{medicament_id}', [StockController::class, 'update']);
