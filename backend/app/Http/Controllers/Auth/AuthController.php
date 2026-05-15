<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rules\Password;

class AuthController extends Controller
{
    public function register(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'username' => 'required|string|max:30|unique:users|alpha_dash',
            'email' => 'required|email|unique:users',
            'password' => ['required', 'confirmed', Password::min(8)],
        ]);

        $user = User::create([
            'name' => $validated['name'],
            'username' => $validated['username'],
            'email' => $validated['email'],
            'password' => Hash::make($validated['password']),
        ]);

        Auth::login($user);
        
        $token = $user->createToken('auth-token')->plainTextToken;
        $user->logActivity('register', 'User registered a new account');

        return response()->json([
            'message' => 'Registration successful!',
            'user' => new UserResource($user),
            'token' => $token,
        ], 201);
    }

    public function login(Request $request): JsonResponse
    {
        $request->validate([
            'email' => 'required|string',
            'password' => 'required',
        ]);

        $loginValue = $request->input('email');
        $field = filter_var($loginValue, FILTER_VALIDATE_EMAIL) ? 'email' : 'username';

        $credentials = [
            $field => $loginValue,
            'password' => $request->password,
        ];

        if (!Auth::attempt($credentials, $request->boolean('remember'))) {
            Log::warning('Failed login attempt for: ' . $loginValue);
            return response()->json([
                'message' => 'Invalid credentials.',
            ], 401);
        }

        $request->session()->regenerate();
        $user = Auth::user();
        
        $token = $user->createToken('auth-token')->plainTextToken;
        $user->logActivity('login', 'User logged in');

        return response()->json([
            'message' => 'Login successful!',
            'user' => new UserResource($user),
            'token' => $token,
        ]);
    }

    public function logout(Request $request): JsonResponse
    {
        Auth::guard('web')->logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return response()->json(['message' => 'Logged out.']);
    }

    public function me(Request $request): JsonResponse
    {
        $user = $request->user();

        if (!$user) {
            return response()->json(['user' => null]);
        }

        $user->loadCount(['quotes', 'followers', 'following']);

        return response()->json([
            'user' => new UserResource($user),
        ]);
    }

    public function updateProfile(Request $request): JsonResponse
    {
        try {
            $user = $request->user();

            $validated = $request->validate([
                'name' => 'sometimes|string|max:255',
                'username' => 'sometimes|string|max:30|alpha_dash|unique:users,username,' . $user->id,
                'bio' => 'nullable|string|max:500',
                'avatar' => 'nullable|image|mimes:jpg,jpeg,png,webp|max:2048',
            ]);

            if ($request->hasFile('avatar')) {
                // Hapus avatar lama jika ada
                if ($user->avatar_url && !Str::startsWith($user->avatar_url, 'http')) {
                    Storage::disk('public')->delete($user->avatar_url);
                }

                $path = $request->file('avatar')->store('avatars', 'public');
                $validated['avatar_url'] = $path;
                unset($validated['avatar']);
            }

            $user->update($validated);
            $user->logActivity('update_profile', 'User updated their profile');

            return response()->json([
                'message' => 'Profile updated successfully!',
                'user' => new UserResource($user->fresh()),
            ]);
        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json([
                'message' => 'Validation failed',
                'errors' => $e->errors()
            ], 422);
        } catch (\Exception $e) {
            Log::error('Update Profile Error: ' . $e->getMessage(), ['trace' => $e->getTraceAsString()]);
            return response()->json([
                'message' => 'An error occurred while updating profile.',
                'error' => $e->getMessage()
            ], 500);
        }
    }
}