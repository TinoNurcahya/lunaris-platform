<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreReportRequest;
use App\Models\Quote;
use App\Models\Report;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ReportController extends Controller
{
    public function store(StoreReportRequest $request, Quote $quote): JsonResponse
    {
        $exists = Report::where('reporter_id', $request->user()->id)
            ->where('quote_id', $quote->id)
            ->exists();

        if ($exists) {
            return response()->json(['message' => 'You already reported this quote.'], 409);
        }

        Report::create([
            'reporter_id' => $request->user()->id,
            'quote_id' => $quote->id,
            'reason' => $request->validated('reason'),
            'description' => $request->validated('description'),
        ]);

        return response()->json(['message' => 'Report submitted. Thank you.'], 201);
    }
}
