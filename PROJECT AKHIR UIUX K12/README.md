# NF AutoCare — Sistem Informasi Manajemen Bengkel Kendaraan (Kelompok 12)

Project Desain UI/UX Pemrograman Web — Program Studi Sistem Informasi | Teknik Informatika, STT Terpadu Nurul Fikri.

## Daftar File & Fitur Sesuai Aturan Pengerjaan

### 1. Desain UI/UX Wireframe (`wireframes.html`)
Tersedia **6 Low-Fidelity Wireframe** (melebihi syarat minimal 5 wireframe) yang dirancang 1:1 dengan prototype DHTML:
- `WF-01`: Frontend — Landing Page, Hero & Pelacakan Status Servis
- `WF-02`: Frontend — Carousel Promo & Promosi Layanan (Gambar, Multimedia, Text)
- `WF-03`: Frontend — Form Booking Servis & Halaman Login User
- `WF-04`: Backend (AdminLTE) — Dashboard Statistik & Ringkasan Bengkel
- `WF-05`: Backend (AdminLTE) — CRUD Booking & Servis + Table Pencarian
- `WF-06`: Backend (AdminLTE) — CRUD Pelanggan & CRUD Sparepart + Pencarian

### 2. Frontend — Tailwind CSS (`index.html`, `login.html`)
- **Landing Page**: Hero section, statistik bengkel, widget **Cek Status Servis Real-Time** (`BKG-2026-001` / Nomor Polisi).
- **Carousel**: Slider promo 4 slide interaktif dengan auto-slide, tombol prev/next, indikator dot, dan tombol klaim promo.
- **Promosi Produk / Layanan (Gambar, Multimedia, Text)**:
  - Katalog paket layanan dengan gambar SVG lokal, filter `Semua` / `Mobil` / `Motor`, dan kolom pencarian.
  - **Multimedia Interaktif**: HTML5 Canvas Video Player 4-chapter (*Booking Online -> Scanner OBD-II -> Eksekusi Mekanik -> Tracking Real-Time*) dengan kontrol Play/Pause, Scrubber, dan Audio.
- **Form**: Form Booking Servis Kendaraan yang otomatis tersimpan ke `localStorage` dan langsung muncul pada Backend AdminLTE.
- **Login User (`login.html`)**: Halaman Login & Daftar Pelanggan dengan tombol akun demo cepat:
  - **Admin**: `admin@nfautocare.id` / `admin123`
  - **Mekanik**: `mekanik@nfautocare.id` / `mekanik123`
  - **Pelanggan**: `budi@gmail.com` / `user123`

### 3. Backend — AdminLTE 3 Bootstrap 4 (`admin/index.html`)
Tersedia **4 Modul CRUD lengkap** dan **4 Table List Data dengan Pencarian & Filter** (melebihi syarat minimal 3 CRUD & 3 List Data):
1. **CRUD 1**: Manajemen Booking & Servis Kendaraan (Tambah, Edit, Detail/Cetak Struk, Hapus, Pencarian & Filter Status)
2. **CRUD 2**: Data Pelanggan & Kendaraan (Tambah, Edit, Hapus, Pencarian & Filter Jenis Kendaraan)
3. **CRUD 3**: Data Sparepart & Stok Gudang (Tambah, Edit, Hapus, Pencarian & Filter Kategori + Indikator Stok Menipis)
4. **CRUD 4**: Paket Layanan & Daftar Mekanik (Tambah, Edit, Hapus, Pencarian)

## Cara Menjalankan di Lokal
Cukup buka file `index.html` langsung di browser, atau jalankan web server lokal:
```bash
python -m http.server 8000
```
Lalu akses `http://localhost:8000`.
