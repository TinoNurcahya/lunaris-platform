<?php

namespace App\Http\Controllers;

use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class UserController extends Controller
{
    public function show(User $user): JsonResponse
    {
        $user->loadCount(['quotes', 'followers', 'following']);

        return response()->json([
            'user' => new UserResource($user),
        ]);
    }

    public function follow(Request $request, User $user): JsonResponse
    {
        if ($request->user()->id === $user->id) {
            return response()->json(['message' => 'Cannot follow yourself.'], 422);
        }

        $request->user()->following()->syncWithoutDetaching([$user->id]);

        $user->notify(new \App\Notifications\UserFollowed($request->user()));

        return response()->json(['message' => 'Followed!', 'is_following' => true]);
    }

    public function unfollow(Request $request, User $user): JsonResponse
    {
        $request->user()->following()->detach($user->id);

        return response()->json(['message' => 'Unfollowed.', 'is_following' => false]);
    }

    public function followers(Request $request, User $user)
    {
        $query = $user->followers();
        
        if ($request->user()) {
            $query->withExists(['followers as is_following' => function ($q) use ($request) {
                $q->where('follower_id', $request->user()->id);
            }]);
        }

        return UserResource::collection($query->paginate(20));
    }

    public function following(Request $request, User $user)
    {
        $query = $user->following();
        
        if ($request->user()) {
            $query->withExists(['followers as is_following' => function ($q) use ($request) {
                $q->where('follower_id', $request->user()->id);
            }]);
        }

        return UserResource::collection($query->paginate(20));
    }
}
