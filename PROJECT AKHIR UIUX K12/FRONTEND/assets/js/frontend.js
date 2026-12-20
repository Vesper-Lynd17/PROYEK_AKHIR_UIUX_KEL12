/**
 * NF AutoCare - Frontend Logic (Tailwind + DHTML)
 * Carousel, Service Catalog Filter, Multimedia Canvas Video Player, Booking Form & Tracking
 */
document.addEventListener("DOMContentLoaded", () => {
  const store = window.NFStore;
  if (!store) return;
  const esc = store.escapeHtml;

  // --- 1. NAVBAR SESSION INDICATOR ---
  function renderAuthNavbar() {
    const authContainer = document.getElementById("nav-auth-area");
    const mobileAuthContainer = document.getElementById("mobile-auth-area");
    const session = store.getSession();

    const buildHtml = (isMobile) => {
      if (!session) {
        return `
          <a href="login.html" class="${isMobile ? "w-full text-center block" : ""} px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-sm shadow-blue-600/30 transition">
            Login User
          </a>
        `;
      }
      const isStaff = session.role === "Admin" || session.role === "Mekanik";
      return `
        <div class="flex ${isMobile ? "flex-col w-full" : "items-center"} gap-2">
          ${isStaff ? `<a href="BACKEND/admin/index.html" class="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm text-center transition">Dashboard AdminLTE</a>` : ""}
          <button type="button" id="${isMobile ? "btn-logout-mob" : "btn-logout-desk"}" class="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs text-center transition cursor-pointer">
            ${esc(session.nama.split(" ")[0])} (${esc(session.role)}) • Keluar
          </button>
        </div>
      `;
    };

    if (authContainer) authContainer.innerHTML = buildHtml(false);
    if (mobileAuthContainer) mobileAuthContainer.innerHTML = buildHtml(true);

    ["btn-logout-desk", "btn-logout-mob"].forEach((id) => {
      const btn = document.getElementById(id);
      if (btn) {
        btn.addEventListener("click", () => {
          store.logout();
          renderAuthNavbar();
        });
      }
    });
  }
  renderAuthNavbar();

  // Mobile Menu Toggle
  const mobileMenuBtn = document.getElementById("mobile-menu-btn");
  const mobileMenu = document.getElementById("mobile-menu");
  if (mobileMenuBtn && mobileMenu) {
    mobileMenuBtn.addEventListener("click", () => {
      mobileMenu.classList.toggle("hidden");
    });
    mobileMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => mobileMenu.classList.add("hidden"));
    });
  }

  // --- 2. CAROUSEL PROMO ---
  const track = document.getElementById("promo-carousel-track");
  const dotsContainer = document.getElementById("carousel-dots");
  const prevBtn = document.getElementById("carousel-prev");
  const nextBtn = document.getElementById("carousel-next");
  let currentSlide = 0;
  const totalSlides = track ? track.children.length : 0;
  let autoSlideTimer = null;

  function updateCarousel(index) {
    if (!track || totalSlides === 0) return;
    currentSlide = (index + totalSlides) % totalSlides;
    track.style.transform = `translateX(-${currentSlide * 100}%)`;
    if (dotsContainer) {
      Array.from(dotsContainer.children).forEach((dot, idx) => {
        dot.className =
          idx === currentSlide
            ? "h-2.5 w-8 rounded-full bg-orange-500 transition-all cursor-pointer"
            : "h-2.5 w-2.5 rounded-full bg-slate-300 hover:bg-slate-400 transition-all cursor-pointer";
      });
    }
  }

  function startAutoSlide() {
    stopAutoSlide();
    autoSlideTimer = setInterval(() => updateCarousel(currentSlide + 1), 5500);
  }
  function stopAutoSlide() {
    if (autoSlideTimer) clearInterval(autoSlideTimer);
  }

  if (track && totalSlides > 0) {
    if (dotsContainer) {
      dotsContainer.innerHTML = "";
      for (let i = 0; i < totalSlides; i++) {
        const dot = document.createElement("button");
        dot.setAttribute("aria-label", `Slide ${i + 1}`);
        dot.addEventListener("click", () => {
          updateCarousel(i);
          startAutoSlide();
        });
        dotsContainer.appendChild(dot);
      }
    }
    if (prevBtn)
      prevBtn.addEventListener("click", () => {
        updateCarousel(currentSlide - 1);
        startAutoSlide();
      });
    if (nextBtn)
      nextBtn.addEventListener("click", () => {
        updateCarousel(currentSlide + 1);
        startAutoSlide();
      });
    track.parentElement.addEventListener("mouseenter", stopAutoSlide);
    track.parentElement.addEventListener("mouseleave", startAutoSlide);
    updateCarousel(0);
    startAutoSlide();
  }

  // --- 3. KATALOG LAYANAN & SPAREPART ---
  let activeVehicleFilter = "Semua";
  let serviceSearchQuery = "";

  const serviceGrid = document.getElementById("services-grid");
  const jenisSelect = document.getElementById("booking-jenis");
  const serviceSelect = document.getElementById("booking-layanan");
  const estimasiDisplay = document.getElementById("booking-estimasi-harga");
  const filterBtns = document.querySelectorAll(".service-filter-btn");
  const serviceSearchInput = document.getElementById("service-search");

  function populateServiceDropdown(vehicleFilter) {
    if (!serviceSelect) return;
    const allServices = store.list("layanan");
    const filtered =
      vehicleFilter === "Mobil" || vehicleFilter === "Motor"
        ? allServices.filter((s) => s.jenisKendaraan === vehicleFilter)
        : allServices;
    const services = filtered.length > 0 ? filtered : allServices;
    serviceSelect.innerHTML = services
      .map(
        (s) =>
          `<option value="${esc(s.id)}" data-harga="${Number(s.harga) || 0}">${esc(s.nama)} (${esc(s.jenisKendaraan)}) — ${store.formatRupiah(s.harga)}</option>`,
      )
      .join("");
    updateEstimatedPrice();
  }

  function updateEstimatedPrice() {
    if (!serviceSelect || !estimasiDisplay) return;
    const selected = serviceSelect.options[serviceSelect.selectedIndex];
    const harga = selected
      ? Number(selected.getAttribute("data-harga") || 0)
      : 0;
    estimasiDisplay.textContent = store.formatRupiah(harga);
  }

  if (serviceSelect) {
    serviceSelect.addEventListener("change", updateEstimatedPrice);
  }
  if (jenisSelect) {
    jenisSelect.addEventListener("change", () => {
      populateServiceDropdown(jenisSelect.value);
    });
  }

  function renderServices() {
    if (!serviceGrid) return;
    const services = store.list("layanan").filter((s) => {
      const matchType =
        activeVehicleFilter === "Semua" ||
        s.jenisKendaraan === activeVehicleFilter;
      const q = serviceSearchQuery.trim().toLowerCase();
      const matchSearch =
        !q ||
        s.nama.toLowerCase().includes(q) ||
        s.deskripsi.toLowerCase().includes(q) ||
        s.kategori.toLowerCase().includes(q);
      return matchType && matchSearch;
    });

    if (services.length === 0) {
      serviceGrid.innerHTML = `
        <div class="col-span-full bg-white rounded-2xl border border-slate-200 p-10 text-center">
          <p class="text-slate-500 font-medium">Layanan yang dicari tidak ditemukan. Coba ubah kata kunci atau filter kendaraan.</p>
        </div>
      `;
      return;
    }

    serviceGrid.innerHTML = services
      .map(
        (s) => `
      <article class="group bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col">
        <div class="relative bg-slate-100 h-48 overflow-hidden">
          <img src="${esc(s.gambar)}" alt="${esc(s.nama)}" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
          <div class="absolute top-3 left-3 flex gap-1.5">
            <span class="px-2.5 py-1 rounded-full text-xs font-bold bg-slate-900/85 text-white">${esc(s.jenisKendaraan)}</span>
            ${s.populer ? '<span class="px-2.5 py-1 rounded-full text-xs font-bold bg-orange-500 text-white">Populer</span>' : ""}
          </div>
          <span class="absolute bottom-3 right-3 px-2.5 py-1 rounded-lg text-xs font-semibold bg-white/95 text-slate-700 shadow-sm">
            ⏱ ${esc(s.estimasi)}
          </span>
        </div>
        <div class="p-5 flex-1 flex flex-col justify-between">
          <div>
            <span class="text-xs font-semibold text-blue-600 uppercase tracking-wider">${esc(s.kategori)}</span>
            <h3 class="text-lg font-bold text-slate-900 mt-1 leading-snug">${esc(s.nama)}</h3>
            <p class="text-sm text-slate-600 mt-2 leading-relaxed">${esc(s.deskripsi)}</p>
          </div>
          <div class="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between gap-3">
            <div>
              <span class="text-[11px] text-slate-400 block">Estimasi Mulai</span>
              <span class="text-lg font-extrabold text-slate-900">${store.formatRupiah(s.harga)}</span>
            </div>
            <button type="button" data-select-service="${esc(s.id)}" data-vehicle="${esc(s.jenisKendaraan)}" class="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-orange-500 text-white text-sm font-semibold transition cursor-pointer">
              Pilih Paket
            </button>
          </div>
        </div>
      </article>
    `,
      )
      .join("");

    serviceGrid.querySelectorAll("[data-select-service]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const srvId = btn.getAttribute("data-select-service");
        const vehicle = btn.getAttribute("data-vehicle");
        selectServiceAndScroll(srvId, vehicle);
      });
    });
  }

  window.selectServiceAndScroll = function (srvId, vehicle) {
    if (jenisSelect && (vehicle === "Mobil" || vehicle === "Motor")) {
      jenisSelect.value = vehicle;
      populateServiceDropdown(vehicle);
    }
    if (serviceSelect && srvId) {
      serviceSelect.value = srvId;
      updateEstimatedPrice();
    }
    const bookingEl = document.getElementById("booking");
    if (bookingEl) bookingEl.scrollIntoView({ behavior: "smooth" });
  };

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      activeVehicleFilter = btn.getAttribute("data-filter");
      filterBtns.forEach((b) => {
        b.className =
          b === btn
            ? "service-filter-btn px-4 py-2 rounded-xl text-sm font-semibold bg-slate-900 text-white transition cursor-pointer"
            : "service-filter-btn px-4 py-2 rounded-xl text-sm font-semibold bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 transition cursor-pointer";
      });
      renderServices();
    });
  });

  if (serviceSearchInput) {
    serviceSearchInput.addEventListener("input", (e) => {
      serviceSearchQuery = e.target.value;
      renderServices();
    });
  }

  // Render sparepart highlight strip
  function renderSparepartHighlight() {
    const spList = document.getElementById("sparepart-highlight");
    if (!spList) return;
    const parts = store.list("sparepart").slice(0, 4);
    spList.innerHTML = parts
      .map(
        (p) => `
      <div class="bg-slate-800/70 border border-slate-700 rounded-xl p-4 flex items-center justify-between gap-3">
        <div>
          <span class="text-[11px] font-semibold text-orange-400 uppercase">${esc(p.kategori)}</span>
          <h4 class="text-sm font-bold text-white mt-0.5">${esc(p.nama)}</h4>
          <p class="text-xs text-slate-400 mt-1">Stok Tersedia: <strong class="text-emerald-400">${Number(p.stok) || 0} ${esc(p.satuan)}</strong></p>
        </div>
        <div class="text-right shrink-0">
          <span class="text-sm font-extrabold text-white">${store.formatRupiah(p.harga)}</span>
        </div>
      </div>
    `,
      )
      .join("");
  }

  populateServiceDropdown(jenisSelect ? jenisSelect.value : "Mobil");
  renderServices();
  renderSparepartHighlight();

  // Keep the frontend in sync when the admin dashboard changes shared data in another tab.
  window.addEventListener("storage", (event) => {
    if (event.key === "nf_autocare_db_v1" || event.key === null) {
      populateServiceDropdown(jenisSelect ? jenisSelect.value : "Mobil");
      renderServices();
      renderSparepartHighlight();
      if (trackInput && trackInput.value.trim()) {
        runStatusTracking(trackInput.value);
      }
    }

    if (event.key === "nf_autocare_session_v1" || event.key === null) {
      renderAuthNavbar();
    }
  });

  // --- 4. MULTIMEDIA INTERACTIVE CANVAS VIDEO PLAYER ---
  const canvas = document.getElementById("multimedia-canvas");
  const playBtn = document.getElementById("mm-play-btn");
  const muteBtn = document.getElementById("mm-mute-btn");
  const progressBar = document.getElementById("mm-progress");
  const timeDisplay = document.getElementById("mm-time");
  const chapterBtns = document.querySelectorAll("[data-mm-chapter]");
  const subtitleEl = document.getElementById("mm-subtitle");

  if (canvas) {
    const ctx = canvas.getContext("2d");
    const DURATION = 16; // 16 seconds loop (4 chapters x 4s)
    let isPlaying = true;
    let isMuted = true;
    let simTime = 0;
    let lastTs = null;
    let lastChapterIdx = -1;

    const chapters = [
      {
        title: "1. Booking Online Cepat",
        subtitle:
          "Pelanggan memilih layanan, tanggal, dan jam servis tanpa antre di bengkel.",
        color: "#f97316",
        badge: "STEP 01 • RESERVASI",
      },
      {
        title: "2. Diagnosa OBD-II Presisi",
        subtitle:
          "Kendaraan dicek komputerisasi 32 titik oleh sistem scanner modern.",
        color: "#38bdf8",
        badge: "STEP 02 • INSPEKSI",
      },
      {
        title: "3. Pengerjaan Mekanik Ahli",
        subtitle:
          "Sparepart original dipasang dengan standar torsi dan garansi 30 hari.",
        color: "#22c55e",
        badge: "STEP 03 • EKSEKUSI",
      },
      {
        title: "4. Update Status Real-Time",
        subtitle:
          "Pelanggan memantau progres dari website hingga kendaraan siap diambil.",
        color: "#a855f7",
        badge: "STEP 04 • SERAH TERIMA",
      },
    ];

    let audioCtx = null;
    function playChime() {
      if (isMuted) return;
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        if (!audioCtx) audioCtx = new AudioCtx();
        if (audioCtx.state === "suspended") audioCtx.resume();
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(523.25, audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(
          783.99,
          audioCtx.currentTime + 0.14,
        );
        gain.gain.setValueAtTime(0.06, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(
          0.001,
          audioCtx.currentTime + 0.25,
        );
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.26);
      } catch (e) {
        /* ignore audio block */
      }
    }

    function drawFrame(t) {
      const w = canvas.width;
      const h = canvas.height;
      const chIdx = Math.min(3, Math.floor(t / 4));
      const chProgress = (t % 4) / 4;
      const ch = chapters[chIdx];

      if (chIdx !== lastChapterIdx) {
        lastChapterIdx = chIdx;
        if (subtitleEl) subtitleEl.textContent = ch.subtitle;
        chapterBtns.forEach((b, idx) => {
          b.className =
            idx === chIdx
              ? "px-3 py-2 rounded-xl bg-orange-500 text-white text-xs font-bold text-left transition cursor-pointer shadow"
              : "px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold text-left transition cursor-pointer";
        });
        if (isPlaying) playChime();
      }

      // Background gradient
      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, "#0f172a");
      grad.addColorStop(1, "#1e293b");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Subtle animated grid
      ctx.strokeStyle = "rgba(148,163,184,0.12)";
      ctx.lineWidth = 1;
      const offset = (t * 25) % 40;
      for (let x = -40 + offset; x < w; x += 40) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 0; y < h; y += 40) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      // Header badge
      ctx.fillStyle = ch.color;
      ctx.beginPath();
      ctx.roundRect(28, 24, 178, 28, 14);
      ctx.fill();
      ctx.fillStyle = "#0f172a";
      ctx.font = "bold 12px sans-serif";
      ctx.fillText(ch.badge, 42, 43);

      // Title
      ctx.fillStyle = "#f8fafc";
      ctx.font = "bold 24px sans-serif";
      ctx.fillText(ch.title, 28, 86);

      // Scene animation inside stage box
      ctx.fillStyle = "rgba(15, 23, 42, 0.75)";
      ctx.strokeStyle = ch.color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(28, 108, w - 56, 175, 16);
      ctx.fill();
      ctx.stroke();

      const cx = w / 2;
      const cy = 195;

      if (chIdx === 0) {
        // Animated booking card sliding in
        const slideX = cx - 140 + Math.sin(chProgress * Math.PI) * 18;
        ctx.fillStyle = "#1e293b";
        ctx.beginPath();
        ctx.roundRect(slideX, 130, 280, 128, 12);
        ctx.fill();
        ctx.fillStyle = "#f97316";
        ctx.fillRect(slideX + 18, 148, 95, 12);
        ctx.fillStyle = "#e2e8f0";
        ctx.font = "bold 14px sans-serif";
        ctx.fillText("KODE: BKG-2026-NEW", slideX + 18, 184);
        ctx.fillStyle = "#94a3b8";
        ctx.font = "12px sans-serif";
        ctx.fillText(
          "Jadwal Terkonfirmasi • Antrian Prioritas",
          slideX + 18,
          208,
        );
        ctx.fillStyle = "#22c55e";
        ctx.beginPath();
        ctx.arc(slideX + 245, 175, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#fff";
        ctx.font = "bold 16px sans-serif";
        ctx.fillText("✓", slideX + 239, 181);
      } else if (chIdx === 1) {
        // Animated OBD waveform
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 3;
        ctx.beginPath();
        for (let i = 0; i <= 260; i += 10) {
          const px = cx - 130 + i;
          const py = cy + Math.sin(i * 0.08 + t * 5) * 28;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
        ctx.fillStyle = "#e2e8f0";
        ctx.font = "bold 13px sans-serif";
        ctx.fillText("OBD-II ECU SCAN: OPTIMAL (0 ERROR)", cx - 125, 136);
      } else if (chIdx === 2) {
        // Animated rotating gear + car wheel
        const angle = t * 2.5;
        ctx.save();
        ctx.translate(cx - 70, cy);
        ctx.rotate(angle);
        ctx.strokeStyle = "#22c55e";
        ctx.lineWidth = 10;
        ctx.setLineDash([12, 8]);
        ctx.beginPath();
        ctx.arc(0, 0, 34, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
        ctx.fillStyle = "#f8fafc";
        ctx.font = "bold 15px sans-serif";
        ctx.fillText("Torsi Standar Pabrikan", cx - 10, cy - 8);
        ctx.fillStyle = "#94a3b8";
        ctx.font = "12px sans-serif";
        ctx.fillText("Suku Cadang Asli & Garansi", cx - 10, cy + 16);
      } else {
        // Status progress stepper
        const steps = ["Menunggu", "Dikerjakan", "Selesai", "Diambil"];
        steps.forEach((st, i) => {
          const sx = 95 + i * 125;
          const active = chProgress * 4 >= i;
          ctx.fillStyle = active ? "#a855f7" : "#334155";
          ctx.beginPath();
          ctx.arc(sx, cy - 8, 16, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#f8fafc";
          ctx.font = "bold 12px sans-serif";
          ctx.fillText(st, sx - 26, cy + 28);
        });
      }

      // Sync UI controls
      if (progressBar) progressBar.value = (t / DURATION) * 100;
      if (timeDisplay) {
        const cur = String(Math.floor(t)).padStart(2, "0");
        timeDisplay.textContent = `00:${cur} / 00:${DURATION}`;
      }
    }

    function loop(ts) {
      if (lastTs === null) lastTs = ts;
      const dt = (ts - lastTs) / 1000;
      lastTs = ts;
      if (isPlaying) {
        simTime = (simTime + dt) % DURATION;
      }
      drawFrame(simTime);
      requestAnimationFrame(loop);
    }

    if (playBtn) {
      playBtn.addEventListener("click", () => {
        isPlaying = !isPlaying;
        playBtn.textContent = isPlaying ? "⏸ Jeda Video" : "▶ Putar Video";
      });
    }
    if (muteBtn) {
      muteBtn.addEventListener("click", () => {
        isMuted = !isMuted;
        muteBtn.textContent = isMuted ? "🔇 Audio Off" : "🔊 Audio On";
        if (!isMuted) playChime();
      });
    }
    if (progressBar) {
      progressBar.addEventListener("input", (e) => {
        simTime = (Number(e.target.value) / 100) * DURATION;
        drawFrame(simTime);
      });
    }
    chapterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const ch = Number(btn.getAttribute("data-mm-chapter"));
        simTime = ch * 4 + 0.05;
        drawFrame(simTime);
      });
    });

    requestAnimationFrame(loop);
  }

  // --- 5. FORM BOOKING SERVIS ---
  const bookingForm = document.getElementById("booking-form");
  const bookingDateInput = document.getElementById("booking-tanggal");
  const bookingModal = document.getElementById("booking-success-modal");
  const bookingCodeText = document.getElementById("booking-result-code");
  const bookingResultDetail = document.getElementById("booking-result-detail");
  const closeBookingModalBtn = document.getElementById("close-booking-modal");

  if (bookingDateInput) {
    const today = store.getLocalTodayISO();
    bookingDateInput.min = today;
    if (!bookingDateInput.value) bookingDateInput.value = today;
  }

  if (bookingForm) {
    bookingForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const payload = {
        pelangganNama: document.getElementById("booking-nama").value,
        telepon: document.getElementById("booking-telepon").value,
        jenisKendaraan: document.getElementById("booking-jenis").value,
        merkModel: document.getElementById("booking-merk").value,
        nopol: document.getElementById("booking-nopol").value,
        layananId: document.getElementById("booking-layanan").value,
        tanggal: document.getElementById("booking-tanggal").value,
        jam: document.getElementById("booking-jam").value,
        keluhan: document.getElementById("booking-keluhan").value,
      };

      const created = store.createBookingFromFrontend(payload);
      bookingForm.reset();
      if (bookingDateInput) bookingDateInput.value = store.getLocalTodayISO();
      populateServiceDropdown(jenisSelect ? jenisSelect.value : "Mobil");

      if (bookingModal && bookingCodeText && bookingResultDetail) {
        bookingCodeText.textContent = created.kode;
        bookingResultDetail.textContent = `${created.pelangganNama} • ${created.merkModel} (${created.nopol}) • ${created.layananNama} pada ${created.tanggal} pukul ${created.jam}`;
        bookingModal.classList.remove("hidden");
        bookingModal.classList.add("flex");
      }

      // Auto-fill tracking input so user can test immediately
      const trackInput = document.getElementById("track-query");
      if (trackInput) {
        trackInput.value = created.kode;
        runStatusTracking(created.kode);
      }
    });
  }

  if (closeBookingModalBtn && bookingModal) {
    closeBookingModalBtn.addEventListener("click", () => {
      bookingModal.classList.add("hidden");
      bookingModal.classList.remove("flex");
    });
  }

  // --- 6. CEK STATUS SERVIS REAL-TIME ---
  const trackForm = document.getElementById("track-form");
  const trackInput = document.getElementById("track-query");
  const trackResult = document.getElementById("track-result");

  function getStatusBadgeClass(status) {
    switch (status) {
      case "Menunggu":
        return "bg-amber-100 text-amber-800 border-amber-300";
      case "Dikerjakan":
        return "bg-blue-100 text-blue-800 border-blue-300";
      case "Selesai":
        return "bg-emerald-100 text-emerald-800 border-emerald-300";
      case "Diambil":
        return "bg-slate-200 text-slate-800 border-slate-300";
      default:
        return "bg-slate-100 text-slate-700 border-slate-200";
    }
  }

  function runStatusTracking(query) {
    if (!trackResult) return;
    const matches = store.findBookingByCodeOrNopol(query);
    if (!query.trim()) {
      trackResult.innerHTML = "";
      return;
    }
    if (matches.length === 0) {
      trackResult.innerHTML = `
        <div class="mt-3 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">
          Data servis untuk <strong>${esc(query)}</strong> tidak ditemukan. Contoh uji coba: <code>BKG-2026-001</code> atau <code>B 1482 UZT</code>.
        </div>
      `;
      return;
    }
    trackResult.innerHTML = matches
      .slice(0, 2)
      .map(
        (m) => `
      <div class="mt-3 p-4 rounded-xl bg-white border border-slate-200 shadow-sm text-left">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span class="text-xs font-bold text-blue-600">${esc(m.kode)}</span>
            <h4 class="font-bold text-slate-900 text-sm">${esc(m.merkModel)} (${esc(m.nopol)})</h4>
          </div>
          <span class="px-3 py-1 rounded-full text-xs font-bold border ${getStatusBadgeClass(m.status)}">${esc(m.status)}</span>
        </div>
        <p class="text-xs text-slate-600 mt-1.5">${esc(m.layananNama)} • Mekanik: <strong>${esc(m.mekanik)}</strong> • Estimasi: <strong>${store.formatRupiah(m.biaya)}</strong></p>
      </div>
    `,
      )
      .join("");
  }

  if (trackForm && trackInput) {
    trackForm.addEventListener("submit", (e) => {
      e.preventDefault();
      runStatusTracking(trackInput.value);
    });
  }
});
