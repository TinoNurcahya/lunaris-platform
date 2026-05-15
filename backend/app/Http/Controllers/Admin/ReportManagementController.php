<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Report;
use App\Models\Quote;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class ReportManagementController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $status = $request->get('status', 'pending');
        
        $reports = Report::with(['reporter:id,name,username', 'quote.user:id,name'])
            ->where('status', $status)
            ->latest()
            ->paginate(20);

        return response()->json(['data' => $reports]);
    }

    public function update(Request $request, Report $report): JsonResponse
    {
        $validated = $request->validate([
            'status' => 'required|in:reviewed,resolved,dismissed',
            'action' => 'nullable|in:delete_quote,warn_user,ban_user',
        ]);

        $report->update(['status' => $validated['status']]);

        // Take action if resolved
        if ($validated['status'] === 'resolved' && !empty($validated['action'])) {
            if ($validated['action'] === 'delete_quote') {
                $report->quote()->delete();
            }
            // More actions can be implemented here (warn_user, ban_user)
        }

        return response()->json(['message' => 'Report updated.', 'report' => $report]);
    }
}
