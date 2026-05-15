<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class UserManagementController extends Controller
{
    public function index(Request $request)
    {
        $query = User::query();
        
        if ($request->search) {
            $query->where('name', 'ilike', "%{$request->search}%")
                  ->orWhere('username', 'ilike', "%{$request->search}%")
                  ->orWhere('email', 'ilike', "%{$request->search}%");
        }
        
        if ($request->role && $request->role !== 'all') {
            $query->where('role', $request->role);
        }
        
        if ($request->status === 'banned') {
            $query->where('is_banned', true);
        } elseif ($request->status === 'active') {
            $query->where('is_banned', false);
        }
        
        $users = $query->paginate($request->per_page ?? 10);
        
        return UserResource::collection($users);
    }
    
    public function show($id)
    {
        $user = User::findOrFail($id);
        return new UserResource($user);
    }
    
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'username' => 'required|string|max:30|alpha_dash|unique:users',
            'email' => 'required|email|unique:users',
            'password' => 'required|string|min:8',
            'role' => 'sometimes|in:user,admin',
            'avatar' => 'nullable|image|mimes:jpg,jpeg,png,webp|max:2048',
        ]);

        if ($request->hasFile('avatar')) {
            $path = $request->file('avatar')->store('avatars', 'public');
            $validated['avatar_url'] = $path;
            unset($validated['avatar']);
        }

        $validated['password'] = Hash::make($validated['password']);
        
        $user = User::create($validated);

        return response()->json([
            'message' => 'User created successfully',
            'user' => new UserResource($user)
        ], 201);
    }
    
    public function updateRole(Request $request, $id)
    {
        $request->validate(['role' => 'required|in:user,admin']);
        
        $user = User::findOrFail($id);
        $user->role = $request->role;
        $user->save();
        
        return response()->json(['message' => 'User role updated']);
    }
    
    public function ban(Request $request, $id)
    {
        $request->validate(['is_banned' => 'required|boolean']);
        
        $user = User::findOrFail($id);
        $user->is_banned = $request->is_banned;
        $user->save();
        
        return response()->json(['message' => $request->is_banned ? 'User banned' : 'User unbanned']);
    }
    
    public function update(Request $request, $id)
    {
        try {
            $user = User::findOrFail($id);
            
            $validated = $request->validate([
                'name' => 'sometimes|string|max:255',
                'username' => 'sometimes|string|max:30|alpha_dash|unique:users,username,' . $user->id,
                'bio' => 'nullable|string|max:500',
                'avatar' => 'nullable|image|mimes:jpg,jpeg,png,webp|max:2048',
            ]);
            
            if ($request->hasFile('avatar')) {
                // Hapus avatar lama jika ada
                if ($user->avatar_url && !Str::startsWith($user->avatar_url, 'http')) {
                    \Illuminate\Support\Facades\Storage::disk('public')->delete($user->avatar_url);
                }

                $path = $request->file('avatar')->store('avatars', 'public');
                $validated['avatar_url'] = $path;
                unset($validated['avatar']);
            }
            
            $user->update($validated);
            
            return response()->json([
                'message' => 'User profile updated successfully',
                'user' => new UserResource($user->fresh())
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Error updating user',
                'error' => $e->getMessage(),
                'file' => $e->getFile(),
                'line' => $e->getLine()
            ], 500);
        }
    }

    public function destroy($id)
    {
        $user = User::findOrFail($id);
        $user->delete();
        
        return response()->json(['message' => 'User deleted']);
    }
}