<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;

class ImportOldData extends Command
{
    protected $signature = 'import:old-data {--fresh : Truncate all target tables before importing}';

    protected $description = 'Import all data from old MySQL (Aiven) to PostgreSQL (Supabase)';

    /** Tables with FK dependencies — order matters! */
    private array $tableOrder = [
        'categories',
        'users',
        'tags',
        'quotes',
        'quote_tag',
        'votes',
        'comments',
        'bookmarks',
        'reports',
        'follows',
        'activity_logs',
    ];

    public function handle(): int
    {
        $this->info('🚀 Starting data migration: MySQL (Aiven) → PostgreSQL (Supabase)');
        $this->newLine();

        // Test old DB connection first
        try {
            DB::connection('mysql_old')->getPdo();
            $this->info('✅ Connected to old MySQL database.');
        } catch (\Exception $e) {
            $this->error('❌ Cannot connect to old MySQL: ' . $e->getMessage());
            return self::FAILURE;
        }

        // Optionally truncate all tables first (reverse order for FK safety)
        if ($this->option('fresh')) {
            $this->warn('⚠️  --fresh flag set. Truncating all tables...');
            DB::statement('SET session_replication_role = replica;'); // Disable FK checks in PG
            foreach (array_reverse($this->tableOrder) as $table) {
                DB::table($table)->truncate();
                $this->line("  Truncated: {$table}");
            }
            DB::statement('SET session_replication_role = DEFAULT;');
            $this->newLine();
        }

        // Disable FK checks in PostgreSQL during import
        DB::statement('SET session_replication_role = replica;');

        $totalImported = 0;

        try {
            $totalImported += $this->importCategories();
            $totalImported += $this->importUsers();
            $totalImported += $this->importTags();
            $totalImported += $this->importQuotes();
            $totalImported += $this->importQuoteTags();
            $totalImported += $this->importVotes();
            $totalImported += $this->importComments();
            $totalImported += $this->importBookmarks();
            $totalImported += $this->importReports();
            $totalImported += $this->importFollows();
            $totalImported += $this->importActivityLogs();
        } catch (\Exception $e) {
            DB::statement('SET session_replication_role = DEFAULT;');
            $this->error('❌ Import failed: ' . $e->getMessage());
            $this->error($e->getTraceAsString());
            return self::FAILURE;
        }

        // Re-enable FK checks
        DB::statement('SET session_replication_role = DEFAULT;');

        // Sync PostgreSQL sequences so auto-increment doesn't conflict
        $this->newLine();
        $this->info('🔧 Syncing PostgreSQL sequences...');
        $this->syncSequences();

        $this->newLine();
        $this->info("✅ Migration complete! Total rows imported: {$totalImported}");

        return self::SUCCESS;
    }

    // -------------------------------------------------------------------------

    private function importCategories(): int
    {
        $this->info('📦 Importing: categories');
        $rows = DB::connection('mysql_old')->table('categories')->get();
        $count = 0;

        foreach ($rows as $row) {
            DB::table('categories')->updateOrInsert(
                ['id' => $row->id],
                [
                    'id'         => $row->id,
                    'name'       => $row->name,
                    'slug'       => $row->slug,
                    'icon'       => $row->icon ?? '📝',
                    'color'      => $row->color ?? '#8b5cf6',
                    'created_at' => $row->created_at,
                    'updated_at' => $row->updated_at,
                ]
            );
            $count++;
        }

        $this->line("  → {$count} categories imported.");
        return $count;
    }

    private function importUsers(): int
    {
        $this->info('📦 Importing: users');
        $rows = DB::connection('mysql_old')->table('users')->get();
        $count = 0;

        foreach ($rows as $row) {
            DB::table('users')->updateOrInsert(
                ['id' => $row->id],
                [
                    'id'                => $row->id,
                    'name'              => $row->name,
                    'username'          => $row->username ?? $row->name,
                    'email'             => $row->email,
                    'email_verified_at' => $row->email_verified_at ?? null,
                    'password'          => $row->password,
                    'avatar_url'        => $row->avatar_url ?? null,
                    'bio'               => $row->bio ?? null,
                    'xp'                => $row->xp ?? 0,
                    'level'             => $row->level ?? 1,
                    'role'              => $row->role ?? 'user',
                    'google_id'         => $row->google_id ?? null,
                    'remember_token'    => $row->remember_token ?? null,
                    'created_at'        => $row->created_at,
                    'updated_at'        => $row->updated_at,
                ]
            );
            $count++;
        }

        $this->line("  → {$count} users imported.");
        return $count;
    }

    private function importTags(): int
    {
        $this->info('📦 Importing: tags');
        $rows = DB::connection('mysql_old')->table('tags')->get();
        $count = 0;

        foreach ($rows as $row) {
            DB::table('tags')->updateOrInsert(
                ['id' => $row->id],
                [
                    'id'         => $row->id,
                    'name'       => $row->name,
                    'slug'       => $row->slug,
                    'created_at' => $row->created_at,
                    'updated_at' => $row->updated_at,
                ]
            );
            $count++;
        }

        $this->line("  → {$count} tags imported.");
        return $count;
    }

    private function importQuotes(): int
    {
        $this->info('📦 Importing: quotes');
        $rows = DB::connection('mysql_old')->table('quotes')->get();
        $count = 0;

        foreach ($rows as $row) {
            DB::table('quotes')->updateOrInsert(
                ['id' => $row->id],
                [
                    'id'                  => $row->id,
                    'user_id'             => $row->user_id,
                    'category_id'         => $row->category_id,
                    'content'             => $row->content,
                    'song_title'          => $row->song_title ?? null,
                    'song_artist'         => $row->song_artist ?? null,
                    'song_lyric_snippet'  => $row->song_lyric_snippet ?? null,
                    'spotify_url'         => $row->spotify_url ?? null,
                    'bg_color'            => $row->bg_color ?? '#1a1a2e',
                    'likes_count'         => $row->likes_count ?? 0,
                    'dislikes_count'      => $row->dislikes_count ?? 0,
                    'comments_count'      => $row->comments_count ?? 0,
                    'is_quote_of_day'     => $row->is_quote_of_day ?? false,
                    'status'              => $row->status ?? 'approved',
                    'created_at'          => $row->created_at,
                    'updated_at'          => $row->updated_at,
                ]
            );
            $count++;
        }

        $this->line("  → {$count} quotes imported.");
        return $count;
    }

    private function importQuoteTags(): int
    {
        $this->info('📦 Importing: quote_tag (pivot)');
        $rows = DB::connection('mysql_old')->table('quote_tag')->get();
        $count = 0;

        foreach ($rows as $row) {
            DB::table('quote_tag')->updateOrInsert(
                ['quote_id' => $row->quote_id, 'tag_id' => $row->tag_id],
                [
                    'quote_id' => $row->quote_id,
                    'tag_id'   => $row->tag_id,
                ]
            );
            $count++;
        }

        $this->line("  → {$count} quote_tag pivots imported.");
        return $count;
    }

    private function importVotes(): int
    {
        $this->info('📦 Importing: votes');
        $rows = DB::connection('mysql_old')->table('votes')->get();
        $count = 0;

        foreach ($rows as $row) {
            DB::table('votes')->updateOrInsert(
                ['id' => $row->id],
                [
                    'id'         => $row->id,
                    'user_id'    => $row->user_id,
                    'quote_id'   => $row->quote_id,
                    'type'       => $row->type,
                    'created_at' => $row->created_at,
                    'updated_at' => $row->updated_at,
                ]
            );
            $count++;
        }

        $this->line("  → {$count} votes imported.");
        return $count;
    }

    private function importComments(): int
    {
        $this->info('📦 Importing: comments');
        $rows = DB::connection('mysql_old')->table('comments')->get();
        $count = 0;

        foreach ($rows as $row) {
            DB::table('comments')->updateOrInsert(
                ['id' => $row->id],
                [
                    'id'         => $row->id,
                    'user_id'    => $row->user_id,
                    'quote_id'   => $row->quote_id,
                    'content'    => $row->content,
                    'created_at' => $row->created_at,
                    'updated_at' => $row->updated_at,
                ]
            );
            $count++;
        }

        $this->line("  → {$count} comments imported.");
        return $count;
    }

    private function importBookmarks(): int
    {
        $this->info('📦 Importing: bookmarks');
        $rows = DB::connection('mysql_old')->table('bookmarks')->get();
        $count = 0;

        foreach ($rows as $row) {
            DB::table('bookmarks')->updateOrInsert(
                ['id' => $row->id],
                [
                    'id'         => $row->id,
                    'user_id'    => $row->user_id,
                    'quote_id'   => $row->quote_id,
                    'created_at' => $row->created_at,
                    'updated_at' => $row->updated_at,
                ]
            );
            $count++;
        }

        $this->line("  → {$count} bookmarks imported.");
        return $count;
    }

    private function importReports(): int
    {
        $this->info('📦 Importing: reports');
        $rows = DB::connection('mysql_old')->table('reports')->get();
        $count = 0;

        foreach ($rows as $row) {
            DB::table('reports')->updateOrInsert(
                ['id' => $row->id],
                [
                    'id'          => $row->id,
                    'reporter_id' => $row->reporter_id,
                    'quote_id'    => $row->quote_id,
                    'reason'      => $row->reason,
                    'description' => $row->description ?? null,
                    'status'      => $row->status ?? 'pending',
                    'created_at'  => $row->created_at,
                    'updated_at'  => $row->updated_at,
                ]
            );
            $count++;
        }

        $this->line("  → {$count} reports imported.");
        return $count;
    }

    private function importFollows(): int
    {
        $this->info('📦 Importing: follows');
        $rows = DB::connection('mysql_old')->table('follows')->get();
        $count = 0;

        foreach ($rows as $row) {
            DB::table('follows')->updateOrInsert(
                ['id' => $row->id],
                [
                    'id'           => $row->id,
                    'follower_id'  => $row->follower_id,
                    'following_id' => $row->following_id,
                    'created_at'   => $row->created_at,
                    'updated_at'   => $row->updated_at,
                ]
            );
            $count++;
        }

        $this->line("  → {$count} follows imported.");
        return $count;
    }

    private function importActivityLogs(): int
    {
        $this->info('📦 Importing: activity_logs');

        // activity_logs may not exist in old DB, skip gracefully
        try {
            $rows = DB::connection('mysql_old')->table('activity_logs')->get();
        } catch (\Exception $e) {
            $this->warn('  ⚠️  activity_logs table not found in old DB, skipping.');
            return 0;
        }

        $count = 0;

        foreach ($rows as $row) {
            DB::table('activity_logs')->updateOrInsert(
                ['id' => $row->id],
                [
                    'id'           => $row->id,
                    'user_id'      => $row->user_id,
                    'action'       => $row->action,
                    'description'  => $row->description ?? null,
                    'subject_type' => $row->subject_type ?? null,
                    'subject_id'   => $row->subject_id ?? null,
                    'created_at'   => $row->created_at,
                    'updated_at'   => $row->updated_at,
                ]
            );
            $count++;
        }

        $this->line("  → {$count} activity_logs imported.");
        return $count;
    }

    /**
     * After inserting rows with explicit IDs, PostgreSQL sequences
     * need to be reset so future auto-increment doesn't clash.
     */
    private function syncSequences(): void
    {
        $tables = ['categories', 'users', 'tags', 'quotes', 'votes', 'comments', 'bookmarks', 'reports', 'follows', 'activity_logs'];

        foreach ($tables as $table) {
            try {
                DB::statement("SELECT setval(pg_get_serial_sequence('{$table}', 'id'), COALESCE((SELECT MAX(id) FROM {$table}), 1))");
                $this->line("  ✔ Sequence synced: {$table}");
            } catch (\Exception $e) {
                $this->warn("  ⚠️  Could not sync sequence for {$table}: " . $e->getMessage());
            }
        }
    }
}