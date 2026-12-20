/**
 * NF AutoCare - Modul Dashboard Bengkel
 * Merender KPI ringkasan, badge jumlah menu, tabel antrian terbaru, dan grafik Chart.js.
 */
(function (global) {
  const Admin = global.NFAdmin;
  const H = Admin.helpers;
  let statusChartInstance = null;

  function renderStatusChart(servis) {
    const ctx = H.byId('status-chart');
    if (!ctx || !global.Chart) return;

    const statuses = ['Menunggu', 'Dikerjakan', 'Selesai', 'Diambil'];
    const dataCounts = statuses.map((st) => servis.filter((s) => s.status === st).length);

    if (statusChartInstance) statusChartInstance.destroy();
    statusChartInstance = new global.Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: statuses,
        datasets: [{
          data: dataCounts,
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

  function render() {
    const store = H.getStore();
    if (!store) return;

    const servis = store.list('servis');
    const pelanggan = store.list('pelanggan');
    const sparepart = store.list('sparepart');

    const aktif = servis.filter((s) => s.status === 'Menunggu' || s.status === 'Dikerjakan').length;
    const totalOmzet = servis.reduce((acc, cur) => acc + (Number(cur.biaya) || 0), 0);
    const lowStock = sparepart.filter((p) => Number(p.stok) <= Number(p.minStok)).length;

    H.byId('kpi-total-servis').textContent = servis.length;
    H.byId('kpi-proses').textContent = aktif;
    H.byId('kpi-omzet').textContent = store.formatRupiah(totalOmzet);
    H.byId('kpi-low-stock').textContent = lowStock;

    H.byId('badge-count-servis').textContent = servis.length;
    H.byId('badge-count-pelanggan').textContent = pelanggan.length;
    H.byId('badge-count-sparepart').textContent = sparepart.length;

    H.renderTable({
      tbodyId: 'dashboard-recent-tbody',
      rows: servis.slice(0, 5),
      totalCount: servis.length,
      colSpan: 4,
      emptyText: 'Belum ada data servis.',
      footerLabel: '',
      rowHtml: (s) => `
        <tr>
          <td><strong>${H.esc(s.kode)}</strong></td>
          <td>${H.esc(s.pelangganNama)}<br><small class="text-muted">${H.esc(s.merkModel)} (${H.esc(s.nopol)})</small></td>
          <td><small>${H.esc(s.layananNama)}</small></td>
          <td>${H.statusBadge(s.status)}</td>
        </tr>
      `
    });

    renderStatusChart(servis);
  }

  Admin.modules.dashboard = { render };
})(window);
