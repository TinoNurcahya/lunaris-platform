<?php

namespace App\Console\Commands;

use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;
use App\Models\Quote;
use Carbon\Carbon;
use Illuminate\Support\Facades\Log;

#[Signature('quotes:calculate-qotd')]
#[Description('Calculate and set the Quote of the Day based on recent likes.')]
class CalculateDailyTopQuotes extends Command
{
    /**
     * Execute the console command.
     */
    public function handle()
    {
        $this->info('Starting Quote of the Day calculation...');

        // Reset previous quote of the day
        Quote::where('is_quote_of_day', true)->update(['is_quote_of_day' => false]);

        // Find the quote with most likes from the last 24 hours
        // OR the most liked quote overall if no recent quotes exist
        $yesterday = Carbon::now()->subDay();

        $topQuote = Quote::approved()
            ->where('created_at', '>=', $yesterday)
            ->orderByDesc('likes_count')
            ->first();

        // Fallback to all-time top if no quotes in last 24h
        if (!$topQuote) {
            $this->info('No quotes found in last 24h. Falling back to all-time top.');
            $topQuote = Quote::approved()
                ->orderByDesc('likes_count')
                ->first();
        }

        if ($topQuote) {
            $topQuote->is_quote_of_day = true;
            $topQuote->save();

            $this->info("Quote of the day set to Quote ID: {$topQuote->id}");
            Log::info("Quote of the Day calculated", ['quote_id' => $topQuote->id]);
        } else {
            $this->warn('No quotes available to set as Quote of the Day.');
            Log::warning('Failed to calculate Quote of the Day - no quotes available');
        }

        $this->info('Calculation complete.');
    }
}
