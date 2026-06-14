<?php

use App\Http\Controllers\StockController;
use Illuminate\Support\Facades\Route;

Route::get('/up', fn() => response()->json(['status' => 'ok', 'service' => 'stock']));

Route::middleware('auth:api')->group(function () {
    Route::get('/stock', [StockController::class, 'index']);
    Route::put('/stock/{medicament_id}', [StockController::class, 'update']);
});
