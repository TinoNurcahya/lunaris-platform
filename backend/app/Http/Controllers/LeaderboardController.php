<?php

namespace App\Http\Controllers;

use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Http\Request;

class LeaderboardController extends Controller
{
    public function index(Request $request)
    {
        $cacheKey = 'leaderboard_' . ($request->user() ? $request->user()->id : 'guest');

        $users = \Illuminate\Support\Facades\Cache::remember($cacheKey, 600, function () use ($request) {
            $query = User::orderByDesc('xp')
                ->orderByDesc('level')
                ->limit(50);

            if ($request->user()) {
                $query->withExists(['followers as is_following' => function ($q) use ($request) {
                    $q->where('follower_id', $request->user()->id);
                }]);
            }

            return $query->get();
        });

        return response()->json([
            'data' => UserResource::collection($users)
        ]);
    }
}
