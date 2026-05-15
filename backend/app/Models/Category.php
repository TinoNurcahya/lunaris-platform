<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Category extends Model
{
    use HasFactory;

    protected $fillable = ['name', 'slug', 'icon', 'color'];

    public function quotes(): HasMany
    {
        return $this->hasMany(Quote::class);
    }

    // Tambahkan relasi khusus untuk quote yang sudah approved
    public function approvedQuotes(): HasMany
    {
        return $this->hasMany(Quote::class)->where('status', 'approved');
    }

    // Hitung hanya quote yang approved
    public function getApprovedQuotesCountAttribute()
    {
        return $this->approvedQuotes()->count();
    }
}