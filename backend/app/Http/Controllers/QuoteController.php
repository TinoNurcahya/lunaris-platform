<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreQuoteRequest;
use App\Http\Requests\UpdateQuoteRequest;
use App\Http\Resources\QuoteResource;
use App\Models\Quote;
use App\Models\Tag;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Log;

class QuoteController extends Controller
{
    /**
     * List quotes with filtering, sorting, and pagination.
     */
    public function index(Request $request): AnonymousResourceCollection
    {
        $query = Quote::approved()->with(['user', 'category', 'tags']);

        // Include votes & bookmarks for authenticated user
        if ($request->user()) {
            $query->with([
                'votes' => fn($q) => $q->where('user_id', $request->user()->id),
                'bookmarks' => fn($q) => $q->where('user_id', $request->user()->id),
            ]);
        }

        // Filter by category
        if ($request->filled('category')) {
            $query->inCategory($request->category);
        }

        // Filter by tag
        if ($request->filled('tag')) {
            $query->whereHas('tags', fn($q) => $q->where('slug', $request->tag));
        }

        // Search
        if ($request->filled('q')) {
            $query->search($request->q);
        }

        // Filter by user
        if ($request->filled('user_id')) {
            $query->where('user_id', $request->user_id);
        }

        // Sorting
        $sort = $request->get('sort', 'latest');
        
        if ($sort === 'feed' && $request->user()) {
            $followingIds = $request->user()->following()->pluck('following_id');
            $query->whereIn('user_id', $followingIds)->latest();
        } else {
            $query = match ($sort) {
                'top' => $query->orderByDesc('likes_count'),
                'trending' => $query->withCount('comments')->orderByDesc('comments_count')->orderByDesc('likes_count'),
                'oldest' => $query->oldest(),
                default => $query->latest(),
            };
        }

        $perPage = $request->get('per_page', 15);
        return QuoteResource::collection($query->paginate($perPage));
    }

    /**
     * Show a single quote.
     */
    public function show(Request $request, Quote $quote): QuoteResource
    {
        if ($quote->status !== 'approved' && (!$request->user() || (!$request->user()->isAdmin() && $request->user()->id !== $quote->user_id))) {
            abort(404, 'Quote not found or pending approval.');
        }

        $quote->load(['user', 'category', 'tags']);

        if ($request->user()) {
            $quote->load([
                'votes' => fn($q) => $q->where('user_id', $request->user()->id),
                'bookmarks' => fn($q) => $q->where('user_id', $request->user()->id),
            ]);
        }

        return new QuoteResource($quote);
    }

    /**
     * Create a new quote.
     */
    public function store(StoreQuoteRequest $request): JsonResponse
    {
        try {
            $quote = $request->user()->quotes()->create(array_merge(
                $request->validated(),
                ['status' => 'pending']
            ));

            // Handle tags
            if ($request->filled('tags')) {
                $tagIds = collect($request->tags)->map(function ($tagName) {
                    return Tag::firstOrCreate(
                        ['slug' => Str::slug($tagName)],
                        ['name' => $tagName]
                    )->id;
                });
                $quote->tags()->sync($tagIds);
            }

            // Award XP
            $request->user()->addXp(10);

            $request->user()->logActivity('create_quote', 'User created a new quote', $quote);

            $quote->load(['user', 'category', 'tags']);

            return response()->json([
                'message' => 'Quote created!',
                'quote' => new QuoteResource($quote),
            ], 201);
        } catch (\Exception $e) {
            Log::error('Create Quote Error: ' . $e->getMessage());
            return response()->json(['message' => 'Failed to create quote.'], 500);
        }
    }

    /**
     * Update an existing quote.
     */
    public function update(UpdateQuoteRequest $request, Quote $quote): JsonResponse
    {
        try {
            $data = $request->validated();

            // Jika bukan admin, status kembali ke pending untuk persetujuan ulang
            if (!$request->user()->isAdmin()) {
                $data['status'] = 'pending';
            }

            $quote->update($data);

            if ($request->filled('tags')) {
                $tagIds = collect($request->tags)->map(function ($tagName) {
                    return Tag::firstOrCreate(
                        ['slug' => Str::slug($tagName)],
                        ['name' => $tagName]
                    )->id;
                });
                $quote->tags()->sync($tagIds);
            }

            $request->user()->logActivity('update_quote', 'User updated a quote (status: ' . ($data['status'] ?? $quote->status) . ')', $quote);

            $quote->load(['user', 'category', 'tags']);

            return response()->json([
                'message' => $request->user()->isAdmin() ? 'Quote updated!' : 'Quote updated and waiting for admin approval!',
                'quote' => new QuoteResource($quote),
            ]);
        } catch (\Exception $e) {
            Log::error('Update Quote Error: ' . $e->getMessage());
            return response()->json(['message' => 'Failed to update quote.'], 500);
        }
    }

    /**
     * Delete a quote.
     */
    public function destroy(Request $request, Quote $quote): JsonResponse
    {
        try {
            if ($request->user()->id !== $quote->user_id && !$request->user()->isAdmin()) {
                return response()->json(['message' => 'Unauthorized.'], 403);
            }

            $request->user()->logActivity('delete_quote', 'User deleted a quote: ' . Str::limit($quote->content, 50));
            $quote->delete();

            return response()->json(['message' => 'Quote deleted.']);
        } catch (\Exception $e) {
            Log::error('Delete Quote Error: ' . $e->getMessage());
            return response()->json(['message' => 'Failed to delete quote.'], 500);
        }
    }

    /**
     * Get a random quote.
     */
    public function random(Request $request): QuoteResource
    {
        $quote = Quote::approved()->with(['user', 'category', 'tags'])->inRandomOrder()->firstOrFail();

        if ($request->user()) {
            $quote->load([
                'votes' => fn($q) => $q->where('user_id', $request->user()->id),
                'bookmarks' => fn($q) => $q->where('user_id', $request->user()->id),
            ]);
        }

        return new QuoteResource($quote);
    }

    /**
     * Get top quotes today.
     */
    public function topToday(Request $request): AnonymousResourceCollection
    {
        $query = Quote::approved()->with(['user', 'category', 'tags'])
            ->topToday()
            ->limit(10);

        if ($request->user()) {
            $query->with([
                'votes' => fn($q) => $q->where('user_id', $request->user()->id),
                'bookmarks' => fn($q) => $q->where('user_id', $request->user()->id),
            ]);
        }

        return QuoteResource::collection($query->get());
    }

    /**
     * Get quote of the day
     */
/**
 * Get quote of the day
 */
public function quoteOfDay(Request $request): JsonResponse
{
    try {
        // Cari quote yang ditandai sebagai quote of the day
        $quote = Quote::approved()
            ->with(['user', 'category', 'tags'])
            ->where('is_quote_of_day', true)
            ->latest()
            ->first();

        // Jika tidak ada, ambil quote dengan likes terbanyak
        if (!$quote) {
            $quote = Quote::approved()
                ->with(['user', 'category', 'tags'])
                ->orderByDesc('likes_count')
                ->first();
        }

        // Jika masih tidak ada, return null
        if (!$quote) {
            return response()->json(['quote' => null]);
        }

        // Load votes & bookmarks untuk user yang login
        if ($request->user()) {
            $quote->load([
                'votes' => fn($q) => $q->where('user_id', $request->user()->id),
                'bookmarks' => fn($q) => $q->where('user_id', $request->user()->id),
            ]);
        }

        return response()->json(['quote' => new QuoteResource($quote)]);
        
    } catch (\Exception $e) {
        Log::error('Quote of Day Error: ' . $e->getMessage());
        return response()->json(['quote' => null], 500);
    }
}

    public function trendingSongs(): JsonResponse
    {
        $songs = Quote::whereNotNull('song_title')
            ->where('status', 'approved')
            ->selectRaw('song_title, song_artist, count(*) as count')
            ->groupBy('song_title', 'song_artist')
            ->orderByDesc('count')
            ->limit(10)
            ->get();

        return response()->json(['data' => $songs]);
    }

        /**
         * Get all quotes for admin (including pending)
         */
}