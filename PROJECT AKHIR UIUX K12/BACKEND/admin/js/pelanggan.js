/**
 * NF AutoCare - Modul CRUD Pelanggan & Kendaraan
 * Mengelola daftar pelanggan, filter jenis kendaraan, dan modal tambah/edit pelanggan.
 */
(function (global) {
  const Admin = global.NFAdmin;
  const H = Admin.helpers;

  function render() {
    const store = H.getStore();
    const q = H.val('search-pelanggan');
    const jenisFilter = H.val('filter-pelanggan-jenis');
    const all = store.list('pelanggan');
    const rows = all.filter((p) => {
      const matchJenis = jenisFilter === 'Semua' || p.jenisKendaraan === jenisFilter;
      return matchJenis && H.matchesQuery(p, ['kode', 'nama', 'telepon', 'merkModel', 'nopol'], q);
    });

    H.renderTable({
      tbodyId: 'tbody-pelanggan',
      footerId: 'footer-pelanggan',
      rows,
      totalCount: all.length,
      colSpan: 8,
      emptyText: 'Tidak ada data pelanggan ditemukan.',
      footerLabel: 'data pelanggan',
      rowHtml: (p) => `
        <tr>
          <td><strong>${H.esc(p.kode)}</strong></td>
          <td>${H.esc(p.nama)}<br><small class="text-muted">${H.esc(p.alamat)}</small></td>
          <td>${H.esc(p.telepon)}</td>
          <td><span class="badge ${p.jenisKendaraan === 'Mobil' ? 'badge-primary' : 'badge-warning'}">${H.esc(p.jenisKendaraan)}</span></td>
          <td>${H.esc(p.merkModel)}</td>
          <td class="font-weight-bold">${H.esc(p.nopol)}</td>
          <td>${H.esc(p.tahun)}</td>
          <td>${H.actionButtons('pelanggan', p.id)}</td>
        </tr>
      `
    });
  }

  function openModal(id) {
    H.openFormModal({
      modalId: 'modalPelanggan',
      formId: 'form-pelanggan',
      titleId: 'modalPelangganTitle',
      idInputId: 'plg-id',
      addTitle: 'Tambah Pelanggan Baru',
      editTitle: (item) => 'Edit Pelanggan — ' + item.kode,
      id,
      entity: 'pelanggan',
      onFill: (item) => {
        H.setVal('plg-nama', item.nama);
        H.setVal('plg-telepon', item.telepon);
        H.setVal('plg-email', item.email && item.email !== '-' ? item.email : '');
        H.setVal('plg-alamat', item.alamat);
        H.setVal('plg-jenis', item.jenisKendaraan);
        H.setVal('plg-merk', item.merkModel);
        H.setVal('plg-nopol', item.nopol);
        H.setVal('plg-tahun', item.tahun);
      }
    });
  }

  function bindEvents(onChanged) {
    const store = H.getStore();

    H.byId('form-pelanggan').addEventListener('submit', (e) => {
      e.preventDefault();
      store.saveItem('pelanggan', {
        id: H.val('plg-id') || undefined,
        nama: H.val('plg-nama').trim(),
        telepon: H.val('plg-telepon').trim(),
        email: H.val('plg-email').trim(),
        alamat: H.val('plg-alamat').trim() || '-',
        jenisKendaraan: H.val('plg-jenis'),
        merkModel: H.val('plg-merk').trim(),
        nopol: H.val('plg-nopol').trim().toUpperCase(),
        tahun: H.val('plg-tahun').trim() || '2023'
      });

      H.hideModal('modalPelanggan');
      onChanged();
    });

    H.bindFilterInputs(['search-pelanggan', 'filter-pelanggan-jenis'], render);
  }

  Admin.modules.pelanggan = { render, openModal, bindEvents };
})(window);
