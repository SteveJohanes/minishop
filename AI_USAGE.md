# AI Usage

Dokumen ini mencatat penggunaan AI selama pengembangan MiniShop sesuai ketentuan technical test. AI digunakan sebagai alat bantu, sedangkan perubahan kode, integrasi, keputusan teknis, dan verifikasi dilakukan dalam proses pengembangan proyek.

## Tools

- **ChatGPT**: membantu memecah kebutuhan technical test menjadi bagian implementasi, mendiskusikan rancangan database dan API, membantu implementasi frontend/backend, menganalisis error, serta meninjau dokumentasi.
- **PowerShell**: menjalankan perintah pengembangan, server lokal, migration, seeder, pengujian, build, Docker, dan Git.
- **ESLint**: memeriksa kualitas dan konsistensi kode frontend.
- **Vite**: menjalankan development server dan membuat production build frontend.
- **Laravel Artisan dan PHPUnit**: menjalankan migration, seeder, serta pengujian backend.
- **Docker**: membangun dan menguji image backend dalam lingkungan container.

## Bagian yang Dibantu AI

1. Memetakan kebutuhan technical test menjadi fitur katalog, pencarian, filter kategori, detail produk, keranjang, checkout, dan dashboard admin.
2. Mendiskusikan struktur tabel dan relasi kategori, produk, pesanan, serta item pesanan.
3. Membantu menyusun dan meninjau endpoint REST API Laravel.
4. Membantu implementasi dan debugging komponen React, termasuk state keranjang dan penyimpanan `localStorage`.
5. Membantu menelusuri error saat menjalankan migration, build frontend, Docker, dan konfigurasi deployment.
6. Membantu menyusun dokumentasi teknis dan instruksi menjalankan aplikasi.

## Contoh Prompt

### 1. Perancangan backend dan checkout

> Bantu rancang backend Laravel untuk aplikasi MiniShop dengan tabel kategori, produk, pesanan, dan item pesanan. Siapkan migration, model, seeder, serta REST API untuk katalog, pencarian, filter kategori, CRUD produk, daftar pesanan, detail pesanan, dan checkout. Validasi input dan stok di backend, hitung total berdasarkan harga di database, gunakan transaksi saat checkout, dan simpan snapshot nama serta harga produk pada item pesanan.

### 2. Implementasi frontend

> Bantu implementasikan frontend React untuk MiniShop yang terhubung ke REST API Laravel. Fitur meliputi katalog, pencarian, filter kategori, detail produk, keranjang dengan localStorage, checkout, konfirmasi pesanan, dan dashboard admin untuk CRUD produk serta melihat pesanan. Pertahankan fungsi yang sudah berjalan dan gunakan output terminal sebagai dasar saat memperbaiki error.

## Verifikasi Hasil

Saran atau kode yang dihasilkan AI tidak langsung dianggap benar. Hasil implementasi diperiksa melalui:

- Pengujian manual katalog, pencarian, filter, detail produk, keranjang, persistensi `localStorage`, checkout, pengurangan stok, CRUD admin, daftar pesanan, dan detail pesanan.
- `npm run lint` dan `npm run build` pada frontend.
- `php artisan test` pada backend.
- Pengujian Docker image backend secara lokal.
- Pelaksanaan migration dan seeder pada database PostgreSQL Neon.

Hasil pemeriksaan backend otomatis saat ini masih terbatas pada dua pengujian bawaan Laravel. Pengujian manual fitur utama telah dilakukan, tetapi belum menggantikan feature test otomatis untuk setiap endpoint.

## Catatan

AI digunakan sebagai pendamping selama proses pengembangan, bukan sebagai pengganti verifikasi. Konfigurasi environment, integrasi antarkomponen, eksekusi perintah, pemeriksaan hasil, dan keputusan akhir tetap dilakukan dalam pengerjaan proyek.
