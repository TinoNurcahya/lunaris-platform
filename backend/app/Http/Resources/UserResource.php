<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Str;

class UserResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'username' => $this->username,
            'email' => $this->when($request->user()?->id === $this->id || $request->user()?->role === 'admin', $this->email),
            'avatar_url' => $this->avatar_url ? (Str::startsWith($this->avatar_url, 'http') ? $this->avatar_url : asset('storage/' . $this->avatar_url)) : null,
            'bio' => $this->bio,
            'xp' => $this->xp,
            'level' => $this->level,
            'role' => $this->role,
            'quotes_count' => $this->when($this->quotes_count !== null, $this->quotes_count),
            'followers_count' => $this->when($this->followers_count !== null, $this->followers_count),
            'following_count' => $this->when($this->following_count !== null, $this->following_count),
            'is_following' => $this->when($request->user() && $request->user()->id !== $this->id, function () use ($request) {
                if (isset($this->is_following)) {
                    return (bool) $this->is_following;
                }
                return $request->user()->following()->where('following_id', $this->id)->exists();
            }),
            'created_at' => $this->created_at->toISOString(),
        ];
    }
}
