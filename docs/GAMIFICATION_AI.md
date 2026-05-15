# 🧠 Gamification & AI Architecture — Lunaris

Dokumen ini menjelaskan logika di balik sistem gamifikasi dan arsitektur kecerdasan buatan yang menggerakkan platform Lunaris.

---

## 🎮 Sistem Gamifikasi (XP & Leveling)

Lunaris menggunakan sistem **Dynamic Experience Points (DXP)** untuk mendorong interaksi berkualitas.

### 1. Rumus XP
XP diberikan berdasarkan bobot aktivitas berikut:

| Aktivitas | XP | Logika / Limit |
| :--- | :--- | :--- |
| **Create Quote** | `+50` | Maksimal 3 kali per hari untuk mencegah spam. |
| **Receive Upvote** | `+10` | Diberikan kepada pembuat kutipan saat orang lain memberikan upvote. |
| **Comment** | `+5` | Diberikan untuk diskusi di kolom komentar. |
| **Spotify Match** | `+15` | Bonus XP jika kutipan berhasil dipasangkan dengan lagu Spotify. |

### 2. Algoritma Leveling
Level pengguna dihitung menggunakan rumus pertumbuhan progresif:
`XP_Next_Level = Base_XP * (Level ^ 1.5)`

*   **Level 1-10**: Pendatang Baru (Newbie)
*   **Level 11-30**: Inspirator (Inspirer)
*   **Level 31-50**: Maestro Kutipan (Quote Maestro)
*   **Level 50+**: Lunaris Legend

---

## 🤖 Sistem Rekomendasi AI (Roadmap)

Untuk memberikan pengalaman yang personal, Lunaris mengadopsi pendekatan **Hybrid Recommender System**.

### 1. Content-Based Filtering (CBF)
Sistem menganalisis metadata dari kutipan yang disukai pengguna:
*   **Kategori**: (Inspirasi, Galau, Motivasi, dsb.)
*   **Mood Musik**: Menganalisis fitur audio Spotify (valence, energy, danceability) dari lagu yang dipasangkan.
*   **Teknologi**: Menggunakan **Natural Language Processing (NLP)** untuk menentukan kemiripan semantik antar teks.

### 2. Collaborative Filtering (CF)
Sistem melihat pola interaksi antar pengguna:
*   "Pengguna yang menyukai kutipan A juga menyukai kutipan B."
*   Menggunakan matriks kemiripan untuk menemukan pengguna dengan selera serupa.

### 3. Arsitektur Teknis
*   **Engine**: Rubix ML (PHP) atau Integrasi Python (FastAPI + Scikit-Learn).
*   **Vector Database**: Menggunakan PGVector (PostgreSQL) untuk pencarian kemiripan vektor secara efisien.

---

## 📈 Dashboard Analitik Admin
Admin dapat memantau:
*   **XP Distribution**: Grafik sebaran level pengguna untuk melihat tingkat keterlibatan.
*   **Hot Topics**: Kategori atau lagu Spotify yang paling banyak digunakan sebagai inspirasi.
*   **User Retention**: Analisis seberapa sering pengguna kembali setelah mendapatkan milestone level tertentu.
