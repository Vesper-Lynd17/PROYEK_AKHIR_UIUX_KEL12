/**
 * NF AutoCare - Modul CRUD Paket Layanan & Daftar Mekanik
 * Mengelola dua tabel pada view Paket Layanan & Mekanik beserta modal masing-masing.
 */
(function (global) {
  const Admin = global.NFAdmin;
  const H = Admin.helpers;

  function renderLayanan() {
    const store = H.getStore();
    const q = H.val('search-layanan');
    const all = store.list('layanan');
    const rows = all.filter((l) => H.matchesQuery(l, ['kode', 'nama', 'kategori'], q));

    H.renderTable({
      tbodyId: 'tbody-layanan',
      footerId: 'footer-layanan',
      rows,
      totalCount: all.length,
      colSpan: 7,
      emptyText: 'Tidak ada paket layanan ditemukan.',
      footerLabel: 'paket layanan',
      rowHtml: (l) => `
        <tr>
          <td><strong>${H.esc(l.kode)}</strong></td>
          <td>${H.esc(l.nama)}</td>
          <td>${H.esc(l.kategori)}</td>
          <td><span class="badge badge-light border">${H.esc(l.jenisKendaraan)}</span></td>
          <td>${H.esc(l.estimasi)}</td>
          <td class="font-weight-bold">${store.formatRupiah(l.harga)}</td>
          <td>${H.actionButtons('layanan', l.id)}</td>
        </tr>
      `
    });
  }

  function renderMekanik() {
    const store = H.getStore();
    const q = H.val('search-mekanik');
    const all = store.list('mekanik');
    const rows = all.filter((m) => H.matchesQuery(m, ['kode', 'nama', 'spesialisasi'], q));

    H.renderTable({
      tbodyId: 'tbody-mekanik',
      footerId: 'footer-mekanik',
      rows,
      totalCount: all.length,
      colSpan: 6,
      emptyText: 'Tidak ada data mekanik ditemukan.',
      footerLabel: 'mekanik',
      rowHtml: (m) => {
        const badgeCls = m.status === 'Tersedia' ? 'badge-success' : (m.status === 'Cuti' ? 'badge-secondary' : 'badge-warning');
        return `
          <tr>
            <td><strong>${H.esc(m.kode)}</strong></td>
            <td>${H.esc(m.nama)}</td>
            <td>${H.esc(m.spesialisasi)}</td>
            <td>${H.esc(m.telepon)}</td>
            <td><span class="badge ${badgeCls}">${H.esc(m.status)}</span></td>
            <td>${H.actionButtons('mekanik', m.id)}</td>
          </tr>
        `;
      }
    });
  }

  function openLayananModal(id) {
    const store = H.getStore();
    H.openFormModal({
      modalId: 'modalLayanan',
      formId: 'form-layanan',
      titleId: 'modalLayananTitle',
      idInputId: 'lyn-id',
      addTitle: 'Tambah Paket Layanan',
      editTitle: (item) => 'Edit Paket Layanan — ' + item.kode,
      id,
      entity: 'layanan',
      onNew: () => {
        H.setVal('lyn-kode', store.nextCode('layanan'));
      },
      onFill: (item) => {
        H.setVal('lyn-kode', item.kode);
        H.setVal('lyn-nama', item.nama);
        H.setVal('lyn-kategori', item.kategori);
        H.setVal('lyn-jenis', item.jenisKendaraan);
        H.setVal('lyn-estimasi', item.estimasi);
        H.setVal('lyn-harga', item.harga);
        H.setVal('lyn-deskripsi', item.deskripsi);
      }
    });
  }

  function openMekanikModal(id) {
    const store = H.getStore();
    H.openFormModal({
      modalId: 'modalMekanik',
      formId: 'form-mekanik',
      titleId: 'modalMekanikTitle',
      idInputId: 'mek-id',
      addTitle: 'Tambah Mekanik Baru',
      editTitle: (item) => 'Edit Mekanik — ' + item.kode,
      id,
      entity: 'mekanik',
      onNew: () => {
        H.setVal('mek-kode', store.nextCode('mekanik'));
      },
      onFill: (item) => {
        H.setVal('mek-kode', item.kode);
        H.setVal('mek-nama', item.nama);
        H.setVal('mek-spesialisasi', item.spesialisasi);
        H.setVal('mek-telepon', item.telepon);
        H.setVal('mek-status', item.status);
      }
    });
  }

  function bindEvents(onChanged) {
    const store = H.getStore();

    H.byId('form-layanan').addEventListener('submit', (e) => {
      e.preventDefault();
      const editingId = H.val('lyn-id');
      const existing = editingId ? store.getById('layanan', editingId) : null;
      const jenis = H.val('lyn-jenis');
      const defaultImage = jenis === 'Motor' ? 'FRONTEND/assets/img/service-motor.svg' : 'FRONTEND/assets/img/service-mesin.svg';

      store.saveItem('layanan', {
        id: editingId || undefined,
        kode: H.val('lyn-kode').trim().toUpperCase(),
        nama: H.val('lyn-nama').trim(),
        kategori: H.val('lyn-kategori').trim(),
        jenisKendaraan: jenis,
        estimasi: H.val('lyn-estimasi').trim(),
        harga: Math.max(0, Number(H.val('lyn-harga')) || 0),
        gambar: existing ? existing.gambar : defaultImage,
        populer: existing ? existing.populer : false,
        deskripsi: H.val('lyn-deskripsi').trim() || 'Layanan perawatan kendaraan standar bengkel resmi NF AutoCare.'
      });

      H.hideModal('modalLayanan');
      onChanged();
    });

    H.byId('form-mekanik').addEventListener('submit', (e) => {
      e.preventDefault();
      store.saveItem('mekanik', {
        id: H.val('mek-id') || undefined,
        kode: H.val('mek-kode').trim().toUpperCase(),
        nama: H.val('mek-nama').trim(),
        spesialisasi: H.val('mek-spesialisasi').trim(),
        telepon: H.val('mek-telepon').trim(),
        status: H.val('mek-status')
      });

      H.hideModal('modalMekanik');
      onChanged();
    });

    H.bindFilterInputs(['search-layanan'], renderLayanan);
    H.bindFilterInputs(['search-mekanik'], renderMekanik);
  }

  Admin.modules.layanan = { render: renderLayanan, openModal: openLayananModal, bindEvents };
  Admin.modules.mekanik = { render: renderMekanik, openModal: openMekanikModal };
})(window);
