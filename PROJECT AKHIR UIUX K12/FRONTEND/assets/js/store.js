/**
 * NF AutoCare - Shared LocalStorage Data Store
 * Sistem Informasi Manajemen Bengkel Kendaraan (Kelompok 12)
 */
(function (global) {
  const STORAGE_KEY = 'nf_autocare_db_v1';
  const SESSION_KEY = 'nf_autocare_session_v1';

  const DEFAULT_DATA = {
    users: [
      { id: 'USR-01', nama: 'Admin Bengkel NF', email: 'admin@nfautocare.id', password: 'admin123', role: 'Admin' },
      { id: 'USR-02', nama: 'Rizky Pratama (Kepala Mekanik)', email: 'mekanik@nfautocare.id', password: 'mekanik123', role: 'Mekanik' },
      { id: 'USR-03', nama: 'Budi Santoso', email: 'budi@gmail.com', password: 'user123', role: 'Pelanggan' }
    ],
    mekanik: [
      { id: 'MEK-01', kode: 'MEK-001', nama: 'Rizky Pratama', spesialisasi: 'Mesin & Injeksi Mobil', telepon: '0812-3456-7801', status: 'Sedang Servis' },
      { id: 'MEK-02', kode: 'MEK-002', nama: 'Andi Wijaya', spesialisasi: 'Kelistrikan & AC Mobil', telepon: '0813-9988-1122', status: 'Tersedia' },
      { id: 'MEK-03', kode: 'MEK-003', nama: 'Dedi Kurniawan', spesialisasi: 'Kaki-Kaki, Rem & Spooring', telepon: '0857-2233-4455', status: 'Sedang Servis' },
      { id: 'MEK-04', kode: 'MEK-004', nama: 'Fajar Nugroho', spesialisasi: 'Servis Lengkap Sepeda Motor', telepon: '0819-7766-5544', status: 'Tersedia' }
    ],
    layanan: [
      {
        id: 'LYN-01',
        kode: 'SRV-001',
        nama: 'Paket Ganti Oli & Filter Mesin',
        kategori: 'Servis Rutin',
        jenisKendaraan: 'Mobil',
        estimasi: '45 Menit',
        harga: 385000,
        gambar: 'FRONTEND/assets/img/download (6).jpg',
        populer: true,
        deskripsi: 'Penggantian oli sintetis full synthetic 4L, filter oli original, pengecekan 20 titik fluida & tekanan ban.'
      },
      {
        id: 'LYN-02',
        kode: 'SRV-002',
        nama: 'Tune Up Mesin & Scanner OBD-II',
        kategori: 'Mesin & Performa',
        jenisKendaraan: 'Mobil',
        estimasi: '90 Menit',
        harga: 550000,
        gambar: 'FRONTEND/assets/img/download (7).jpg',
        populer: true,
        deskripsi: 'Pembersihan throttle body, injector cleaner, cek busi, kalibrasi ECU via OBD-II scanner, dan uji emisi.'
      },
      {
        id: 'LYN-03',
        kode: 'SRV-003',
        nama: 'Servis Rem & Kaki-Kaki Lengkap',
        kategori: 'Kaki-Kaki & Rem',
        jenisKendaraan: 'Mobil',
        estimasi: '60 Menit',
        harga: 320000,
        gambar: 'FRONTEND/assets/img/servis_rem.jpeg',
        populer: false,
        deskripsi: 'Pembersihan kampas rem 4 roda, pelumasan kaliper, pengecekan shockbreaker, ball joint, dan tie rod.'
      },
      {
        id: 'LYN-04',
        kode: 'SRV-004',
        nama: 'Perawatan & Isi Freon AC Mobil',
        kategori: 'AC & Kelistrikan',
        jenisKendaraan: 'Mobil',
        estimasi: '60 Menit',
        harga: 425000,
        gambar: 'FRONTEND/assets/img/fluxhing_freon.webp',
        populer: true,
        deskripsi: 'Flushing oli kompresor, vakum sistem AC, pengisian freon R134a murni, dan pembersihan evaporator.'
      },
      {
        id: 'LYN-05',
        kode: 'SRV-005',
        nama: 'Servis Berkala Motor Matic & CVT',
        kategori: 'Servis Motor',
        jenisKendaraan: 'Motor',
        estimasi: '45 Menit',
        harga: 145000,
        gambar: 'FRONTEND/assets/img/servis_cvt.webp',
        populer: true,
        deskripsi: 'Ganti oli mesin & gardan, pembersihan ruang CVT, cek roller & v-belt, serta stel rem dan injeksi.'
      },
      {
        id: 'LYN-06',
        kode: 'SRV-006',
        nama: 'Spooring 3D & Balancing 4 Roda',
        kategori: 'Kaki-Kaki & Rem',
        jenisKendaraan: 'Mobil',
        estimasi: '50 Menit',
        harga: 275000,
        gambar: 'FRONTEND/assets/img/spooring_3d.webp',
        populer: false,
        deskripsi: 'Penyetelan sudut camber, caster, dan toe presisi komputerisasi 3D plus balancing bobot keempat roda.'
      }
    ],
    sparepart: [
      { id: 'PRT-01', kode: 'SP-001', nama: 'Oli Mesin Full Synthetic 5W-30 (4L)', kategori: 'Oli & Pelumas', stok: 24, satuan: 'Galon', harga: 320000, minStok: 5 },
      { id: 'PRT-02', kode: 'SP-002', nama: 'Filter Oli Original Universal', kategori: 'Filter', stok: 38, satuan: 'Pcs', harga: 55000, minStok: 10 },
      { id: 'PRT-03', kode: 'SP-003', nama: 'Kampas Rem Depan Ceramic', kategori: 'Sistem Rem', stok: 14, satuan: 'Set', harga: 265000, minStok: 5 },
      { id: 'PRT-04', kode: 'SP-004', nama: 'Busi Iridium Laser High Performance', kategori: 'Pengapian', stok: 4, satuan: 'Pcs', harga: 115000, minStok: 8 },
      { id: 'PRT-05', kode: 'SP-005', nama: 'Aki Kering MF 12V 45Ah', kategori: 'Aki & Kelistrikan', stok: 9, satuan: 'Unit', harga: 890000, minStok: 3 },
      { id: 'PRT-06', kode: 'SP-006', nama: 'Filter Udara Kabin Carbon', kategori: 'Filter', stok: 18, satuan: 'Pcs', harga: 95000, minStok: 6 },
      { id: 'PRT-07', kode: 'SP-007', nama: 'Oli Matic Motor 10W-30 (0.8L)', kategori: 'Oli & Pelumas', stok: 45, satuan: 'Botol', harga: 58000, minStok: 12 },
      { id: 'PRT-08', kode: 'SP-008', nama: 'V-Belt & Roller Set Matic', kategori: 'Transmisi Motor', stok: 3, satuan: 'Set', harga: 195000, minStok: 5 }
    ],
    pelanggan: [
      { id: 'PLG-01', kode: 'CUS-001', nama: 'Budi Santoso', telepon: '0812-8899-1100', email: 'budi@gmail.com', alamat: 'Jl. Margonda Raya No. 45, Depok', jenisKendaraan: 'Mobil', merkModel: 'Toyota Avanza 1.5 G', nopol: 'B 1482 UZT', tahun: '2022' },
      { id: 'PLG-02', kode: 'CUS-002', nama: 'Siti Aminah', telepon: '0813-4455-6677', email: 'siti.aminah@yahoo.com', alamat: 'Jl. Lenteng Agung No. 12, Jakarta Selatan', jenisKendaraan: 'Mobil', merkModel: 'Honda Brio RS', nopol: 'B 2719 KLM', tahun: '2023' },
      { id: 'PLG-03', kode: 'CUS-003', nama: 'Ahmad Fauzi', telepon: '0856-7788-9900', email: 'fauzi.ahmad@gmail.com', alamat: 'Jl. Juanda No. 88, Depok', jenisKendaraan: 'Motor', merkModel: 'Yamaha NMAX 155 ABS', nopol: 'B 4920 EFG', tahun: '2024' },
      { id: 'PLG-04', kode: 'CUS-004', nama: 'Rina Kusuma', telepon: '0818-2211-3344', email: 'rina.k@gmail.com', alamat: 'Perum Cimanggis Indah Blok C4', jenisKendaraan: 'Mobil', merkModel: 'Mitsubishi Xpander Ultimate', nopol: 'B 1903 XYZ', tahun: '2021' },
      { id: 'PLG-05', kode: 'CUS-005', nama: 'Dimas Prasetyo', telepon: '0878-5544-3322', email: 'dimas.p@gmail.com', alamat: 'Jl. Akses UI No. 19, Kelapa Dua', jenisKendaraan: 'Motor', merkModel: 'Honda Vario 160', nopol: 'B 6112 TUV', tahun: '2023' }
    ],
    servis: [
      {
        id: 'SRV-ORD-01',
        kode: 'BKG-2026-001',
        pelangganNama: 'Budi Santoso',
        telepon: '0812-8899-1100',
        jenisKendaraan: 'Mobil',
        merkModel: 'Toyota Avanza 1.5 G',
        nopol: 'B 1482 UZT',
        layananId: 'LYN-02',
        layananNama: 'Tune Up Mesin & Scanner OBD-II',
        mekanik: 'Rizky Pratama',
        tanggal: '2026-12-04',
        jam: '09:00',
        biaya: 550000,
        status: 'Dikerjakan',
        keluhan: 'Tarikan mesin agak berat di RPM rendah dan konsumsi BBM terasa boros.'
      },
      {
        id: 'SRV-ORD-02',
        kode: 'BKG-2026-002',
        pelangganNama: 'Siti Aminah',
        telepon: '0813-4455-6677',
        jenisKendaraan: 'Mobil',
        merkModel: 'Honda Brio RS',
        nopol: 'B 2719 KLM',
        layananId: 'LYN-01',
        layananNama: 'Paket Ganti Oli & Filter Mesin',
        mekanik: 'Andi Wijaya',
        tanggal: '2026-12-04',
        jam: '10:30',
        biaya: 385000,
        status: 'Selesai',
        keluhan: 'Servis berkala kelipatan 10.000 km, minta sekalian cek tekanan ban.'
      },
      {
        id: 'SRV-ORD-03',
        kode: 'BKG-2026-003',
        pelangganNama: 'Ahmad Fauzi',
        telepon: '0856-7788-9900',
        jenisKendaraan: 'Motor',
        merkModel: 'Yamaha NMAX 155 ABS',
        nopol: 'B 4920 EFG',
        layananId: 'LYN-05',
        layananNama: 'Servis Berkala Motor Matic & CVT',
        mekanik: 'Fajar Nugroho',
        tanggal: '2026-12-04',
        jam: '13:00',
        biaya: 145000,
        status: 'Menunggu',
        keluhan: 'CVT bergetar saat akselerasi awal di pagi hari.'
      },
      {
        id: 'SRV-ORD-04',
        kode: 'BKG-2026-004',
        pelangganNama: 'Rina Kusuma',
        telepon: '0818-2211-3344',
        jenisKendaraan: 'Mobil',
        merkModel: 'Mitsubishi Xpander Ultimate',
        nopol: 'B 1903 XYZ',
        layananId: 'LYN-03',
        layananNama: 'Servis Rem & Kaki-Kaki Lengkap',
        mekanik: 'Dedi Kurniawan',
        tanggal: '2026-12-03',
        jam: '14:00',
        biaya: 320000,
        status: 'Diambil',
        keluhan: 'Bunyi berdecit saat mengerem pelan di jalan menurun.'
      },
      {
        id: 'SRV-ORD-05',
        kode: 'BKG-2026-005',
        pelangganNama: 'Dimas Prasetyo',
        telepon: '0878-5544-3322',
        jenisKendaraan: 'Motor',
        merkModel: 'Honda Vario 160',
        nopol: 'B 6112 TUV',
        layananId: 'LYN-05',
        layananNama: 'Servis Berkala Motor Matic & CVT',
        mekanik: 'Fajar Nugroho',
        tanggal: '2026-12-04',
        jam: '15:30',
        biaya: 145000,
        status: 'Menunggu',
        keluhan: 'Ganti oli rutin & cek kondisi rem belakang.'
      }
    ]
  };

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function normalizeDB(db) {
    if (!db || typeof db !== 'object') return clone(DEFAULT_DATA);
    if (Array.isArray(db.layanan)) {
      db.layanan.forEach((l) => {
        if (l && typeof l.gambar === 'string') {
          l.gambar = l.gambar.trim();
          if (l.gambar.startsWith('assets/img/')) {
            l.gambar = 'FRONTEND/' + l.gambar;
          }
        }
      });
    }
    if (Array.isArray(db.pelanggan)) {
      db.pelanggan.forEach((p) => {
        if (p && p.email === '-') p.email = '';
      });
    }
    return db;
  }

  function loadDB() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const seed = clone(DEFAULT_DATA);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
        return seed;
      }
      return normalizeDB(JSON.parse(raw));
    } catch (e) {
      return clone(DEFAULT_DATA);
    }
  }

  function saveDB(db) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
    } catch (e) {
      console.error('Gagal menyimpan ke localStorage:', e);
    }
  }

  function formatRupiah(num) {
    const val = Number(num) || 0;
    return 'Rp ' + val.toLocaleString('id-ID');
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getLocalTodayISO() {
    const now = new Date();
    const offsetMs = now.getTimezoneOffset() * 60000;
    return new Date(now.getTime() - offsetMs).toISOString().split('T')[0];
  }

  const CODE_PREFIX_MAP = {
    servis: 'BKG-2026-',
    pelanggan: 'CUS-',
    sparepart: 'SP-',
    layanan: 'SRV-',
    mekanik: 'MEK-'
  };

  const ID_PREFIX_MAP = {
    servis: 'SRV-ORD-',
    pelanggan: 'PLG-',
    sparepart: 'PRT-',
    layanan: 'LYN-',
    mekanik: 'MEK-'
  };

  function nextSequentialNumber(list, field, prefix) {
    let maxNum = 0;
    (list || []).forEach((item) => {
      const val = String((item && item[field]) || '');
      if (val.startsWith(prefix)) {
        const num = parseInt(val.slice(prefix.length), 10);
        if (!Number.isNaN(num) && num > maxNum) maxNum = num;
      }
    });
    return maxNum + 1;
  }

  function nextCodeFromList(entity, list) {
    const prefix = CODE_PREFIX_MAP[entity] || 'KD-';
    const nextNum = nextSequentialNumber(list, 'kode', prefix);
    return prefix + String(nextNum).padStart(3, '0');
  }

  function uniqueId(prefix, list) {
    let seq = nextSequentialNumber(list, 'id', prefix);
    let candidate = prefix + String(seq).padStart(2, '0');
    const existingIds = new Set((list || []).map((x) => x.id));
    while (existingIds.has(candidate)) {
      seq += 1;
      candidate = prefix + String(seq).padStart(2, '0');
    }
    return candidate;
  }

  const NFStore = {
    getAll() {
      return loadDB();
    },

    resetDemo() {
      const seed = clone(DEFAULT_DATA);
      saveDB(seed);
      return seed;
    },

    formatRupiah,
    escapeHtml,
    getLocalTodayISO,

    nextCode(entity) {
      return nextCodeFromList(entity, this.list(entity));
    },

    // --- AUTH ---
    login(email, password) {
      const db = loadDB();
      const user = db.users.find(
        (u) => u.email.toLowerCase() === String(email).trim().toLowerCase() && u.password === password
      );
      if (!user) return null;
      const session = { id: user.id, nama: user.nama, email: user.email, role: user.role, loginAt: new Date().toISOString() };
      localStorage.setItem(SESSION_KEY, JSON.stringify(session));
      return session;
    },

    registerUser({ nama, email, password }) {
      const db = loadDB();
      const cleanName = String(nama || '').trim();
      const cleanEmail = String(email || '').trim().toLowerCase();
      if (!cleanName || !cleanEmail || !password) {
        return { ok: false, message: 'Nama, email, dan password wajib diisi.' };
      }
      const exists = db.users.some((u) => u.email.toLowerCase() === cleanEmail);
      if (exists) {
        return { ok: false, message: 'Email sudah terdaftar. Silakan login.' };
      }
      const newUser = {
        id: uniqueId('USR-', db.users),
        nama: cleanName,
        email: cleanEmail,
        password,
        role: 'Pelanggan'
      };
      db.users.push(newUser);
      saveDB(db);
      const session = { id: newUser.id, nama: newUser.nama, email: newUser.email, role: newUser.role, loginAt: new Date().toISOString() };
      localStorage.setItem(SESSION_KEY, JSON.stringify(session));
      return { ok: true, session };
    },

    getSession() {
      try {
        const raw = localStorage.getItem(SESSION_KEY);
        return raw ? JSON.parse(raw) : null;
      } catch (e) {
        return null;
      }
    },

    logout() {
      localStorage.removeItem(SESSION_KEY);
    },

    // --- GENERIC CRUD ---
    list(entity) {
      const db = loadDB();
      return db[entity] || [];
    },

    getById(entity, id) {
      return this.list(entity).find((item) => item.id === id) || null;
    },

    saveItem(entity, item) {
      const db = loadDB();
      if (!db[entity]) db[entity] = [];
      if (item.id) {
        const idx = db[entity].findIndex((x) => x.id === item.id);
        if (idx >= 0) {
          db[entity][idx] = { ...db[entity][idx], ...item };
          saveDB(db);
          return db[entity][idx];
        }
      }
      const idPrefix = ID_PREFIX_MAP[entity] || 'ITM-';
      const created = {
        ...item,
        id: uniqueId(idPrefix, db[entity]),
        kode: item.kode || nextCodeFromList(entity, db[entity])
      };
      db[entity].unshift(created);
      saveDB(db);
      return created;
    },

    deleteItem(entity, id) {
      const db = loadDB();
      if (!db[entity]) return false;
      const before = db[entity].length;
      db[entity] = db[entity].filter((x) => x.id !== id);
      saveDB(db);
      return db[entity].length < before;
    },

    // --- FRONTEND BOOKING ---
    createBookingFromFrontend(payload) {
      const db = loadDB();
      const layanan = db.layanan.find((l) => l.id === payload.layananId) || db.layanan[0];
      const kodeBooking = nextCodeFromList('servis', db.servis);

      // Simpan pelanggan jika nomor polisi belum terdaftar
      const cleanNopol = String(payload.nopol || '').toUpperCase().trim();
      const existingCus = db.pelanggan.find(
        (p) => p.nopol.replace(/\s+/g, '').toUpperCase() === cleanNopol.replace(/\s+/g, '')
      );
      if (!existingCus) {
        db.pelanggan.unshift({
          id: uniqueId('PLG-', db.pelanggan),
          kode: nextCodeFromList('pelanggan', db.pelanggan),
          nama: payload.pelangganNama.trim(),
          telepon: payload.telepon.trim(),
          email: payload.email ? payload.email.trim() : '',
          alamat: payload.alamat ? payload.alamat.trim() : 'Depok / Jabodetabek',
          jenisKendaraan: payload.jenisKendaraan,
          merkModel: payload.merkModel.trim(),
          nopol: cleanNopol,
          tahun: payload.tahun || '2023'
        });
      }

      const booking = {
        id: uniqueId('SRV-ORD-', db.servis),
        kode: kodeBooking,
        pelangganNama: payload.pelangganNama.trim(),
        telepon: payload.telepon.trim(),
        jenisKendaraan: payload.jenisKendaraan,
        merkModel: payload.merkModel.trim(),
        nopol: cleanNopol,
        layananId: layanan ? layanan.id : '',
        layananNama: layanan ? layanan.nama : payload.layananNama || 'Servis Umum',
        mekanik: 'Belum Ditugaskan',
        tanggal: payload.tanggal,
        jam: payload.jam,
        biaya: layanan ? layanan.harga : 250000,
        status: 'Menunggu',
        keluhan: payload.keluhan ? payload.keluhan.trim() : '-'
      };

      db.servis.unshift(booking);
      saveDB(db);
      return booking;
    },

    findBookingByCodeOrNopol(query) {
      const q = String(query || '').trim().toLowerCase().replace(/\s+/g, '');
      if (!q) return [];
      return this.list('servis').filter((s) => {
        const kode = s.kode.toLowerCase().replace(/\s+/g, '');
        const nopol = s.nopol.toLowerCase().replace(/\s+/g, '');
        return kode.includes(q) || nopol.includes(q);
      });
    }
  };

  global.NFStore = NFStore;
})(window);
