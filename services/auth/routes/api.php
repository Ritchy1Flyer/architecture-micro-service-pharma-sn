<?php

use App\Http\Controllers\AuthController;
use Illuminate\Support\Facades\Route;

// Healthcheck
Route::get('/up', fn() => response()->json(['status' => 'ok', 'service' => 'auth']));

// Routes publiques
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login',    [AuthController::class, 'login']);
Route::post('/refresh',  [AuthController::class, 'refresh']);

// Routes protégées — token JWT requis
Route::middleware('auth:api')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me',      [AuthController::class, 'me']);
});
