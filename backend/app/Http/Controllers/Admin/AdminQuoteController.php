<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\QuoteResource;
use App\Models\Quote;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class AdminQuoteController extends Controller
{
    /**
     * List quotes for admin with status filter.
     * IMPORTANT: JANGAN gunakan scope approved() di sini!
     */
    public function index(Request $request)
{
    // Ubah default ke 'all' supaya kalau pertama buka, semua data langsung muncul
    // Atau tetap 'pending' jika kamu ingin admin fokus ke tugas moderasi dulu
    $status = $request->get('status', 'all'); 
    
    $query = Quote::with(['user', 'category']);
    
    // Filter berdasarkan status
    // Kita tambahkan check filled() supaya kalau frontend kirim string kosong tetap dianggap 'all'
    if ($request->filled('status') && $status !== 'all') {
        $query->where('status', $status);
    }
    
    // Search yang lebih cerdas (cari di konten dan nama user)
    if ($request->filled('search')) {
        $query->where(function($q) use ($request) {
            $q->where('content', 'ilike', '%' . $request->search . '%')
              ->orWhereHas('user', function($u) use ($request) {
                  $u->where('name', 'ilike', '%' . $request->search . '%');
              });
        });
    }
    
    $query->latest();
    
    $quotes = $query->paginate($request->get('per_page', 20));

    return QuoteResource::collection($quotes);
}

    /**
     * Update quote status (approve/reject).
     */
    public function updateStatus(Request $request, Quote $quote): JsonResponse
    {
        $validated = $request->validate([
            'status' => 'required|in:approved,rejected',
        ]);

        try {
            $quote->update(['status' => $validated['status']]);
            
            return response()->json([
                'message' => "Quote {$validated['status']} successfully.",
                'quote' => new QuoteResource($quote->load(['user', 'category'])),
            ]);
        } catch (\Exception $e) {
            Log::error('Admin Status Update Error: ' . $e->getMessage());
            return response()->json(['message' => 'Failed to update status.'], 500);
        }
    }

    /**
     * Delete quote (admin only)
     */
    public function destroy(Quote $quote): JsonResponse
    {
        try {
            $quote->delete();
            
            return response()->json([
                'message' => 'Quote deleted successfully.'
            ]);
        } catch (\Exception $e) {
            Log::error('Admin Delete Quote Error: ' . $e->getMessage());
            return response()->json(['message' => 'Failed to delete quote.'], 500);
        }
    }

    /**
     * Get single quote detail for admin
     */
    public function show(Quote $quote): QuoteResource
    {
        return new QuoteResource($quote->load(['user', 'category', 'tags']));
    }
}