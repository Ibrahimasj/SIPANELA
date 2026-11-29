<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\ReportController;
use Illuminate\Support\Facades\Route;

Route::middleware('throttle:6,1')->group(function () {
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/login', [AuthController::class, 'login']);
});

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/user', [AuthController::class, 'user']);
    Route::get('/my-reports', [ReportController::class, 'myLatestReport']);
    Route::get('/my-reports/evidence/{evidence}', [ReportController::class, 'showEvidence'])
        ->whereNumber('evidence')
        ->name('reports.evidence');
    Route::post('/reports', [ReportController::class, 'store']);
});
