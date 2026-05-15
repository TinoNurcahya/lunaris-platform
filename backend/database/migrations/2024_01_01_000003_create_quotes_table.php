<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('quotes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('category_id')->constrained();
            $table->text('content');
            $table->string('song_title')->nullable();
            $table->string('song_artist')->nullable();
            $table->text('song_lyric_snippet')->nullable();
            $table->string('spotify_url')->nullable();
            $table->string('bg_color')->default('#1a1a2e');
            $table->integer('likes_count')->default(0);
            $table->integer('dislikes_count')->default(0);
            $table->integer('comments_count')->default(0);
            $table->boolean('is_quote_of_day')->default(false);
            $table->timestamps();

            $table->index('created_at');
            $table->index('likes_count');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('quotes');
    }
};
