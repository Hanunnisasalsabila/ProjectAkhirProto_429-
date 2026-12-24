/* =========================================================
   APLIKASI UTAMA & NAVIGASI SIDEBAR — TIM BASKET SPIRITZ
   Mengatur peran (Pelatih, Staff Data, Scout), menu sidebar, dan routing.
   ========================================================= */

window.Spiritz = window.Spiritz || {};

(function () {
  // Menu per peran mengikuti board Skeleton terbaru
  var PERAN_CONFIG = {
    pelatih: {
      nama: 'Pelatih',
      pengguna: 'Coach Hendra Wijaya',
      defaultRoute: 'pl01-daftar',
      menu: [
        { id: 'pl01-daftar', label: 'Pemain', grup: ['pl01-daftar', 'pl01-profil', 'pl02', 'pl03', 'pl04-pilih', 'pl04-hasil'], ikon: 'users' },
        { id: 'pl05-daftar', label: 'Laporan Scout', grup: ['pl05-daftar', 'pl05-detail', 'pl06-pilih', 'pl06-hasil'], ikon: 'doc' },
        { id: 'pl07-daftar', label: 'Calon Pemain', grup: ['pl07-daftar', 'pl07-tambah', 'pl07-scout', 'pl07-sukses'], ikon: 'user-plus' }
      ]
    },
    staff: {
      nama: 'Staff Data',
      pengguna: 'Rizal Hakim',
      defaultRoute: 'st01-daftar',
      menu: [
        { id: 'st01-daftar', label: 'Pencatatan Pertandingan', grup: ['st01-daftar', 'st01-hasil', 'st01-wizard', 'st01-live', 'st01-selesai'], ikon: 'clipboard' }
      ]
    },
    scout: {
      nama: 'Scout',
      pengguna: 'Nadia Safitri',
      defaultRoute: 'sc02-daftar',
      menu: [
        { id: 'sc02-daftar', label: 'Daftar Tugas Pantauan', grup: ['sc02-daftar', 'sc02-profil', 'sc01-laporan', 'sc01-periksa', 'sc01-terkirim'], ikon: 'list' },
        { id: 'sc03-pilih-calon', label: 'Bandingkan Calon Pemain', grup: ['sc03-pilih-calon', 'sc03-pilih-tim', 'sc03-hasil'], ikon: 'compare' },
        { id: 'sc04-pilih-calon', label: 'Rekomendasi', grup: ['sc04-pilih-calon', 'sc04-form', 'sc04-periksa', 'sc04-terkirim'], ikon: 'star' }
      ]
    }
  };

  // Ikon SVG sederhana untuk menu sidebar
  function ambilIkon(nama) {
    var map = {
      users: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
      doc: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>',
      'user-plus': '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="8.5" cy="7" r="4"/><line x1="20" y1="8" x2="20" y2="14"/><line x1="23" y1="11" x2="17" y2="11"/></svg>',
      clipboard: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M9 14l2 2 4-4"/></svg>',
      list: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><circle cx="4" cy="6" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="18" r="1"/></svg>',
      compare: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="18" rx="1"/><rect x="14" y="3" width="7" height="18" rx="1"/></svg>',
      star: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>'
    };
    return map[nama] || '';
  }

  var appState = {
    peran: 'pelatih',
    route: 'pl01-daftar',
    params: {},
    dropdownBuka: false
  };

  // Render sidebar sesuai peran aktif
  function renderSidebar() {
    var sidebar = document.getElementById('sidebar');
    var cfg = PERAN_CONFIG[appState.peran];

    var opsiPeranHtml = Object.keys(PERAN_CONFIG).map(function (key) {
      var p = PERAN_CONFIG[key];
      var aktif = key === appState.peran;
      return (
        '<button type="button" class="role-option ' + (aktif ? 'active' : '') + '" data-role="' + key + '" data-track="Ganti Peran ' + p.nama + '">' +
          '<span>' + p.nama + '</span>' +
          (aktif ? '<span>✓</span>' : '') +
        '</button>'
      );
    }).join('');

    var menuHtml = cfg.menu.map(function (m) {
      var aktif = m.grup.indexOf(appState.route) !== -1;
      return (
        '<button type="button" class="nav-item ' + (aktif ? 'active' : '') + '" data-nav="' + m.id + '" data-track="Menu ' + m.label + '">' +
          '<span class="nav-icon">' + ambilIkon(m.ikon) + '</span>' +
          '<span>' + m.label + '</span>' +
        '</button>'
      );
    }).join('');

    sidebar.innerHTML =
      '<div class="sidebar-brand">' +
        '<div class="brand-mark">S</div>' +
        '<div>' +
          '<div class="brand-title">Tim Basket Spiritz</div>' +
          '<div class="brand-subtitle">Sistem Informasi</div>' +
        '</div>' +
      '</div>' +

      '<div>' +
        '<div class="sidebar-section-label">Peran Saat Ini</div>' +
        '<div class="role-switcher">' +
          '<button type="button" class="role-trigger" id="role-trigger" data-track="Buka Pengganti Peran">' +
            '<span class="role-trigger-left"><span class="role-dot"></span><span>' + cfg.nama + '</span></span>' +
            '<span>' + (appState.dropdownBuka ? '▲' : '▼') + '</span>' +
          '</button>' +
          '<div class="role-dropdown ' + (appState.dropdownBuka ? 'open' : '') + '" id="role-dropdown">' +
            opsiPeranHtml +
          '</div>' +
        '</div>' +
      '</div>' +

      '<div>' +
        '<div class="sidebar-section-label">Menu</div>' +
        '<nav class="nav-list">' + menuHtml + '</nav>' +
      '</div>' +

      '<div class="sidebar-footer">' +
        '<strong>' + cfg.pengguna + '</strong>' +
        '<span>' + cfg.nama + ' · Tema Pro Court</span>' +
      '</div>';

    document.getElementById('role-trigger').addEventListener('click', function (e) {
      e.stopPropagation();
      appState.dropdownBuka = !appState.dropdownBuka;
      renderSidebar();
    });

    sidebar.querySelectorAll('[data-role]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var peranBaru = btn.getAttribute('data-role');
        appState.peran = peranBaru;
        appState.dropdownBuka = false;
        navigate(PERAN_CONFIG[peranBaru].defaultRoute);
      });
    });

    sidebar.querySelectorAll('[data-nav]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        appState.dropdownBuka = false;
        navigate(btn.getAttribute('data-nav'));
      });
    });
  }

  // Tutup dropdown peran saat klik di luar
  document.addEventListener('click', function () {
    if (appState.dropdownBuka) {
      appState.dropdownBuka = false;
      renderSidebar();
    }
  });

  // Tampilan sementara untuk halaman yang akan dibangun pada langkah berikutnya
  function renderBelumDibangun(container, kode) {
    container.innerHTML =
      '<div class="card empty-state">' +
        '<h3>Halaman ' + kode.toUpperCase() + ' siap dikerjakan di langkah berikutnya</h3>' +
        '<p>Halaman ini sudah masuk rencana pengerjaan bertahap dan akan dibangun segera setelah tahap sebelumnya selesai.</p>' +
        '<button type="button" class="btn btn-primary" id="btn-kembali-awal">Kembali ke Halaman Utama Peran</button>' +
      '</div>';
    document.getElementById('btn-kembali-awal').addEventListener('click', function () {
      navigate(PERAN_CONFIG[appState.peran].defaultRoute);
    });
  }

  // Render halaman sesuai route aktif
  function renderHalaman() {
    var main = document.getElementById('main-content');
    var pages = window.Spiritz.pages || {};
    var r = appState.route;
    var p = appState.params || {};

    if (r === 'pl01-daftar' && pages.pl01) {
      pages.pl01.renderDaftar(main, p);
    } else if (r === 'pl01-profil' && pages.pl01) {
      pages.pl01.renderProfil(main, p);
    } else if (r === 'pl03' && pages.pl03) {
      pages.pl03.render(main, p);
    } else if (r === 'pl02' && pages.pl02) {
      pages.pl02.render(main, p);
    } else if ((r === 'pl04-pilih' || r === 'pl04-hasil') && pages.pl04) {
      r === 'pl04-pilih' ? pages.pl04.renderPilih(main, p) : pages.pl04.renderHasil(main, p);
    } else if ((r === 'pl05-daftar' || r === 'pl05-detail') && pages.pl05) {
      r === 'pl05-daftar' ? pages.pl05.renderDaftar(main, p) : pages.pl05.renderDetail(main, p);
    } else if ((r === 'pl06-pilih' || r === 'pl06-hasil') && pages.pl06) {
      r === 'pl06-pilih' ? pages.pl06.renderPilih(main, p) : pages.pl06.renderHasil(main, p);
    } else if (r.indexOf('pl07-') === 0 && pages.pl07) {
      pages.pl07.render(main, r, p);
    } else if ((r === 'st01-daftar' || r === 'st01-hasil' || r === 'st01-wizard') && pages.st01a) {
      pages.st01a.render(main, r, p);
    } else if ((r === 'st01-live' || r === 'st01-selesai') && pages.st01b) {
      pages.st01b.render(main, r, p);
    } else if ((r === 'sc02-daftar' || r === 'sc02-profil') && pages.sc02) {
      r === 'sc02-daftar' ? pages.sc02.renderDaftar(main, p) : pages.sc02.renderProfil(main, p);
    } else if (r.indexOf('sc01-') === 0 && pages.sc01) {
      pages.sc01.render(main, r, p);
    } else if (r.indexOf('sc03-') === 0 && pages.sc03) {
      pages.sc03.render(main, r, p);
    } else if (r.indexOf('sc04-') === 0 && pages.sc04) {
      pages.sc04.render(main, r, p);
    } else {
      renderBelumDibangun(main, r);
    }

    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  // Navigasi antar halaman
  function navigate(route, params) {
    appState.route = route;
    appState.params = params || {};
    renderSidebar();
    renderHalaman();
  }

  // Helper modal sederhana yang bisa dipakai semua halaman
  function bukaModal(kontenHtml, onPasang) {
    var root = document.getElementById('modal-root');
    root.innerHTML =
      '<div class="modal-backdrop" id="modal-backdrop">' +
        '<div class="modal-box" role="dialog" aria-modal="true">' + kontenHtml + '</div>' +
      '</div>';

    document.getElementById('modal-backdrop').addEventListener('click', function (e) {
      if (e.target.id === 'modal-backdrop') tutupModal();
    });

    if (typeof onPasang === 'function') {
      onPasang(root.querySelector('.modal-box'), tutupModal);
    }
  }

  function tutupModal() {
    var root = document.getElementById('modal-root');
    if (root) root.innerHTML = '';
  }

  window.Spiritz.navigate = navigate;
  window.Spiritz.bukaModal = bukaModal;
  window.Spiritz.tutupModal = tutupModal;

  // Inisialisasi aplikasi saat halaman siap
  document.addEventListener('DOMContentLoaded', function () {
    renderSidebar();
    renderHalaman();
    if (window.Spiritz.tester) {
      window.Spiritz.tester.init();
    }
  });
})();
