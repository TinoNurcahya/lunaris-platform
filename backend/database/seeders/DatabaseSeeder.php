<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Quote;
use App\Models\Tag;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // Create admin user
        $admin = User::create([
            'name' => 'Admin Lunaris',
            'username' => 'admin',
            'email' => 'admin@lunaris.app',
            'password' => Hash::make('password'),
            'role' => 'admin',
            'bio' => 'Platform administrator',
        ]);

        // Create demo users
        $users = collect();
        $userNames = [
            ['name' => 'Raka Mahardika', 'username' => 'raka'],
            ['name' => 'Aisyah Putri', 'username' => 'aisyah'],
            ['name' => 'Dimas Prasetyo', 'username' => 'dimas'],
            ['name' => 'Luna Sari', 'username' => 'luna'],
            ['name' => 'Fajar Nugraha', 'username' => 'fajar'],
        ];

        foreach ($userNames as $u) {
            $users->push(User::create([
                'name' => $u['name'],
                'username' => $u['username'],
                'email' => $u['username'] . '@example.com',
                'password' => Hash::make('password'),
                'bio' => 'Pencinta kata-kata dan musik 🎵',
            ]));
        }

        // Create categories
        $categories = [
            ['name' => 'Motivasi', 'slug' => 'motivasi', 'icon' => '🔥', 'color' => '#f59e0b'],
            ['name' => 'Cinta', 'slug' => 'cinta', 'icon' => '❤️', 'color' => '#ef4444'],
            ['name' => 'Persahabatan', 'slug' => 'persahabatan', 'icon' => '🤝', 'color' => '#3b82f6'],
            ['name' => 'Kehidupan', 'slug' => 'kehidupan', 'icon' => '🌱', 'color' => '#22c55e'],
            ['name' => 'Kesedihan', 'slug' => 'kesedihan', 'icon' => '🌧️', 'color' => '#6366f1'],
            ['name' => 'Harapan', 'slug' => 'harapan', 'icon' => '✨', 'color' => '#a855f7'],
            ['name' => 'Kerinduan', 'slug' => 'kerinduan', 'icon' => '🌙', 'color' => '#ec4899'],
            ['name' => 'Filosofi', 'slug' => 'filosofi', 'icon' => '🧠', 'color' => '#14b8a6'],
        ];

        foreach ($categories as $cat) {
            Category::create($cat);
        }

        // Create tags
        $tagNames = ['#malam', '#hujan', '#rindu', '#semangat', '#patah-hati', '#bahagia', '#puisi', '#indie', '#galau', '#healing'];
        $tags = collect();
        foreach ($tagNames as $t) {
            $tags->push(Tag::create([
                'name' => $t,
                'slug' => str_replace('#', '', $t),
            ]));
        }

        // Create demo quotes
        $quotes = [
            [
                'content' => 'Kadang kita harus kehilangan untuk mengerti arti memiliki. Dan kadang, kita harus jatuh untuk belajar terbang.',
                'category_id' => 1,
                'song_title' => 'Seperti Yang Kau Minta',
                'song_artist' => 'Chrisye',
                'song_lyric_snippet' => 'Seperti yang kau minta, ku kan pergi menjauh...',
                'bg_color' => '#1a1a2e',
            ],
            [
                'content' => 'Cinta bukan tentang memiliki, tapi tentang merelakan seseorang bahagia meski bukan denganmu.',
                'category_id' => 2,
                'song_title' => 'Berdua Saja',
                'song_artist' => 'Payung Teduh',
                'song_lyric_snippet' => 'Kau dan aku, berdua saja, menyusuri waktu yang tersisa...',
                'bg_color' => '#16213e',
            ],
            [
                'content' => 'Kita tidak perlu menjadi sempurna untuk memulai. Kita hanya perlu memulai untuk menjadi lebih baik.',
                'category_id' => 1,
                'song_title' => 'Ruang Sendiri',
                'song_artist' => 'Tulus',
                'song_lyric_snippet' => 'Beri aku ruang untuk sendiri, untuk mengerti diriku lagi...',
                'bg_color' => '#0f3460',
            ],
            [
                'content' => 'Sahabat sejati bukan yang hadir saat kau bersinar, tapi yang tetap di sisimu saat dunia membelakangimu.',
                'category_id' => 3,
                'song_title' => 'Kawan',
                'song_artist' => 'Fourtwnty',
                'song_lyric_snippet' => 'Kawan, jangan bersedih, ku di sini selalu...',
                'bg_color' => '#1a1a2e',
            ],
            [
                'content' => 'Hujan turun bukan untuk menghancurkan, tapi untuk menumbuhkan. Begitu juga air mata.',
                'category_id' => 5,
                'song_title' => 'Hujan di Balik Jendela',
                'song_artist' => 'Banda Neira',
                'song_lyric_snippet' => 'Hujan pun turun membasahi, rindu yang tak pernah mati...',
                'bg_color' => '#16213e',
            ],
            [
                'content' => 'Setiap matahari terbit adalah pengingat: kamu masih diberi kesempatan untuk memulai lagi.',
                'category_id' => 6,
                'song_title' => 'Sunrise',
                'song_artist' => 'Nadin Amizah',
                'song_lyric_snippet' => 'Dan mentari pagi, menyapa hati yang perih...',
                'bg_color' => '#0f3460',
            ],
            [
                'content' => 'Rindu itu seperti lagu yang terus berputar di kepala — semakin kau coba lupakan, semakin keras ia berbunyi.',
                'category_id' => 7,
                'song_title' => 'Rinduku',
                'song_artist' => 'Fiersa Besari',
                'song_lyric_snippet' => 'Rinduku padamu tak pernah berkurang, walau jarak memisahkan...',
                'bg_color' => '#1a1a2e',
            ],
            [
                'content' => 'Hidup ini seperti menulis puisi — tidak semua baris harus indah, yang penting keseluruhan ceritanya bermakna.',
                'category_id' => 8,
                'song_title' => 'Filosofi dan Logika',
                'song_artist' => 'Glenn Fredly',
                'song_lyric_snippet' => 'Tak perlu kata yang muluk, cukup hati yang tulus...',
                'bg_color' => '#16213e',
            ],
            [
                'content' => 'Jangan biarkan ketakutanmu lebih besar dari mimpimu. Karena mimpi adalah peta, dan keberanian adalah langkahnya.',
                'category_id' => 1,
                'song_title' => 'Kita Bisa',
                'song_artist' => 'RAN',
                'song_lyric_snippet' => 'Kita bisa, asal kita mau mencoba...',
                'bg_color' => '#0f3460',
            ],
            [
                'content' => 'Ada keindahan dalam kesunyian — di sanalah kita mendengar suara hati yang selama ini teredam.',
                'category_id' => 4,
                'song_title' => 'Monolog',
                'song_artist' => 'Pamungkas',
                'song_lyric_snippet' => 'To you, I give my heart, my soul, my everything...',
                'bg_color' => '#1a1a2e',
            ],
            [
                'content' => 'Jangan bandingkan bab satu-mu dengan bab dua puluh orang lain. Setiap orang punya timeline sendiri.',
                'category_id' => 1,
                'song_title' => 'Dirgahayu',
                'song_artist' => 'Hivi!',
                'song_lyric_snippet' => 'Biarkan waktu yang bicara, tentang kita...',
                'bg_color' => '#16213e',
            ],
            [
                'content' => 'Patah hati bukan akhir dunia. Itu hanya akhir dari satu bab, dan halaman berikutnya menunggumu.',
                'category_id' => 5,
                'song_title' => 'Takkan Ada Cinta Yang Lain',
                'song_artist' => 'Dewa 19',
                'song_lyric_snippet' => 'Takkan ada cinta yang lain, selain cintamu di hatiku...',
                'bg_color' => '#0f3460',
            ],
        ];

        foreach ($quotes as $i => $q) {
            $user = $users[$i % $users->count()];
            $quote = Quote::create(array_merge($q, [
                'user_id' => $user->id,
                'likes_count' => rand(5, 100),
                'dislikes_count' => rand(0, 5),
                'comments_count' => rand(0, 15),
            ]));

            // Attach random tags
            $quote->tags()->attach($tags->random(rand(1, 3))->pluck('id'));
        }

        // Set first quote as quote of the day
        Quote::first()->update(['is_quote_of_day' => true]);
    }
}
