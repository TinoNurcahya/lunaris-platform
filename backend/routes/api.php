<?php

use App\Http\Controllers\Auth\AuthController;
use App\Http\Controllers\BookmarkController;
use App\Http\Controllers\CategoryController;
use App\Http\Controllers\CommentController;
use App\Http\Controllers\QuoteController;
use App\Http\Controllers\ReportController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\VoteController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\Admin\AdminQuoteController;
use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\ReportManagementController;
use App\Http\Controllers\LeaderboardController;
use App\Http\Controllers\NotificationController; // <-- TAMBAHKAN INI
use Illuminate\Support\Facades\Route;

Route::middleware('throttle:api')->group(function () {

    /*
    |--------------------------------------------------------------------------
    | Public Routes
    |--------------------------------------------------------------------------
    */

    // Auth
    Route::middleware('throttle:login')->group(function () {
        Route::post('/register', [AuthController::class, 'register']);
        Route::post('/login', [AuthController::class, 'login']);
    });

    // Quotes (public read)
    Route::get('/quotes', [QuoteController::class, 'index']);
    Route::get('/quotes/random', [QuoteController::class, 'random']);
    Route::get('/quotes/top-today', [QuoteController::class, 'topToday']);
    Route::get('/quotes/quote-of-day', [QuoteController::class, 'quoteOfDay']);
    Route::get('/quotes/trending-songs', [QuoteController::class, 'trendingSongs']);
    Route::get('/quotes/{quote}', [QuoteController::class, 'show']);

    // Comments (public read)
    Route::get('/quotes/{quote}/comments', [CommentController::class, 'index']);

    // Categories
    Route::get('/categories', [CategoryController::class, 'index']);

    // User profiles (public)
    Route::get('/users/{user}', [UserController::class, 'show']);
    Route::get('/users/{user}/followers', [UserController::class, 'followers']);
    Route::get('/users/{user}/following', [UserController::class, 'following']);
    Route::get('/users/{user}/liked', [ProfileController::class, 'likedQuotes']);
    Route::get('/users/{user}/disliked', [ProfileController::class, 'dislikedQuotes']);
    Route::get('/users/{user}/commented', [ProfileController::class, 'commentedQuotes']);

    // Leaderboard
    Route::get('/leaderboard', [LeaderboardController::class, 'index']);

    /*
    |--------------------------------------------------------------------------
    | Authenticated Routes
    |--------------------------------------------------------------------------
    */

    Route::middleware('auth:sanctum')->group(function () {
        // Auth
        Route::post('/logout', [AuthController::class, 'logout']);
        Route::get('/me', [AuthController::class, 'me']);
        Route::post('/profile', [AuthController::class, 'updateProfile']);

        // Quotes CRUD
        Route::post('/quotes', [QuoteController::class, 'store']);
        Route::put('/quotes/{quote}', [QuoteController::class, 'update']);
        Route::delete('/quotes/{quote}', [QuoteController::class, 'destroy']);

        // Votes
        Route::post('/quotes/{quote}/vote', [VoteController::class, 'store']);
        Route::delete('/quotes/{quote}/vote', [VoteController::class, 'destroy']);

        // Comments
        Route::post('/quotes/{quote}/comments', [CommentController::class, 'store']);
        Route::delete('/comments/{comment}', [CommentController::class, 'destroy']);

        // Bookmarks
        Route::get('/bookmarks', [BookmarkController::class, 'index']);
        Route::post('/quotes/{quote}/bookmark', [BookmarkController::class, 'store']);
        Route::delete('/quotes/{quote}/bookmark', [BookmarkController::class, 'destroy']);

        // Reports
        Route::post('/quotes/{quote}/report', [ReportController::class, 'store']);

        // Follow
        Route::post('/users/{user}/follow', [UserController::class, 'follow']);
        Route::delete('/users/{user}/follow', [UserController::class, 'unfollow']);

        // Notifications
        Route::get('/notifications', [NotificationController::class, 'index']);
        Route::get('/notifications/unread', [NotificationController::class, 'unreadCount']);
        Route::put('/notifications/read-all', [NotificationController::class, 'markAllAsRead']);
        Route::put('/notifications/{id}/read', [NotificationController::class, 'markAsRead']);

        // Admin Routes
        Route::middleware('admin')->prefix('admin')->group(function () {
            // Dashboard
            Route::get('/dashboard', [DashboardController::class, 'index']);
            
            // Reports Management
            Route::get('/reports', [ReportManagementController::class, 'index']);
            Route::put('/reports/{report}', [ReportManagementController::class, 'update']);
            
            // Quotes Management
            Route::get('/quotes', [AdminQuoteController::class, 'index']);
            Route::get('/quotes/{quote}', [AdminQuoteController::class, 'show']);
            Route::patch('/quotes/{quote}/status', [AdminQuoteController::class, 'updateStatus']);
            Route::delete('/quotes/{quote}', [AdminQuoteController::class, 'destroy']);

            // Users Management (tambahkan jika belum ada)
            Route::get('/users', [\App\Http\Controllers\Admin\UserManagementController::class, 'index']);
            Route::post('/users', [\App\Http\Controllers\Admin\UserManagementController::class, 'store']);
            Route::get('/users/{user}', [\App\Http\Controllers\Admin\UserManagementController::class, 'show']);
            Route::post('/users/{user}', [\App\Http\Controllers\Admin\UserManagementController::class, 'update']);
            Route::put('/users/{user}/role', [\App\Http\Controllers\Admin\UserManagementController::class, 'updateRole']);
            Route::put('/users/{user}/ban', [\App\Http\Controllers\Admin\UserManagementController::class, 'ban']);
            Route::delete('/users/{user}', [\App\Http\Controllers\Admin\UserManagementController::class, 'destroy']);
            
            // Notifications Management
            Route::post('/notifications/mass', [NotificationController::class, 'sendMassNotification']);
            Route::post('/notifications/test', [NotificationController::class, 'sendTestNotification']);
            Route::get('/notifications/history', [NotificationController::class, 'history']);

            // Categories Management
            Route::get('/categories', [\App\Http\Controllers\Admin\CategoryManagementController::class, 'index']);
            Route::post('/categories', [\App\Http\Controllers\Admin\CategoryManagementController::class, 'store']);
            Route::put('/categories/{category}', [\App\Http\Controllers\Admin\CategoryManagementController::class, 'update']);
            Route::delete('/categories/{category}', [\App\Http\Controllers\Admin\CategoryManagementController::class, 'destroy']);
        });
    });
});