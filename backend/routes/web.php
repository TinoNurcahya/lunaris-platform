<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Auth\GoogleAuthController;

Route::get('/', function () {
    return view('welcome');
});

// Route::get('/auth/google', [GoogleAuthController::class, 'redirectToGoogle'])->name('google.login');
// Route::get('/auth/google/callback', [GoogleAuthController::class, 'handleGoogleCallback']);
