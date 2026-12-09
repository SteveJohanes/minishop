# MiniShop

MiniShop adalah aplikasi web toko online sederhana yang dibuat untuk memenuhi technical test **Product Catalog & Cart**. Aplikasi menyediakan katalog produk, pencarian, filter kategori, keranjang belanja, checkout tanpa payment gateway, serta dashboard admin untuk mengelola produk dan melihat pesanan.

## Fitur

### Pelanggan
- Menampilkan produk beserta nama, harga, deskripsi, gambar, kategori, dan stok.
- Mencari produk berdasarkan nama.
- Memfilter produk berdasarkan kategori.
- Melihat detail produk.
- Menambahkan produk ke keranjang.
- Mengubah jumlah dan menghapus item keranjang.
- Menyimpan keranjang di `localStorage` agar tetap tersedia setelah halaman dimuat ulang.
- Melakukan checkout menggunakan nama dan email.
- Melihat ringkasan setelah pesanan berhasil dibuat.

### Admin
- Melihat ringkasan jumlah produk, kategori, dan pesanan.
- Menambah, mengubah, dan menghapus produk.
- Melihat daftar pesanan.
- Melihat detail pesanan beserta item, kuantitas, harga, dan subtotal.

## Tech Stack

| Bagian | Teknologi |
|---|---|
| Backend | Laravel 13, PHP 8.3 |
| Frontend | React 19, Vite 8 |
| Database lokal | SQLite |
| Database deployment yang disiapkan | PostgreSQL (Neon) |
| API | REST API dengan JSON |
| Styling | CSS |

### Alasan pemilihan

- **Laravel** menyediakan routing API, validasi request, migration, seeder, Eloquent ORM, dan transaksi database.
- **React** digunakan untuk membangun antarmuka interaktif dengan state komponen.
- **Vite** menyediakan development server dan proses build frontend yang ringan.
- **SQLite** digunakan untuk pengembangan lokal agar aplikasi dapat dijalankan tanpa menyiapkan server database terpisah.
- **PostgreSQL** disiapkan untuk lingkungan cloud agar skema database dapat dijalankan pada layanan database terkelola.

## Struktur Proyek

```text
minishop/
├── backend/
│   ├── app/
│   ├── database/
│   │   ├── migrations/
│   │   └── seeders/
│   ├── routes/
│   ├── Dockerfile.vercel
│   └── Caddyfile
└── frontend/
    └── src/
        ├── components/
        └── services/
```

## Persyaratan

- PHP 8.3 atau lebih baru.
- Composer.
- Node.js dan npm.
- Ekstensi PHP `pdo_sqlite` dan `sqlite3` untuk penggunaan SQLite lokal.

## Menjalankan Secara Lokal

Jalankan backend dan frontend pada dua terminal terpisah.

### 1. Backend

```powershell
cd backend
Copy-Item .env.example .env
composer install
New-Item -ItemType File -Path database/database.sqlite -Force
```

Pastikan konfigurasi database pada `backend/.env` menggunakan SQLite:

```env
DB_CONNECTION=sqlite
```

Kemudian jalankan:

```powershell
php artisan key:generate
php artisan migrate --seed
php artisan serve
```

Backend berjalan pada:

```text
http://127.0.0.1:8000
```

Seeder menyediakan **4 kategori dan 10 produk contoh**.

### 2. Frontend

Pada terminal kedua:

```powershell
cd frontend
npm install
```

Buat file `frontend/.env`:

```env
VITE_API_URL=http://127.0.0.1:8000/api
```

Jalankan development server:

```powershell
npm run dev
```

Buka alamat lokal yang ditampilkan Vite. Backend harus tetap berjalan agar frontend dapat mengambil data.

## API Endpoints

Semua endpoint menggunakan prefix `/api` dan menerima atau mengembalikan JSON.

| Method | Endpoint | Keterangan |
|---|---|---|
| GET | `/api/categories` | Mengambil daftar kategori |
| GET | `/api/products` | Mengambil daftar produk |
| GET | `/api/products?search=keyboard` | Mencari produk berdasarkan nama |
| GET | `/api/products?category=electronics` | Memfilter produk berdasarkan slug kategori |
| GET | `/api/product/{id}` | Mengambil detail produk |
| POST | `/api/products` | Menambahkan produk |
| PUT | `/api/product/{id}` | Mengubah produk |
| DELETE | `/api/product/{id}` | Menghapus produk |
| POST | `/api/checkout` | Membuat pesanan dan mengurangi stok |
| GET | `/api/orders` | Mengambil daftar pesanan |
| GET | `/api/order/{id}` | Mengambil detail pesanan |

### Contoh menambahkan produk

`POST /api/products`

```json
{
  "name": "Wireless Headphones",
  "category_id": 1,
  "description": "Headphone nirkabel",
  "price": 350000,
  "image": "https://placehold.co/600x400",
  "stock": 15
}
```

### Contoh checkout

`POST /api/checkout`

```json
{
  "customer_name": "Test User",
  "customer_email": "test@example.com",
  "items": [
    {
      "product_id": 1,
      "quantity": 2
    }
  ]
}
```

Backend menghitung harga dan total berdasarkan data produk di database. Nilai total dari frontend tidak dijadikan sumber perhitungan. Backend memvalidasi input dan ketersediaan stok, menyimpan pesanan beserta itemnya dalam transaksi, lalu mengurangi stok produk.

## Struktur Database

Tabel utama:

| Tabel | Fungsi |
|---|---|
| `categories` | Menyimpan kategori produk |
| `products` | Menyimpan data produk dan stok |
| `orders` | Menyimpan informasi pesanan pelanggan |
| `order_items` | Menyimpan item pesanan, kuantitas, harga, dan snapshot nama produk |

Snapshot nama dan harga pada item pesanan digunakan agar informasi transaksi tetap merepresentasikan kondisi saat checkout, meskipun data produk berubah setelahnya.

Migration dan seeder tersedia di `backend/database`.

Untuk mengulang seluruh database pada lingkungan pengembangan:

```powershell
php artisan migrate:fresh --seed
```

**Perhatian:** perintah tersebut menghapus seluruh tabel dan data sebelum membuat ulang database. Jangan jalankan pada database yang berisi data yang ingin dipertahankan.

## Pengujian dan Verifikasi

Pemeriksaan yang telah dilakukan selama pengembangan:

| Pemeriksaan | Hasil |
|---|---|
| Katalog, pencarian, filter, dan detail produk | Lulus pengujian manual |
| Tambah, ubah, hapus item keranjang | Lulus pengujian manual |
| Persistensi keranjang setelah refresh | Lulus pengujian manual |
| Checkout dan pengurangan stok | Lulus pengujian manual |
| Dashboard admin, CRUD produk, daftar dan detail pesanan | Lulus pengujian manual |
| `npm run lint` | Lulus |
| `npm run build` | Lulus |
| `php artisan test` | 2 pengujian bawaan Laravel lulus |
| Docker image backend | Berhasil dibangun dan diuji secara lokal |
| Migration dan seeder PostgreSQL Neon | Berhasil dijalankan |

Pengujian manual dilakukan terhadap alur utama aplikasi. Pengujian otomatis backend masih terbatas pada dua pengujian bawaan Laravel; belum tersedia feature test khusus untuk seluruh endpoint MiniShop.

## Deployment

- Frontend telah berhasil dipublikasikan melalui Vercel: [MiniShop Frontend](https://minishop-frontend-rho.vercel.app).
- Backend telah dikemas menggunakan Docker dan FrankenPHP. Image berhasil dibangun dan endpoint health berhasil diuji secara lokal.
- Migration dan seeder PostgreSQL pada Neon berhasil dijalankan.
- Percobaan deployment backend ke Vercel belum berhasil menyelesaikan koneksi database saat runtime. Karena itu, integrasi frontend dengan backend cloud belum dapat dinyatakan berfungsi.

Untuk penilaian fitur, jalankan aplikasi secara lokal mengikuti petunjuk di atas.

## Known Limitations

- Checkout tidak menggunakan payment gateway. Pesanan langsung dibuat dengan status awal dari aplikasi.
- Dashboard admin dan endpoint CRUD belum dilindungi autentikasi maupun otorisasi. Aplikasi ini dibuat untuk ruang lingkup technical test dan tidak boleh digunakan sebagai toko publik tanpa penambahan kontrol akses.
- Keranjang disimpan pada browser menggunakan `localStorage`, bukan pada database sebelum checkout.
- Gambar produk menggunakan URL eksternal atau placeholder.
- Implementasi transaksi perlu ditinjau lebih lanjut untuk beban checkout bersamaan. Perilaku penguncian baris berbeda antar database, khususnya SQLite.
- Belum tersedia pengelolaan pengiriman, pajak, kupon, refund, dan pembatalan pesanan.
- Backend cloud belum terhubung dengan sukses ke database saat runtime; gunakan konfigurasi lokal untuk demonstrasi yang stabil.

## Repository

Source code: https://github.com/SteveJohanes/minishop
