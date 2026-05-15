<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Http\Resources\NotificationResource;
use App\Models\User;
use App\Notifications\MassNotification;

class NotificationController extends Controller
{
    public function index(Request $request)
    {
        $notifications = $request->user()->notifications()->paginate(15);
        return NotificationResource::collection($notifications);
    }

    public function unreadCount(Request $request)
    {
        return response()->json([
            'unread_count' => $request->user()->unreadNotifications()->count()
        ]);
    }

    public function markAsRead(Request $request, $id)
    {
        $notification = $request->user()->notifications()->findOrFail($id);
        $notification->markAsRead();

        return response()->json([
            'message' => 'Notification marked as read.',
            'unread_count' => $request->user()->unreadNotifications()->count()
        ]);
    }

    public function markAllAsRead(Request $request)
    {
        $request->user()->unreadNotifications->markAsRead();

        return response()->json([
            'message' => 'All notifications marked as read.',
            'unread_count' => 0
        ]);
    }

    /**
     * Send mass notification to ALL users (including admin)
     */
    public function sendMassNotification(Request $request)
    {
        $request->validate([
            'title' => 'required|string|max:100',
            'message' => 'required|string|max:500',
            'type' => 'required|in:info,success,warning,error'
        ]);

        // Get all users
        $users = User::all();
        
        // Send notification to all users
        foreach ($users as $user) {
            $user->notify(new MassNotification(
                $request->title,
                $request->message,
                $request->type
            ));
        }

        return response()->json([
            'message' => 'Mass notification sent successfully',
            'recipients' => $users->count()
        ]);
    }

    /**
     * Send test notification to admin only
     */
    public function sendTestNotification(Request $request)
    {
        $request->validate([
            'title' => 'required|string|max:100',
            'message' => 'required|string|max:500',
            'type' => 'required|in:info,success,warning,error'
        ]);

        $admin = $request->user();
        
        $admin->notify(new MassNotification(
            $request->title,
            $request->message,
            $request->type
        ));

        return response()->json([
            'message' => 'Test notification sent to admin'
        ]);
    }

    /**
     * OPTIONAL: Get notification history (for admin dashboard)
     * Ini method tambahan yang direkomendasikan
     */
    public function history(Request $request)
    {
        // Only admin can access notification history
        if ($request->user()->role !== 'admin') {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $notifications = $request->user()
            ->notifications()
            ->orderBy('created_at', 'desc')
            ->paginate($request->per_page ?? 20);

        return response()->json([
            'data' => $notifications->items(),
            'meta' => [
                'current_page' => $notifications->currentPage(),
                'last_page' => $notifications->lastPage(),
                'per_page' => $notifications->perPage(),
                'total' => $notifications->total()
            ]
        ]);
    }
}