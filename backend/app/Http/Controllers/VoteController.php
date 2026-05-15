<?php

namespace App\Http\Controllers;

use App\Models\Quote;
use App\Models\Vote;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class VoteController extends Controller
{
    /**
     * Vote on a quote (like or dislike). Toggles if same type, switches if different.
     */
    public function store(Request $request, Quote $quote): JsonResponse
    {
        try {
            $validated = $request->validate([
                'type' => 'required|in:like,dislike',
            ]);

            $existingVote = Vote::where('user_id', $request->user()->id)
                ->where('quote_id', $quote->id)
                ->first();

            if ($existingVote) {
                if ($existingVote->type === $validated['type']) {
                    // Remove vote (toggle off)
                    $existingVote->delete();
                    $quote->decrement($validated['type'] === 'like' ? 'likes_count' : 'dislikes_count');
                    
                    $request->user()->logActivity('unvote', 'User removed their ' . $validated['type'], $quote);

                    return response()->json([
                        'message' => 'Vote removed.',
                        'likes_count' => $quote->fresh()->likes_count,
                        'dislikes_count' => $quote->fresh()->dislikes_count,
                        'user_vote' => null,
                    ]);
                }

                // Switch vote
                $oldType = $existingVote->type;
                $existingVote->update(['type' => $validated['type']]);
                $quote->decrement($oldType === 'like' ? 'likes_count' : 'dislikes_count');
                $quote->increment($validated['type'] === 'like' ? 'likes_count' : 'dislikes_count');
                
                $request->user()->logActivity('switch_vote', 'User switched vote to ' . $validated['type'], $quote);
            } else {
                // New vote
                Vote::create([
                    'user_id' => $request->user()->id,
                    'quote_id' => $quote->id,
                    'type' => $validated['type'],
                ]);
                $quote->increment($validated['type'] === 'like' ? 'likes_count' : 'dislikes_count');

                $request->user()->logActivity($validated['type'], 'User ' . $validated['type'] . 'd a quote', $quote);

                // Award XP to quote author
                if ($validated['type'] === 'like' && $quote->user_id !== $request->user()->id) {
                    $quote->user->addXp(2);
                    $quote->user->notify(new \App\Notifications\QuoteLiked($request->user(), $quote));
                }
            }

            return response()->json([
                'message' => 'Vote recorded.',
                'likes_count' => $quote->fresh()->likes_count,
                'dislikes_count' => $quote->fresh()->dislikes_count,
                'user_vote' => $validated['type'],
            ]);
        } catch (\Exception $e) {
            Log::error('Vote Error: ' . $e->getMessage());
            return response()->json(['message' => 'Failed to record vote.'], 500);
        }
    }

    /**
     * Remove vote from a quote.
     */
    public function destroy(Request $request, Quote $quote): JsonResponse
    {
        $vote = Vote::where('user_id', $request->user()->id)
            ->where('quote_id', $quote->id)
            ->first();

        if (!$vote) {
            return response()->json(['message' => 'No vote found.'], 404);
        }

        $quote->decrement($vote->type === 'like' ? 'likes_count' : 'dislikes_count');
        $vote->delete();

        return response()->json([
            'message' => 'Vote removed.',
            'likes_count' => $quote->fresh()->likes_count,
            'dislikes_count' => $quote->fresh()->dislikes_count,
            'user_vote' => null,
        ]);
    }
}
