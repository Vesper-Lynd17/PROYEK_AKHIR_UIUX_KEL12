(function (global) {
  const Admin = global.NFAdmin;
  const H = Admin.helpers;

  function ensureOptionExists(selectEl, value, label, attrs) {
    if (!selectEl || !value) return;
    const exists = Array.from(selectEl.options).some((opt) => opt.value === value);
    if (exists) return;

    const opt = document.createElement('option');
    opt.value = value;
    opt.textContent = label;
    if (attrs) {
      Object.entries(attrs).forEach(([k, v]) => opt.setAttribute(k, String(v)));
    }
    selectEl.appendChild(opt);
  }

  function populateDropdowns() {
    const store = H.getStore();
    const lynSelect = H.byId('srv-layanan');
    const mekSelect = H.byId('srv-mekanik');
    if (lynSelect) {
      lynSelect.innerHTML = store.list('layanan')
        .map((l) => `<option value="${H.esc(l.id)}" data-harga="${Number(l.harga) || 0}">${H.esc(l.nama)} (${store.formatRupiah(l.harga)})</option>`)
        .join('');
    }
    if (mekSelect) {
      mekSelect.innerHTML = '<option value="Belum Ditugaskan">Belum Ditugaskan</option>' +
        store.list('mekanik')
          .map((m) => `<option value="${H.esc(m.nama)}">${H.esc(m.nama)} — ${H.esc(m.spesialisasi)}</option>`)
          .join('');
    }
  }

  function render() {
    const store = H.getStore();
    const q = H.val('search-servis');
    const stFilter = H.val('filter-servis-status');
    const all = store.list('servis');
    const rows = all.filter((s) => {
      const matchStatus = stFilter === 'Semua' || s.status === stFilter;
      return matchStatus && H.matchesQuery(s, ['kode', 'pelangganNama', 'nopol', 'merkModel', 'layananNama'], q);
    });

    H.renderTable({
      tbodyId: 'tbody-servis',
      footerId: 'footer-servis',
      rows,
      totalCount: all.length,
      colSpan: 9,
      emptyText: 'Tidak ada data servis sesuai pencarian.',
      footerLabel: 'data booking & servis',
      rowHtml: (s) => `
        <tr>
          <td><strong>${H.esc(s.kode)}</strong></td>
          <td>${H.esc(s.pelangganNama)}<br><small class="text-muted">${H.esc(s.telepon)}</small></td>
          <td><span class="badge badge-light border">${H.esc(s.jenisKendaraan)}</span> ${H.esc(s.merkModel)}<br><small class="font-weight-bold text-primary">${H.esc(s.nopol)}</small></td>
          <td>${H.esc(s.layananNama)}</td>
          <td>${H.esc(s.mekanik)}</td>
          <td>${H.esc(s.tanggal)}<br><small class="text-muted">${H.esc(s.jam)} WIB</small></td>
          <td class="font-weight-bold">${store.formatRupiah(s.biaya)}</td>
          <td>${H.statusBadge(s.status)}</td>
          <td>
            <button type="button" class="btn btn-xs btn-secondary" title="Struk" data-action="view-invoice" data-id="${H.esc(s.id)}"><i class="fas fa-receipt"></i></button>
            ${H.actionButtons('servis', s.id)}
          </td>
        </tr>
      `
    });
  }

  function openModal(id) {
    const store = H.getStore();
    populateDropdowns();

    H.openFormModal({
      modalId: 'modalServis',
      formId: 'form-servis',
      titleId: 'modalServisTitle',
      idInputId: 'srv-id',
      addTitle: 'Tambah Order Servis Baru',
      editTitle: (item) => 'Edit Order Servis — ' + item.kode,
      id,
      entity: 'servis',
      onNew: () => {
        H.setVal('srv-tanggal', store.getLocalTodayISO());
        const lynSelect = H.byId('srv-layanan');
        const firstOpt = lynSelect && lynSelect.options[0];
        if (firstOpt) H.setVal('srv-biaya', firstOpt.getAttribute('data-harga'));
      },
      onFill: (item) => {
        H.setVal('srv-pelanggan', item.pelangganNama);
        H.setVal('srv-telepon', item.telepon);
        H.setVal('srv-jenis', item.jenisKendaraan);
        H.setVal('srv-merk', item.merkModel);
        H.setVal('srv-nopol', item.nopol);

        const lynSelect = H.byId('srv-layanan');
        if (item.layananId && lynSelect) {
          ensureOptionExists(lynSelect, item.layananId, `${item.layananNama || 'Layanan'} (Arsip)`, { 'data-harga': item.biaya || 0 });
          lynSelect.value = item.layananId;
        }

        const mekSelect = H.byId('srv-mekanik');
        if (item.mekanik && mekSelect) {
          ensureOptionExists(mekSelect, item.mekanik, item.mekanik);
          mekSelect.value = item.mekanik;
        }

        H.setVal('srv-tanggal', item.tanggal);
        H.setVal('srv-jam', item.jam);
        H.setVal('srv-biaya', item.biaya);
        H.setVal('srv-status', item.status);
        H.setVal('srv-keluhan', item.keluhan);
      }
    });
  }

  function viewInvoice(id) {
    const store = H.getStore();
    const s = store.getById('servis', id);
    if (!s) return;

    const body = H.byId('invoice-body');
    if (body) {
      body.innerHTML = `
        <div class="text-center border-bottom pb-3 mb-3">
          <h4 class="font-weight-bold mb-0">BENGKEL NF AUTOCARE</h4>
          <small class="text-muted">Jl. Lenteng Agung Raya No. 20, Jakarta Selatan</small>
        </div>
        <table class="table table-sm table-borderless mb-3">
          <tr><td class="text-muted">Kode Booking</td><td class="font-weight-bold text-right">${H.esc(s.kode)}</td></tr>
          <tr><td class="text-muted">Pelanggan</td><td class="text-right">${H.esc(s.pelangganNama)} (${H.esc(s.telepon)})</td></tr>
          <tr><td class="text-muted">Kendaraan</td><td class="text-right">${H.esc(s.merkModel)} • <strong>${H.esc(s.nopol)}</strong></td></tr>
          <tr><td class="text-muted">Jadwal Servis</td><td class="text-right">${H.esc(s.tanggal)} (${H.esc(s.jam)} WIB)</td></tr>
          <tr><td class="text-muted">Mekanik</td><td class="text-right">${H.esc(s.mekanik)}</td></tr>
          <tr><td class="text-muted">Status</td><td class="text-right">${H.statusBadge(s.status)}</td></tr>
        </table>
        <div class="p-3 bg-light rounded border">
          <div class="d-flex justify-content-between font-weight-bold">
            <span>${H.esc(s.layananNama)}</span>
            <span>${store.formatRupiah(s.biaya)}</span>
          </div>
          <small class="text-muted d-block mt-1">Catatan: ${H.esc(s.keluhan)}</small>
        </div>
      `;
    }
    H.showModal('modalInvoice');
  }

  function bindEvents(onChanged) {
    const store = H.getStore();

    H.byId('srv-layanan').addEventListener('change', (e) => {
      const opt = e.target.options[e.target.selectedIndex];
      if (opt && !H.val('srv-id')) {
        H.setVal('srv-biaya', opt.getAttribute('data-harga') || 0);
      }
    });

    H.byId('form-servis').addEventListener('submit', (e) => {
      e.preventDefault();
      const editingId = H.val('srv-id');
      const prevOrder = editingId ? store.getById('servis', editingId) : null;
      const layananId = H.val('srv-layanan');
      const lynObj = store.getById('layanan', layananId);
      const fallbackNama = prevOrder && prevOrder.layananId === layananId ? prevOrder.layananNama : 'Servis Umum';

      store.saveItem('servis', {
        id: editingId || undefined,
        pelangganNama: H.val('srv-pelanggan').trim(),
        telepon: H.val('srv-telepon').trim(),
        jenisKendaraan: H.val('srv-jenis'),
        merkModel: H.val('srv-merk').trim(),
        nopol: H.val('srv-nopol').trim().toUpperCase(),
        layananId,
        layananNama: lynObj ? lynObj.nama : fallbackNama,
        mekanik: H.val('srv-mekanik'),
        tanggal: H.val('srv-tanggal'),
        jam: H.val('srv-jam').trim(),
        biaya: Math.max(0, Number(H.val('srv-biaya')) || 0),
        status: H.val('srv-status'),
        keluhan: H.val('srv-keluhan').trim() || '-'
      });

      H.hideModal('modalServis');
      onChanged();
    });

    H.bindFilterInputs(['search-servis', 'filter-servis-status'], render);
  }

  Admin.modules.servis = { render, openModal, viewInvoice, bindEvents };
})(window);
