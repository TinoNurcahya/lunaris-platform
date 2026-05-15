<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreQuoteRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'content' => 'required|string|min:10|max:500',
            'category_id' => 'required|exists:categories,id',
            'song_title' => 'nullable|string|max:255',
            'song_artist' => 'nullable|string|max:255',
            'song_lyric_snippet' => 'nullable|string|max:500',
            'spotify_url' => 'nullable|url|max:500',
            'bg_color' => 'nullable|string|max:7',
            'tags' => 'nullable|array|max:5',
            'tags.*' => 'string|max:50',
        ];
    }

    public function messages(): array
    {
        return [
            'content.min' => 'Quote harus minimal 10 karakter.',
            'content.max' => 'Quote maksimal 500 karakter.',
            'tags.max' => 'Maksimal 5 tags.',
        ];
    }
}
