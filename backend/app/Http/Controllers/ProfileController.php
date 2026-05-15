<?php

namespace App\Http\Controllers;

use App\Http\Resources\QuoteResource;
use App\Models\Quote;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class ProfileController extends Controller
{
    /**
     * Get quotes liked by the user.
     */
    public function likedQuotes(Request $request, User $user): AnonymousResourceCollection
    {
        $quotes = Quote::approved()
            ->whereHas('votes', function ($q) use ($user) {
                $q->where('user_id', $user->id)->where('type', 'like');
            })
            ->with(['user', 'category', 'tags'])
            ->latest()
            ->paginate(15);

        return QuoteResource::collection($quotes);
    }

    /**
     * Get quotes disliked by the user.
     */
    public function dislikedQuotes(Request $request, User $user): AnonymousResourceCollection
    {
        $quotes = Quote::approved()
            ->whereHas('votes', function ($q) use ($user) {
                $q->where('user_id', $user->id)->where('type', 'dislike');
            })
            ->with(['user', 'category', 'tags'])
            ->latest()
            ->paginate(15);

        return QuoteResource::collection($quotes);
    }

    /**
     * Get quotes commented on by the user.
     */
    public function commentedQuotes(Request $request, User $user): AnonymousResourceCollection
    {
        $quotes = Quote::approved()
            ->whereHas('comments', function ($q) use ($user) {
                $q->where('user_id', $user->id);
            })
            ->with(['user', 'category', 'tags'])
            ->latest()
            ->paginate(15);

        return QuoteResource::collection($quotes);
    }
}
