<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class QuoteResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'user_id' => $this->user_id,
            'content' => $this->content,
            'status' => $this->status,
            'user' => new UserResource($this->whenLoaded('user')),
            'category' => $this->whenLoaded('category', fn() => [
                'id' => $this->category->id,
                'name' => $this->category->name,
                'slug' => $this->category->slug,
                'color' => $this->category->color,
                'icon' => $this->category->icon,
            ]),
            'tags' => TagResource::collection($this->whenLoaded('tags')),
            'likes_count' => $this->likes_count,
            'dislikes_count' => $this->dislikes_count,
            'comments_count' => $this->comments_count,
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
            
            // Additional fields for authenticated user
            'user_vote' => $this->when($request->user(), function() use ($request) {
                $vote = $this->votes->firstWhere('user_id', $request->user()->id);
                return $vote ? $vote->type : null;
            }),
            'is_bookmarked' => $this->when($request->user(), function() use ($request) {
                return $this->bookmarks->contains('user_id', $request->user()->id);
            }),
            
            // Song info
            'song_title' => $this->song_title,
            'song_artist' => $this->song_artist,
            'song_lyric_snippet' => $this->song_lyric_snippet,
            'spotify_url' => $this->spotify_url,
            'bg_color' => $this->bg_color,
        ];
    }
}