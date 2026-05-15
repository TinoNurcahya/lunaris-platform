<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreCommentRequest;
use App\Http\Resources\CommentResource;
use App\Models\Comment;
use App\Models\Quote;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\Log;

class CommentController extends Controller
{
    public function index(Quote $quote): AnonymousResourceCollection
    {
        $comments = $quote->comments()
            ->with('user')
            ->orderByDesc('created_at');

        return CommentResource::collection($comments);
    }

    public function store(StoreCommentRequest $request, Quote $quote): JsonResponse
    {
        try {
            $comment = $quote->comments()->create([
                'user_id' => $request->user()->id,
                'content' => $request->validated('content'),
            ]);

            $quote->increment('comments_count');

            // Award XP
            $request->user()->addXp(3);

            $request->user()->logActivity('comment', 'User commented on a quote', $comment);

            $comment->load('user');

            if ($quote->user_id !== $request->user()->id) {
                $quote->user->notify(new \App\Notifications\CommentPosted($request->user(), $quote, $comment));
            }

            return response()->json([
                'message' => 'Comment added!',
                'comment' => new CommentResource($comment),
            ], 201);
        } catch (\Exception $e) {
            Log::error('Create Comment Error: ' . $e->getMessage());
            return response()->json(['message' => 'Failed to add comment.'], 500);
        }
    }

    public function destroy(Request $request, Comment $comment): JsonResponse
    {
        try {
            if ($request->user()->id !== $comment->user_id && !$request->user()->isAdmin()) {
                return response()->json(['message' => 'Unauthorized.'], 403);
            }

            $request->user()->logActivity('delete_comment', 'User deleted a comment');

            $comment->quote->decrement('comments_count');
            $comment->delete();

            return response()->json(['message' => 'Comment deleted.']);
        } catch (\Exception $e) {
            Log::error('Delete Comment Error: ' . $e->getMessage());
            return response()->json(['message' => 'Failed to delete comment.'], 500);
        }
    }
}
