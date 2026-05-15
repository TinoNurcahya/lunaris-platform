<?php

namespace App\Jobs;

use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use App\Models\Report;
use App\Models\Quote;
use Illuminate\Support\Facades\Log;

class ProcessReport implements ShouldQueue
{
    use Queueable;

    public $reportId;

    /**
     * Create a new job instance.
     */
    public function __construct($reportId)
    {
        $this->reportId = $reportId;
    }

    /**
     * Execute the job.
     */
    public function handle(): void
    {
        $report = Report::find($this->reportId);
        if (!$report) {
            return;
        }

        $quote = $report->quote;
        if (!$quote) {
            return;
        }

        // Count how many unresolved reports this quote has
        $reportCount = Report::where('quote_id', $quote->id)
            ->whereIn('status', ['pending', 'reviewed'])
            ->count();

        // Auto-hide the quote if it has 5 or more reports
        if ($reportCount >= 5 && $quote->status !== 'rejected') {
            $quote->status = 'pending'; // Change back to pending to hide it
            $quote->save();

            Log::warning("Quote ID {$quote->id} automatically hidden due to multiple reports.", [
                'report_count' => $reportCount,
                'quote_id' => $quote->id
            ]);
        }
    }
}
