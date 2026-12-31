# Twelve Garage — Teman Kendaraanmu
 
Sistem informasi bengkel kendaraan (mobil dan motor) untuk booking servis, pelacakan status, dan pengelolaan operasional bengkel. Proyek Akhir UI/UX, Kelompok 12.
 
**Demo:** https://garasiduabelas.vercel.app/
 
## Fitur
 
### Halaman pelanggan
- Beranda dengan carousel promo
- Katalog paket layanan dan sparepart, dengan filter kendaraan dan pencarian
- Form booking servis dengan estimasi biaya dan kode antrian
- Pelacakan status servis
- Login dan pendaftaran pelanggan
- Tampilan responsif dengan menu mobile
 
### Dashboard admin
- Ringkasan dan grafik status servis
- CRUD booking dan servis
- CRUD data pelanggan dan kendaraan
- CRUD sparepart dan stok
- CRUD paket layanan dan mekanik
 
## Teknologi
- HTML, CSS, dan JavaScript
- Tailwind CSS v4 (halaman pelanggan dan login)
- AdminLTE 3.2, Bootstrap 4.6, jQuery, dan Chart.js (dashboard admin)
- `localStorage` sebagai penyimpanan data
 
## Struktur proyek
 
```
PROJECT AKHIR UIUX K12/
├── index.html              # Halaman utama
├── login.html              # Login dan daftar
├── package.json
├── FRONTEND/assets/
│   ├── css/                # input.css dan output.css
│   ├── img/                # Gambar dan logo
│   └── js/                 # store.js (data) dan frontend.js
└── BACKEND/admin/
    ├── index.html          # Dashboard admin
    ├── css/
    ├── img/
    └── js/                 # Modul dashboard dan CRUD
```
 
## Akun demo
 
| Peran | Email | Password |
|---|---|---|
| Pelanggan | budi@gmail.com | user123 |
 
Admin dan mekanik diarahkan ke dashboard. Pelanggan diarahkan ke halaman utama.
 
## Keterbatasan
Proyek ini adalah prototipe untuk keperluan pembelajaran.
 
- Folder `BACKEND` berisi antarmuka admin, bukan server. Belum ada API atau database.
- Data tersimpan di `localStorage`, sehingga tidak tersinkron antarperangkat atau antarbrowser.
- Autentikasi berjalan di sisi browser dan password tidak dienkripsi. Jangan gunakan password asli.
- Dashboard admin dapat dibuka tanpa login (mode demo).
 
## Tim Kelompok 12
 
| Nama | NIM | Peran |
|---|---|---|
| _Muhammad Rifqi Abdullah_ | _0110226099_ | _Frontend dan Mockup_ |
| _Muhammad Yasir Fauzan_ | _0110226140_ | _Backend_ |
| _Nasywah Rasyadah_ | _0110226167_ | _PPT dan LAPORAN_ |
| _Nur Faijatul Anisa_ | _0110226045_ | _PPT dan LAPORAN_ |
| _Naufal Henry Putra_ | _0110226020_ | _Deploy dan Wireframe_ |
 
