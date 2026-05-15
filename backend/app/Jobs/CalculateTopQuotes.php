<?php

namespace App\Jobs;

use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use App\Models\Quote;
use Illuminate\Support\Facades\Cache;

class CalculateTopQuotes implements ShouldQueue
{
    use Queueable;

    /**
     * Create a new job instance.
     */
    public function __construct()
    {
        //
    }

    /**
     * Execute the job.
     */
    public function handle(): void
    {
        // Calculate the top quotes based on likes and cache them for 1 hour
        $topQuotes = Quote::approved()
            ->with(['user', 'category', 'tags'])
            ->topToday()
            ->limit(20)
            ->get();

        Cache::put('top_quotes_today', $topQuotes, now()->addHour());
    }
}
