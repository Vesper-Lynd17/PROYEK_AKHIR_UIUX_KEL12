/**
 * NF AutoCare - AdminLTE Backend Entry Point
 * Mengatur autentikasi sesi, navigasi antar-view, event delegation aksi CRUD, dan inisialisasi modul.
 */
(function (global) {
  const Admin = global.NFAdmin;
  const H = Admin.helpers;

  const VIEW_CONFIG = {
    dashboard: { title: 'Dashboard Bengkel', breadcrumb: 'Dashboard' },
    servis: { title: 'Manajemen Booking & Servis (CRUD)', breadcrumb: 'Booking & Servis' },
    pelanggan: { title: 'Data Pelanggan & Kendaraan (CRUD)', breadcrumb: 'Pelanggan & Kendaraan' },
    sparepart: { title: 'Data Sparepart & Stok Gudang (CRUD)', breadcrumb: 'Sparepart & Stok' },
    layanan: { title: 'Paket Layanan & Mekanik (CRUD)', breadcrumb: 'Paket Layanan & Mekanik' }
  };

  function renderAll() {
    Object.values(Admin.modules).forEach((mod) => {
      if (typeof mod.render === 'function') mod.render();
    });
  }

  function initSessionHeader(store) {
    const session = store.getSession();
    if (session && session.role !== 'Admin' && session.role !== 'Mekanik') {
      global.alert('Akses ditolak: Akun Pelanggan tidak memiliki akses ke Panel AdminLTE. Silakan login sebagai Admin atau Mekanik.');
      global.location.href = '../../login.html';
      return false;
    }

    const badge = H.byId('admin-user-badge');
    const sideName = H.byId('sidebar-user-name');
    const sideRole = H.byId('sidebar-user-role');

    if (session) {
      if (badge) badge.textContent = `${session.nama} (${session.role})`;
      if (sideName) sideName.textContent = session.nama;
      if (sideRole) sideRole.textContent = session.role;
    } else {
      if (badge) badge.textContent = 'Mode Demo Admin';
      if (sideName) sideName.textContent = 'Mode Demo Admin';
      if (sideRole) sideRole.textContent = 'Demo Presenter';
    }
    return true;
  }

  function switchView(viewName) {
    const target = VIEW_CONFIG[viewName] ? viewName : 'dashboard';
    document.querySelectorAll('.section-view').forEach((v) => v.classList.remove('active'));

    const activeEl = H.byId('view-' + target);
    if (activeEl) activeEl.classList.add('active');

    document.querySelectorAll('[data-nav]').forEach((link) => {
      if (link.classList.contains('nav-link')) {
        link.classList.toggle('active', link.getAttribute('data-nav') === target);
      }
    });

    const pageTitle = H.byId('page-title');
    const breadcrumb = H.byId('breadcrumb-current');
    if (pageTitle) pageTitle.textContent = VIEW_CONFIG[target].title;
    if (breadcrumb) breadcrumb.textContent = VIEW_CONFIG[target].breadcrumb;

    if (global.location.hash !== '#' + target) {
      global.history.replaceState(null, '', '#' + target);
    }
    if (global.innerWidth < 992 && document.body.classList.contains('sidebar-open')) {
      document.body.classList.remove('sidebar-open');
    }
  }

  function bindNavigation() {
    document.querySelectorAll('[data-nav]').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.preventDefault();
        switchView(el.getAttribute('data-nav'));
      });
    });

    if (global.location.hash) {
      switchView(global.location.hash.replace('#', ''));
    }
  }

  function bindGlobalActions(store) {
    H.byId('btn-admin-logout').addEventListener('click', () => {
      store.logout();
      global.location.href = '../../login.html';
    });

    H.byId('btn-reset-demo').addEventListener('click', () => {
      if (global.confirm('Kembalikan seluruh data bengkel ke data demo awal?')) {
        store.resetDemo();
        renderAll();
      }
    });

    document.addEventListener('click', (e) => {
      const trigger = e.target.closest('[data-action]');
      if (!trigger) return;

      const action = trigger.getAttribute('data-action');
      const entity = trigger.getAttribute('data-entity');
      const id = trigger.getAttribute('data-id') || null;

      if (action === 'open-modal' && entity && Admin.modules[entity]) {
        Admin.modules[entity].openModal(id);
      } else if (action === 'view-invoice' && id && Admin.modules.servis) {
        Admin.modules.servis.viewInvoice(id);
      } else if (action === 'delete-item' && entity && id) {
        if (global.confirm('Yakin ingin menghapus data ini?')) {
          store.deleteItem(entity, id);
          renderAll();
        }
      } else if (action === 'print-invoice') {
        global.print();
      }
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    const store = H.getStore();
    if (!store) return;
    if (!initSessionHeader(store)) return;

    global.addEventListener('storage', (event) => {
      if (event.key === 'nf_autocare_db_v1' || event.key === null) {
        renderAll();
      }
    });

    bindNavigation();
    bindGlobalActions(store);

    Object.values(Admin.modules).forEach((mod) => {
      if (typeof mod.bindEvents === 'function') mod.bindEvents(renderAll);
    });

    renderAll();
  });
})(window);
