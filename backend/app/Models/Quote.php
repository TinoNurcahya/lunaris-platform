<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Quote extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'category_id',
        'content',
        'song_title',
        'song_artist',
        'song_lyric_snippet',
        'spotify_url',
        'bg_color',
        'is_quote_of_day',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'is_quote_of_day' => 'boolean',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function tags(): BelongsToMany
    {
        return $this->belongsToMany(Tag::class);
    }

    public function votes(): HasMany
    {
        return $this->hasMany(Vote::class);
    }

    public function comments(): HasMany
    {
        return $this->hasMany(Comment::class)->orderByDesc('created_at');
    }

    public function bookmarks(): HasMany
    {
        return $this->hasMany(Bookmark::class);
    }

    public function reports(): HasMany
    {
        return $this->hasMany(Report::class);
    }

    /**
     * Scope: search quotes using MySQL FULLTEXT
     */
    public function scopeSearch($query, string $term)
    {
        $searchTerm = '%' . $term . '%';
        return $query->where(function ($q) use ($searchTerm) {
            $q->where('content', 'ilike', $searchTerm)
              ->orWhere('song_title', 'ilike', $searchTerm)
              ->orWhere('song_artist', 'ilike', $searchTerm)
              ->orWhere('song_lyric_snippet', 'ilike', $searchTerm);
        });
    }

    /**
     * Scope: only approved quotes (for public view)
     */
    public function scopeApproved($query)
    {
        return $query->where('status', 'approved');
    }

    /**
     * Scope: only pending quotes
     */
    public function scopePending($query)
    {
        return $query->where('status', 'pending');
    }

    /**
     * Scope: filter by category slug
     */
    public function scopeInCategory($query, string $slug)
    {
        return $query->whereHas('category', fn($q) => $q->where('slug', $slug));
    }

    /**
     * Scope: trending (most likes in last 24h)
     */
    public function scopeTrending($query)
    {
        return $query->where('created_at', '>=', now()->subDay())
                     ->orderByDesc('likes_count');
    }

    /**
     * Scope: top quotes today
     */
    public function scopeTopToday($query)
    {
        return $query->where('created_at', '>=', now()->startOfDay())
                     ->orderByDesc('likes_count');
    }

    /**
     * Scope: for admin - include all statuses (approved, pending, rejected)
     * Use this for admin dashboard instead of approved()
     */
    public function scopeForAdmin($query)
    {
        return $query->withTrashed();
    }
}