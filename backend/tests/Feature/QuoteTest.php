<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class QuoteTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_can_create_quote(): void
    {
        $user = User::factory()->create();
        $category = Category::factory()->create(['name' => 'Test Cat', 'slug' => 'test-cat']);

        $response = $this->actingAs($user)->postJson('/api/quotes', [
            'content' => 'This is a test quote content that is long enough.',
            'category_id' => $category->id,
            'song_title' => 'Test Song',
        ]);

        $response->assertStatus(201)
                 ->assertJsonPath('quote.content', 'This is a test quote content that is long enough.');

        $this->assertDatabaseHas('quotes', [
            'content' => 'This is a test quote content that is long enough.',
            'song_title' => 'Test Song',
        ]);
    }
}

