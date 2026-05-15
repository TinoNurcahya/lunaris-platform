<?php

namespace App\Http\Controllers;

use App\Models\Bookmark;
use App\Models\Quote;
use App\Http\Resources\QuoteResource;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class BookmarkController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $bookmarks = $request->user()->bookmarks()
            ->with(['quote.user', 'quote.category', 'quote.tags'])
            ->orderByDesc('created_at');

        $quotes = $bookmarks->through(fn($b) => $b->quote);

        return QuoteResource::collection($quotes);
    }

    public function store(Request $request, Quote $quote): JsonResponse
    {
        $exists = Bookmark::where('user_id', $request->user()->id)
            ->where('quote_id', $quote->id)
            ->exists();

        if ($exists) {
            return response()->json(['message' => 'Already bookmarked.'], 409);
        }

        Bookmark::create([
            'user_id' => $request->user()->id,
            'quote_id' => $quote->id,
        ]);

        return response()->json(['message' => 'Bookmarked!', 'is_bookmarked' => true], 201);
    }

    public function destroy(Request $request, Quote $quote): JsonResponse
    {
        Bookmark::where('user_id', $request->user()->id)
            ->where('quote_id', $quote->id)
            ->delete();

        return response()->json(['message' => 'Bookmark removed.', 'is_bookmarked' => false]);
    }
}
