# 🔌 API Documentation — Lunaris

Halaman ini menyediakan panduan singkat mengenai endpoint API utama yang tersedia di Lunaris. Semua request harus menyertakan header `Accept: application/json`.

---

## 🔐 Autentikasi (Sanctum)

Lunaris menggunakan **Laravel Sanctum** untuk autentikasi berbasis cookie (SPA) atau Bearer Token.

| Method | Endpoint | Deskripsi |
| :--- | :--- | :--- |
| `POST` | `/api/login` | Melakukan login dan mendapatkan session. |
| `POST` | `/api/register` | Mendaftarkan pengguna baru. |
| `POST` | `/api/logout` | Menghapus session aktif. |

---

## 📝 Quotes (Kutipan)

| Method | Endpoint | Deskripsi | Auth |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/quotes` | Mengambil daftar kutipan terbaru (Paginated). | No |
| `POST` | `/api/quotes` | Membuat kutipan baru. | Yes |
| `GET` | `/api/quotes/{id}` | Detail kutipan tertentu. | No |
| `PATCH` | `/api/quotes/{id}` | Memperbarui kutipan (Owner only). | Yes |
| `DELETE` | `/api/quotes/{id}` | Menghapus kutipan (Owner only). | Yes |

---

## 🎵 Spotify Integration

| Method | Endpoint | Deskripsi |
| :--- | :--- | :--- |
| `GET` | `/api/spotify/search` | Mencari lagu berdasarkan query string. |
| `GET` | `/api/spotify/track/{id}` | Mengambil metadata track tertentu. |

---

## 🏆 Gamification & Leaderboard

| Method | Endpoint | Deskripsi |
| :--- | :--- | :--- |
| `GET` | `/api/leaderboard` | Mengambil top 10 pengguna berdasarkan XP. |
| `GET` | `/api/profile/me` | Mengambil data profil sendiri termasuk XP dan Level. |

---

## 🛠️ Error Codes

*   `401 Unauthorized`: Token tidak valid atau session berakhir.
*   `403 Forbidden`: Tidak memiliki akses (misal: menghapus quote orang lain).
*   `422 Unprocessable Entity`: Validasi input gagal.
*   `429 Too Many Requests`: Melebihi batas rate limiting.
