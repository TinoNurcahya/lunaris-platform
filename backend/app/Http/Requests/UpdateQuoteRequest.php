<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateQuoteRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->id === $this->route('quote')->user_id || $this->user()->isAdmin();
    }

    public function rules(): array
    {
        return [
            'content' => 'sometimes|string|min:10|max:500',
            'category_id' => 'sometimes|exists:categories,id',
            'song_title' => 'nullable|string|max:255',
            'song_artist' => 'nullable|string|max:255',
            'song_lyric_snippet' => 'nullable|string|max:500',
            'spotify_url' => 'nullable|url|max:500',
            'bg_color' => 'nullable|string|max:7',
            'tags' => 'nullable|array|max:5',
            'tags.*' => 'string|max:50',
            'status' => 'sometimes|string|in:pending,approved,rejected',
        ];
    }
}
