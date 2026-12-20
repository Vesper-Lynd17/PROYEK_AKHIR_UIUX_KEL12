/**
 * NF AutoCare - Modul CRUD Sparepart & Stok Gudang
 * Mengelola inventaris suku cadang, indikator stok menipis, filter kategori, dan modal tambah/edit.
 */
(function (global) {
  const Admin = global.NFAdmin;
  const H = Admin.helpers;

  function render() {
    const store = H.getStore();
    const q = H.val('search-sparepart');
    const katFilter = H.val('filter-sparepart-kategori');
    const all = store.list('sparepart');
    const rows = all.filter((p) => {
      const matchKat = katFilter === 'Semua' || p.kategori === katFilter;
      return matchKat && H.matchesQuery(p, ['kode', 'nama', 'kategori'], q);
    });

    H.renderTable({
      tbodyId: 'tbody-sparepart',
      footerId: 'footer-sparepart',
      rows,
      totalCount: all.length,
      colSpan: 7,
      emptyText: 'Tidak ada data sparepart ditemukan.',
      footerLabel: 'item sparepart',
      rowHtml: (p) => {
        const isLow = Number(p.stok) <= Number(p.minStok);
        return `
          <tr>
            <td><strong>${H.esc(p.kode)}</strong></td>
            <td>${H.esc(p.nama)}</td>
            <td>${H.esc(p.kategori)}</td>
            <td><strong>${Number(p.stok) || 0}</strong> ${H.esc(p.satuan)}</td>
            <td class="font-weight-bold">${store.formatRupiah(p.harga)}</td>
            <td>${isLow ? '<span class="badge badge-danger">Stok Menipis</span>' : '<span class="badge badge-success">Aman</span>'}</td>
            <td>${H.actionButtons('sparepart', p.id)}</td>
          </tr>
        `;
      }
    });
  }

  function openModal(id) {
    const store = H.getStore();
    H.openFormModal({
      modalId: 'modalSparepart',
      formId: 'form-sparepart',
      titleId: 'modalSparepartTitle',
      idInputId: 'prt-id',
      addTitle: 'Tambah Sparepart Baru',
      editTitle: (item) => 'Edit Sparepart — ' + item.kode,
      id,
      entity: 'sparepart',
      onNew: () => {
        H.setVal('prt-kode', store.nextCode('sparepart'));
      },
      onFill: (item) => {
        H.setVal('prt-kode', item.kode);
        H.setVal('prt-nama', item.nama);
        H.setVal('prt-kategori', item.kategori);
        H.setVal('prt-harga', item.harga);
        H.setVal('prt-stok', item.stok);
        H.setVal('prt-satuan', item.satuan);
        H.setVal('prt-minstok', item.minStok);
      }
    });
  }

  function bindEvents(onChanged) {
    const store = H.getStore();

    H.byId('form-sparepart').addEventListener('submit', (e) => {
      e.preventDefault();
      const rawMinStok = H.val('prt-minstok').trim();
      const minStok = rawMinStok === '' ? 5 : Math.max(0, Number(rawMinStok) || 0);

      store.saveItem('sparepart', {
        id: H.val('prt-id') || undefined,
        kode: H.val('prt-kode').trim().toUpperCase(),
        nama: H.val('prt-nama').trim(),
        kategori: H.val('prt-kategori'),
        harga: Math.max(0, Number(H.val('prt-harga')) || 0),
        stok: Math.max(0, Number(H.val('prt-stok')) || 0),
        satuan: H.val('prt-satuan').trim(),
        minStok
      });

      H.hideModal('modalSparepart');
      onChanged();
    });

    H.bindFilterInputs(['search-sparepart', 'filter-sparepart-kategori'], render);
  }

  Admin.modules.sparepart = { render, openModal, bindEvents };
})(window);
