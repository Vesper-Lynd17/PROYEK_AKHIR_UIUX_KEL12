/**
 * NF AutoCare - AdminLTE Backend Controller
 * CRUD + Searchable Tables (4 Modul: Servis, Pelanggan, Sparepart, Layanan & Mekanik)
 */
document.addEventListener('DOMContentLoaded', () => {
  const store = window.NFStore;
  if (!store) return;

  // --- AUTH SESSION DISPLAY ---
  const session = store.getSession();
  const userBadge = document.getElementById('admin-user-badge');
  const sideName = document.getElementById('sidebar-user-name');
  const sideRole = document.getElementById('sidebar-user-role');
  if (session) {
    if (userBadge) userBadge.textContent = `${session.nama} (${session.role})`;
    if (sideName) sideName.textContent = session.nama;
    if (sideRole) sideRole.textContent = session.role;
  } else {
    if (userBadge) userBadge.textContent = 'Mode Demo Admin';
  }

  document.getElementById('btn-admin-logout').addEventListener('click', () => {
    store.logout();
    window.location.href = '../login.html';
  });

  document.getElementById('btn-reset-demo').addEventListener('click', () => {
    if (confirm('Kembalikan seluruh data bengkel ke data demo awal?')) {
      store.resetDemo();
      renderAll();
    }
  });

  // --- NAVIGATION BETWEEN ADMIN VIEWS ---
  const viewTitles = {
    dashboard: 'Dashboard Bengkel',
    servis: 'Manajemen Booking & Servis (CRUD)',
    pelanggan: 'Data Pelanggan & Kendaraan (CRUD)',
    sparepart: 'Data Sparepart & Stok Gudang (CRUD)',
    layanan: 'Paket Layanan & Mekanik (CRUD)'
  };

  function switchView(viewName) {
    const target = viewTitles[viewName] ? viewName : 'dashboard';
    document.querySelectorAll('.section-view').forEach((v) => v.classList.remove('active'));
    const activeEl = document.getElementById('view-' + target);
    if (activeEl) activeEl.classList.add('active');

    document.querySelectorAll('[data-nav]').forEach((link) => {
      if (link.classList.contains('nav-link')) {
        link.classList.toggle('active', link.getAttribute('data-nav') === target);
      }
    });

    document.getElementById('page-title').textContent = viewTitles[target];
    document.getElementById('breadcrumb-current').textContent = target.charAt(0).toUpperCase() + target.slice(1);
    if (window.location.hash !== '#' + target) {
      history.replaceState(null, '', '#' + target);
    }
  }

  document.querySelectorAll('[data-nav]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      switchView(el.getAttribute('data-nav'));
    });
  });

  if (window.location.hash) {
    switchView(window.location.hash.replace('#', ''));
  }

  // --- HELPERS ---
  function statusBadge(status) {
    const map = {
      Menunggu: 'badge-warning',
      Dikerjakan: 'badge-primary',
      Selesai: 'badge-success',
      Diambil: 'badge-secondary'
    };
    return `<span class="badge ${map[status] || 'badge-light'} badge-status">${status}</span>`;
  }

  let statusChartInstance = null;

  // --- RENDER DASHBOARD ---
  function renderDashboard() {
    const servis = store.list('servis');
    const pelanggan = store.list('pelanggan');
    const sparepart = store.list('sparepart');

    const aktif = servis.filter((s) => s.status === 'Menunggu' || s.status === 'Dikerjakan').length;
    const totalOmzet = servis.reduce((acc, cur) => acc + (Number(cur.biaya) || 0), 0);
    const lowStock = sparepart.filter((p) => Number(p.stok) <= Number(p.minStok)).length;

    document.getElementById('kpi-total-servis').textContent = servis.length;
    document.getElementById('kpi-proses').textContent = aktif;
    document.getElementById('kpi-omzet').textContent = store.formatRupiah(totalOmzet);
    document.getElementById('kpi-low-stock').textContent = lowStock;

    document.getElementById('badge-count-servis').textContent = servis.length;
    document.getElementById('badge-count-pelanggan').textContent = pelanggan.length;
    document.getElementById('badge-count-sparepart').textContent = sparepart.length;

    const recentBody = document.getElementById('dashboard-recent-tbody');
    recentBody.innerHTML = servis.slice(0, 5).map((s) => `
      <tr>
        <td><strong>${s.kode}</strong></td>
        <td>${s.pelangganNama}<br><small class="text-muted">${s.merkModel} (${s.nopol})</small></td>
        <td><small>${s.layananNama}</small></td>
        <td>${statusBadge(s.status)}</td>
      </tr>
    `).join('') || '<tr><td colspan="4" class="text-center text-muted py-3">Belum ada data servis.</td></tr>';

    // Chart.js Doughnut
    const counts = {
      Menunggu: servis.filter((s) => s.status === 'Menunggu').length,
      Dikerjakan: servis.filter((s) => s.status === 'Dikerjakan').length,
      Selesai: servis.filter((s) => s.status === 'Selesai').length,
      Diambil: servis.filter((s) => s.status === 'Diambil').length
    };

    const ctx = document.getElementById('status-chart');
    if (ctx && window.Chart) {
      if (statusChartInstance) statusChartInstance.destroy();
      statusChartInstance = new window.Chart(ctx, {
        type: 'doughnut',
        data: {
          labels: ['Menunggu', 'Dikerjakan', 'Selesai', 'Diambil'],
          datasets: [{
            data: [counts.Menunggu, counts.Dikerjakan, counts.Selesai, counts.Diambil],
            backgroundColor: ['#ffc107', '#007bff', '#28a745', '#6c757d']
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { position: 'bottom' } }
        }
      });
    }
  }

  // --- CRUD 1: SERVIS / BOOKING ---
  function renderServisTable() {
    const q = (document.getElementById('search-servis').value || '').toLowerCase();
    const stFilter = document.getElementById('filter-servis-status').value;
    const rows = store.list('servis').filter((s) => {
      const matchStatus = stFilter === 'Semua' || s.status === stFilter;
      const matchQ = !q ||
        s.kode.toLowerCase().includes(q) ||
        s.pelangganNama.toLowerCase().includes(q) ||
        s.nopol.toLowerCase().includes(q) ||
        s.merkModel.toLowerCase().includes(q) ||
        s.layananNama.toLowerCase().includes(q);
      return matchStatus && matchQ;
    });

    const tbody = document.getElementById('tbody-servis');
    tbody.innerHTML = rows.map((s) => `
      <tr>
        <td><strong>${s.kode}</strong></td>
        <td>${s.pelangganNama}<br><small class="text-muted">${s.telepon}</small></td>
        <td><span class="badge badge-light border">${s.jenisKendaraan}</span> ${s.merkModel}<br><small class="font-weight-bold text-primary">${s.nopol}</small></td>
        <td>${s.layananNama}</td>
        <td>${s.mekanik}</td>
        <td>${s.tanggal}<br><small class="text-muted">${s.jam} WIB</small></td>
        <td class="font-weight-bold">${store.formatRupiah(s.biaya)}</td>
        <td>${statusBadge(s.status)}</td>
        <td>
          <button type="button" class="btn btn-xs btn-secondary" title="Struk" onclick="viewInvoice('${s.id}')"><i class="fas fa-receipt"></i></button>
          <button type="button" class="btn btn-xs btn-info" title="Edit" onclick="openServisModal('${s.id}')"><i class="fas fa-edit"></i></button>
          <button type="button" class="btn btn-xs btn-danger" title="Hapus" onclick="deleteEntity('servis','${s.id}')"><i class="fas fa-trash"></i></button>
        </td>
      </tr>
    `).join('') || '<tr><td colspan="9" class="text-center text-muted py-4">Tidak ada data servis sesuai pencarian.</td></tr>';

    document.getElementById('footer-servis').textContent = `Menampilkan ${rows.length} dari ${store.list('servis').length} data booking & servis`;
  }

  function populateServisDropdowns() {
    const lynSelect = document.getElementById('srv-layanan');
    const mekSelect = document.getElementById('srv-mekanik');
    lynSelect.innerHTML = store.list('layanan').map((l) => `<option value="${l.id}" data-harga="${l.harga}">${l.nama} (${store.formatRupiah(l.harga)})</option>`).join('');
    mekSelect.innerHTML = `<option value="Belum Ditugaskan">Belum Ditugaskan</option>` +
      store.list('mekanik').map((m) => `<option value="${m.nama}">${m.nama} — ${m.spesialisasi}</option>`).join('');
  }

  document.getElementById('srv-layanan').addEventListener('change', (e) => {
    const opt = e.target.options[e.target.selectedIndex];
    if (opt && !document.getElementById('srv-id').value) {
      document.getElementById('srv-biaya').value = opt.getAttribute('data-harga') || 0;
    }
  });

  window.openServisModal = function (id) {
    populateServisDropdowns();
    const form = document.getElementById('form-servis');
    form.reset();
    document.getElementById('srv-id').value = '';
    document.getElementById('srv-tanggal').value = new Date().toISOString().split('T')[0];

    if (id) {
      const item = store.getById('servis', id);
      if (item) {
        document.getElementById('modalServisTitle').textContent = 'Edit Order Servis — ' + item.kode;
        document.getElementById('srv-id').value = item.id;
        document.getElementById('srv-pelanggan').value = item.pelangganNama;
        document.getElementById('srv-telepon').value = item.telepon;
        document.getElementById('srv-jenis').value = item.jenisKendaraan;
        document.getElementById('srv-merk').value = item.merkModel;
        document.getElementById('srv-nopol').value = item.nopol;
        if (item.layananId) document.getElementById('srv-layanan').value = item.layananId;
        document.getElementById('srv-mekanik').value = item.mekanik;
        document.getElementById('srv-tanggal').value = item.tanggal;
        document.getElementById('srv-jam').value = item.jam;
        document.getElementById('srv-biaya').value = item.biaya;
        document.getElementById('srv-status').value = item.status;
        document.getElementById('srv-keluhan').value = item.keluhan;
      }
    } else {
      document.getElementById('modalServisTitle').textContent = 'Tambah Order Servis Baru';
      const firstOpt = document.getElementById('srv-layanan').options[0];
      if (firstOpt) document.getElementById('srv-biaya').value = firstOpt.getAttribute('data-harga');
    }
    window.jQuery('#modalServis').modal('show');
  };

  document.getElementById('form-servis').addEventListener('submit', (e) => {
    e.preventDefault();
    const lynSelect = document.getElementById('srv-layanan');
    const lynObj = store.getById('layanan', lynSelect.value);
    store.saveItem('servis', {
      id: document.getElementById('srv-id').value || undefined,
      pelangganNama: document.getElementById('srv-pelanggan').value.trim(),
      telepon: document.getElementById('srv-telepon').value.trim(),
      jenisKendaraan: document.getElementById('srv-jenis').value,
      merkModel: document.getElementById('srv-merk').value.trim(),
      nopol: document.getElementById('srv-nopol').value.trim().toUpperCase(),
      layananId: lynSelect.value,
      layananNama: lynObj ? lynObj.nama : 'Servis Umum',
      mekanik: document.getElementById('srv-mekanik').value,
      tanggal: document.getElementById('srv-tanggal').value,
      jam: document.getElementById('srv-jam').value.trim(),
      biaya: Number(document.getElementById('srv-biaya').value) || 0,
      status: document.getElementById('srv-status').value,
      keluhan: document.getElementById('srv-keluhan').value.trim() || '-'
    });
    window.jQuery('#modalServis').modal('hide');
    renderAll();
  });

  window.viewInvoice = function (id) {
    const s = store.getById('servis', id);
    if (!s) return;
    document.getElementById('invoice-body').innerHTML = `
      <div class="text-center border-bottom pb-3 mb-3">
        <h4 class="font-weight-bold mb-0">BENGKEL NF AUTOCARE</h4>
        <small class="text-muted">Jl. Lenteng Agung Raya No. 20, Jakarta Selatan</small>
      </div>
      <table class="table table-sm table-borderless mb-3">
        <tr><td class="text-muted">Kode Booking</td><td class="font-weight-bold text-right">${s.kode}</td></tr>
        <tr><td class="text-muted">Pelanggan</td><td class="text-right">${s.pelangganNama} (${s.telepon})</td></tr>
        <tr><td class="text-muted">Kendaraan</td><td class="text-right">${s.merkModel} • <strong>${s.nopol}</strong></td></tr>
        <tr><td class="text-muted">Jadwal Servis</td><td class="text-right">${s.tanggal} (${s.jam} WIB)</td></tr>
        <tr><td class="text-muted">Mekanik</td><td class="text-right">${s.mekanik}</td></tr>
        <tr><td class="text-muted">Status</td><td class="text-right">${statusBadge(s.status)}</td></tr>
      </table>
      <div class="p-3 bg-light rounded border">
        <div class="d-flex justify-content-between font-weight-bold">
          <span>${s.layananNama}</span>
          <span>${store.formatRupiah(s.biaya)}</span>
        </div>
        <small class="text-muted d-block mt-1">Catatan: ${s.keluhan}</small>
      </div>
    `;
    window.jQuery('#modalInvoice').modal('show');
  };

  // --- CRUD 2: PELANGGAN & KENDARAAN ---
  function renderPelangganTable() {
    const q = (document.getElementById('search-pelanggan').value || '').toLowerCase();
    const jenisFilter = document.getElementById('filter-pelanggan-jenis').value;
    const rows = store.list('pelanggan').filter((p) => {
      const matchJenis = jenisFilter === 'Semua' || p.jenisKendaraan === jenisFilter;
      const matchQ = !q ||
        p.kode.toLowerCase().includes(q) ||
        p.nama.toLowerCase().includes(q) ||
        p.telepon.toLowerCase().includes(q) ||
        p.merkModel.toLowerCase().includes(q) ||
        p.nopol.toLowerCase().includes(q);
      return matchJenis && matchQ;
    });

    document.getElementById('tbody-pelanggan').innerHTML = rows.map((p) => `
      <tr>
        <td><strong>${p.kode}</strong></td>
        <td>${p.nama}<br><small class="text-muted">${p.alamat}</small></td>
        <td>${p.telepon}</td>
        <td><span class="badge ${p.jenisKendaraan === 'Mobil' ? 'badge-primary' : 'badge-warning'}">${p.jenisKendaraan}</span></td>
        <td>${p.merkModel}</td>
        <td class="font-weight-bold">${p.nopol}</td>
        <td>${p.tahun}</td>
        <td>
          <button type="button" class="btn btn-xs btn-info" onclick="openPelangganModal('${p.id}')"><i class="fas fa-edit"></i></button>
          <button type="button" class="btn btn-xs btn-danger" onclick="deleteEntity('pelanggan','${p.id}')"><i class="fas fa-trash"></i></button>
        </td>
      </tr>
    `).join('') || '<tr><td colspan="8" class="text-center text-muted py-4">Tidak ada data pelanggan ditemukan.</td></tr>';

    document.getElementById('footer-pelanggan').textContent = `Menampilkan ${rows.length} dari ${store.list('pelanggan').length} data pelanggan`;
  }

  window.openPelangganModal = function (id) {
    const form = document.getElementById('form-pelanggan');
    form.reset();
    document.getElementById('plg-id').value = '';
    if (id) {
      const item = store.getById('pelanggan', id);
      if (item) {
        document.getElementById('modalPelangganTitle').textContent = 'Edit Pelanggan — ' + item.kode;
        document.getElementById('plg-id').value = item.id;
        document.getElementById('plg-nama').value = item.nama;
        document.getElementById('plg-telepon').value = item.telepon;
        document.getElementById('plg-email').value = item.email;
        document.getElementById('plg-alamat').value = item.alamat;
        document.getElementById('plg-jenis').value = item.jenisKendaraan;
        document.getElementById('plg-merk').value = item.merkModel;
        document.getElementById('plg-nopol').value = item.nopol;
        document.getElementById('plg-tahun').value = item.tahun;
      }
    } else {
      document.getElementById('modalPelangganTitle').textContent = 'Tambah Pelanggan Baru';
    }
    window.jQuery('#modalPelanggan').modal('show');
  };

  document.getElementById('form-pelanggan').addEventListener('submit', (e) => {
    e.preventDefault();
    store.saveItem('pelanggan', {
      id: document.getElementById('plg-id').value || undefined,
      nama: document.getElementById('plg-nama').value.trim(),
      telepon: document.getElementById('plg-telepon').value.trim(),
      email: document.getElementById('plg-email').value.trim() || '-',
      alamat: document.getElementById('plg-alamat').value.trim() || '-',
      jenisKendaraan: document.getElementById('plg-jenis').value,
      merkModel: document.getElementById('plg-merk').value.trim(),
      nopol: document.getElementById('plg-nopol').value.trim().toUpperCase(),
      tahun: document.getElementById('plg-tahun').value.trim() || '2023'
    });
    window.jQuery('#modalPelanggan').modal('hide');
    renderAll();
  });

  // --- CRUD 3: SPAREPART & STOK ---
  function renderSparepartTable() {
    const q = (document.getElementById('search-sparepart').value || '').toLowerCase();
    const katFilter = document.getElementById('filter-sparepart-kategori').value;
    const rows = store.list('sparepart').filter((p) => {
      const matchKat = katFilter === 'Semua' || p.kategori === katFilter;
      const matchQ = !q ||
        p.kode.toLowerCase().includes(q) ||
        p.nama.toLowerCase().includes(q) ||
        p.kategori.toLowerCase().includes(q);
      return matchKat && matchQ;
    });

    document.getElementById('tbody-sparepart').innerHTML = rows.map((p) => {
      const isLow = Number(p.stok) <= Number(p.minStok);
      return `
        <tr>
          <td><strong>${p.kode}</strong></td>
          <td>${p.nama}</td>
          <td>${p.kategori}</td>
          <td><strong>${p.stok}</strong> ${p.satuan}</td>
          <td class="font-weight-bold">${store.formatRupiah(p.harga)}</td>
          <td>${isLow ? '<span class="badge badge-danger">Stok Menipis</span>' : '<span class="badge badge-success">Aman</span>'}</td>
          <td>
            <button type="button" class="btn btn-xs btn-info" onclick="openSparepartModal('${p.id}')"><i class="fas fa-edit"></i></button>
            <button type="button" class="btn btn-xs btn-danger" onclick="deleteEntity('sparepart','${p.id}')"><i class="fas fa-trash"></i></button>
          </td>
        </tr>
      `;
    }).join('') || '<tr><td colspan="7" class="text-center text-muted py-4">Tidak ada data sparepart ditemukan.</td></tr>';

    document.getElementById('footer-sparepart').textContent = `Menampilkan ${rows.length} dari ${store.list('sparepart').length} item sparepart`;
  }

  window.openSparepartModal = function (id) {
    const form = document.getElementById('form-sparepart');
    form.reset();
    document.getElementById('prt-id').value = '';
    if (id) {
      const item = store.getById('sparepart', id);
      if (item) {
        document.getElementById('modalSparepartTitle').textContent = 'Edit Sparepart — ' + item.kode;
        document.getElementById('prt-id').value = item.id;
        document.getElementById('prt-kode').value = item.kode;
        document.getElementById('prt-nama').value = item.nama;
        document.getElementById('prt-kategori').value = item.kategori;
        document.getElementById('prt-harga').value = item.harga;
        document.getElementById('prt-stok').value = item.stok;
        document.getElementById('prt-satuan').value = item.satuan;
        document.getElementById('prt-minstok').value = item.minStok;
      }
    } else {
      document.getElementById('modalSparepartTitle').textContent = 'Tambah Sparepart Baru';
      document.getElementById('prt-kode').value = 'SP-' + String(store.list('sparepart').length + 1).padStart(3, '0');
    }
    window.jQuery('#modalSparepart').modal('show');
  };

  document.getElementById('form-sparepart').addEventListener('submit', (e) => {
    e.preventDefault();
    store.saveItem('sparepart', {
      id: document.getElementById('prt-id').value || undefined,
      kode: document.getElementById('prt-kode').value.trim().toUpperCase(),
      nama: document.getElementById('prt-nama').value.trim(),
      kategori: document.getElementById('prt-kategori').value,
      harga: Number(document.getElementById('prt-harga').value) || 0,
      stok: Number(document.getElementById('prt-stok').value) || 0,
      satuan: document.getElementById('prt-satuan').value.trim(),
      minStok: Number(document.getElementById('prt-minstok').value) || 5
    });
    window.jQuery('#modalSparepart').modal('hide');
    renderAll();
  });

  // --- CRUD 4: PAKET LAYANAN & MEKANIK ---
  function renderLayananTable() {
    const q = (document.getElementById('search-layanan').value || '').toLowerCase();
    const rows = store.list('layanan').filter((l) => {
      return !q || l.nama.toLowerCase().includes(q) || l.kategori.toLowerCase().includes(q) || l.kode.toLowerCase().includes(q);
    });

    document.getElementById('tbody-layanan').innerHTML = rows.map((l) => `
      <tr>
        <td><strong>${l.kode}</strong></td>
        <td>${l.nama}</td>
        <td>${l.kategori}</td>
        <td><span class="badge badge-light border">${l.jenisKendaraan}</span></td>
        <td>${l.estimasi}</td>
        <td class="font-weight-bold">${store.formatRupiah(l.harga)}</td>
        <td>
          <button type="button" class="btn btn-xs btn-info" onclick="openLayananModal('${l.id}')"><i class="fas fa-edit"></i></button>
          <button type="button" class="btn btn-xs btn-danger" onclick="deleteEntity('layanan','${l.id}')"><i class="fas fa-trash"></i></button>
        </td>
      </tr>
    `).join('') || '<tr><td colspan="7" class="text-center text-muted py-4">Tidak ada paket layanan ditemukan.</td></tr>';

    document.getElementById('footer-layanan').textContent = `Menampilkan ${rows.length} dari ${store.list('layanan').length} paket layanan`;

    document.getElementById('tbody-mekanik').innerHTML = store.list('mekanik').map((m) => `
      <tr>
        <td><strong>${m.kode}</strong></td>
        <td>${m.nama}</td>
        <td>${m.spesialisasi}</td>
        <td>${m.telepon}</td>
        <td><span class="badge ${m.status === 'Tersedia' ? 'badge-success' : 'badge-warning'}">${m.status}</span></td>
      </tr>
    `).join('');
  }

  window.openLayananModal = function (id) {
    const form = document.getElementById('form-layanan');
    form.reset();
    document.getElementById('lyn-id').value = '';
    if (id) {
      const item = store.getById('layanan', id);
      if (item) {
        document.getElementById('modalLayananTitle').textContent = 'Edit Paket Layanan — ' + item.kode;
        document.getElementById('lyn-id').value = item.id;
        document.getElementById('lyn-kode').value = item.kode;
        document.getElementById('lyn-nama').value = item.nama;
        document.getElementById('lyn-kategori').value = item.kategori;
        document.getElementById('lyn-jenis').value = item.jenisKendaraan;
        document.getElementById('lyn-estimasi').value = item.estimasi;
        document.getElementById('lyn-harga').value = item.harga;
        document.getElementById('lyn-deskripsi').value = item.deskripsi;
      }
    } else {
      document.getElementById('modalLayananTitle').textContent = 'Tambah Paket Layanan';
      document.getElementById('lyn-kode').value = 'SRV-' + String(store.list('layanan').length + 1).padStart(3, '0');
    }
    window.jQuery('#modalLayanan').modal('show');
  };

  document.getElementById('form-layanan').addEventListener('submit', (e) => {
    e.preventDefault();
    const existing = document.getElementById('lyn-id').value ? store.getById('layanan', document.getElementById('lyn-id').value) : null;
    const jenis = document.getElementById('lyn-jenis').value;
    store.saveItem('layanan', {
      id: document.getElementById('lyn-id').value || undefined,
      kode: document.getElementById('lyn-kode').value.trim().toUpperCase(),
      nama: document.getElementById('lyn-nama').value.trim(),
      kategori: document.getElementById('lyn-kategori').value.trim(),
      jenisKendaraan: jenis,
      estimasi: document.getElementById('lyn-estimasi').value.trim(),
      harga: Number(document.getElementById('lyn-harga').value) || 0,
      gambar: existing ? existing.gambar : (jenis === 'Motor' ? 'assets/img/service-motor.svg' : 'assets/img/service-mesin.svg'),
      populer: existing ? existing.populer : false,
      deskripsi: document.getElementById('lyn-deskripsi').value.trim() || 'Layanan perawatan kendaraan standar bengkel resmi NF AutoCare.'
    });
    window.jQuery('#modalLayanan').modal('hide');
    renderAll();
  });

  // --- DELETE HANDLER ---
  window.deleteEntity = function (entity, id) {
    if (confirm('Yakin ingin menghapus data ini?')) {
      store.deleteItem(entity, id);
      renderAll();
    }
  };

  // --- SEARCH & FILTER LISTENERS ---
  ['search-servis', 'filter-servis-status'].forEach((id) => {
    document.getElementById(id).addEventListener('input', renderServisTable);
    document.getElementById(id).addEventListener('change', renderServisTable);
  });
  ['search-pelanggan', 'filter-pelanggan-jenis'].forEach((id) => {
    document.getElementById(id).addEventListener('input', renderPelangganTable);
    document.getElementById(id).addEventListener('change', renderPelangganTable);
  });
  ['search-sparepart', 'filter-sparepart-kategori'].forEach((id) => {
    document.getElementById(id).addEventListener('input', renderSparepartTable);
    document.getElementById(id).addEventListener('change', renderSparepartTable);
  });
  document.getElementById('search-layanan').addEventListener('input', renderLayananTable);

  function renderAll() {
    renderDashboard();
    renderServisTable();
    renderPelangganTable();
    renderSparepartTable();
    renderLayananTable();
  }

  renderAll();
});
