/**
 * NF AutoCare - Shared Backend Helpers & Namespace
 * Menyediakan utilitas DOM, tabel, filter, modal, dan badge status untuk seluruh modul admin.
 */
(function (global) {
  const Admin = (global.NFAdmin = global.NFAdmin || { modules: {} });

  function getStore() {
    return global.NFStore || null;
  }

  function esc(value) {
    const store = getStore();
    return store ? store.escapeHtml(value) : String(value ?? '');
  }

  function byId(id) {
    return document.getElementById(id);
  }

  function val(id) {
    const el = byId(id);
    return el ? el.value : '';
  }

  function setVal(id, value) {
    const el = byId(id);
    if (el) el.value = value ?? '';
  }

  function showModal(modalId) {
    if (global.jQuery) {
      global.jQuery('#' + modalId).modal('show');
    }
  }

  function hideModal(modalId) {
    if (global.jQuery) {
      global.jQuery('#' + modalId).modal('hide');
    }
  }

  /**
   * Merender badge status pengerjaan servis dengan warna AdminLTE.
   */
  function statusBadge(status) {
    const map = {
      Menunggu: 'badge-warning',
      Dikerjakan: 'badge-primary',
      Selesai: 'badge-success',
      Diambil: 'badge-secondary'
    };
    return `<span class="badge ${map[status] || 'badge-light'} badge-status">${esc(status)}</span>`;
  }

  /**
   * Mencocokkan kata kunci pencarian terhadap daftar properti item.
   */
  function matchesQuery(item, fields, query) {
    const q = (query || '').trim().toLowerCase();
    if (!q) return true;
    return fields.some((field) => String(item[field] || '').toLowerCase().includes(q));
  }

  /**
   * Merender isi tbody dan teks jumlah pada footer tabel secara seragam.
   */
  function renderTable({ tbodyId, footerId, rows, totalCount, colSpan, emptyText, footerLabel, rowHtml }) {
    const tbody = byId(tbodyId);
    if (tbody) {
      tbody.innerHTML = rows.length
        ? rows.map(rowHtml).join('')
        : `<tr><td colspan="${colSpan}" class="text-center text-muted py-4">${esc(emptyText)}</td></tr>`;
    }
    const footer = footerId ? byId(footerId) : null;
    if (footer) {
      footer.textContent = `Menampilkan ${rows.length} dari ${totalCount} ${footerLabel}`;
    }
  }

  /**
   * Membuka modal CRUD (mode Tambah atau Edit) dengan reset form standar.
   */
  function openFormModal({ modalId, formId, titleId, idInputId, addTitle, editTitle, id, entity, onFill, onNew }) {
    const store = getStore();
    const form = byId(formId);
    if (form) form.reset();
    setVal(idInputId, '');

    if (id && store) {
      const item = store.getById(entity, id);
      if (item) {
        const titleEl = byId(titleId);
        if (titleEl) titleEl.textContent = typeof editTitle === 'function' ? editTitle(item) : editTitle;
        setVal(idInputId, item.id);
        if (onFill) onFill(item);
        showModal(modalId);
        return;
      }
    }

    const titleEl = byId(titleId);
    if (titleEl) titleEl.textContent = addTitle;
    if (onNew) onNew();
    showModal(modalId);
  }

  /**
   * Mengikat event input & change ke daftar elemen filter/pencarian.
   */
  function bindFilterInputs(ids, handler) {
    ids.forEach((id) => {
      const el = byId(id);
      if (!el) return;
      el.addEventListener('input', handler);
      el.addEventListener('change', handler);
    });
  }

  /**
   * Membuat tombol aksi Edit dan Hapus berbasis data-action untuk event delegation.
   */
  function actionButtons(entity, id) {
    const safeEntity = esc(entity);
    const safeId = esc(id);
    return `
      <button type="button" class="btn btn-xs btn-info" title="Edit" data-action="open-modal" data-entity="${safeEntity}" data-id="${safeId}">
        <i class="fas fa-edit"></i>
      </button>
      <button type="button" class="btn btn-xs btn-danger" title="Hapus" data-action="delete-item" data-entity="${safeEntity}" data-id="${safeId}">
        <i class="fas fa-trash"></i>
      </button>
    `;
  }

  Admin.helpers = {
    getStore,
    esc,
    byId,
    val,
    setVal,
    showModal,
    hideModal,
    statusBadge,
    matchesQuery,
    renderTable,
    openFormModal,
    bindFilterInputs,
    actionButtons
  };
})(window);
