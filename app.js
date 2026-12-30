/* =========================================================
   APLIKASI UTAMA & NAVIGASI — TIM BASKET SPIRITZ
   Mengatur peran (Pelatih, Staff Data, Scout), riwayat browser
   (hash routing agar tombol Back berfungsi), localStorage, dan /reset.
   ========================================================= */

window.Spiritz = window.Spiritz || {};

(function () {
  var appState = {
    peran: 'pelatih',
    route: 'pl01-daftar',
    params: {},
    dropdownBuka: false
  };

  // Utilitas koneksi bersama untuk semua alur (deteksi offline nyata + ping ringan pada origin deploy)
  var netPingGagal = false;
  var netListeners = [];

  function isBrowserOffline() {
    return (typeof navigator !== 'undefined' && navigator.onLine === false) || netPingGagal;
  }

  function cekKoneksiNyata(onOnline, onOffline) {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      netPingGagal = true;
      if (onOffline) onOffline();
      return;
    }
    var proto = window.location && window.location.protocol;
    var host = window.location && window.location.hostname;
    var adalahLokal = proto === 'file:' || host === 'localhost' || host === '127.0.0.1';
    if (adalahLokal || typeof fetch !== 'function') {
      netPingGagal = false;
      if (onOnline) onOnline();
      return;
    }
    var selesai = false;
    var timer = setTimeout(function () {
      if (!selesai) {
        selesai = true;
        netPingGagal = true;
        if (onOffline) onOffline();
      }
    }, 2500);
    fetch(window.location.pathname + '?ping=' + Date.now(), { method: 'HEAD', cache: 'no-store' })
      .then(function () {
        if (!selesai) {
          selesai = true;
          clearTimeout(timer);
          netPingGagal = false;
          if (onOnline) onOnline();
        }
      })
      .catch(function () {
        if (!selesai) {
          selesai = true;
          clearTimeout(timer);
          netPingGagal = true;
          if (onOffline) onOffline();
        }
      });
  }

  function beritahuPendengarKoneksi(sedangOnline) {
    netListeners.forEach(function (fn) {
      try { fn(sedangOnline); } catch (e) {}
    });
  }

  window.addEventListener('offline', function () {
    netPingGagal = true;
    beritahuPendengarKoneksi(false);
  });

  window.addEventListener('online', function () {
    netPingGagal = false;
    beritahuPendengarKoneksi(true);
  });

  window.Spiritz.net = {
    isOffline: isBrowserOffline,
    cekKoneksi: cekKoneksiNyata,
    onStatusChange: function (fn) {
      if (typeof fn === 'function') netListeners.push(fn);
    },
    getRoute: function () {
      return appState.route;
    }
  };

  function tebakPeranDariRoute(route) {
    if (!route) return 'pelatih';
    if (route.indexOf('st01') === 0) return 'staff';
    if (route.indexOf('sc0') === 0) return 'scout';
    return 'pelatih';
  }

  function buatHash(peran, route, params) {
    var qs = '';
    if (params && Object.keys(params).length > 0) {
      var sp = new URLSearchParams();
      Object.keys(params).forEach(function (k) {
        if (params[k] !== undefined && params[k] !== null && params[k] !== '') {
          sp.set(k, String(params[k]));
        }
      });
      var s = sp.toString();
      if (s) qs = '?' + s;
    }
    return '#' + peran + '/' + route + qs;
  }

  function bacaHash() {
    var raw = (window.location.hash || '').replace(/^#\/?/, '');
    if (!raw) return null;
    if (raw === 'reset' || raw.indexOf('reset?') === 0) {
      return { reset: true };
    }
    var bagian = raw.split('?');
    var jalur = bagian[0].split('/').filter(Boolean);
    var params = {};
    if (bagian[1]) {
      new URLSearchParams(bagian[1]).forEach(function (v, k) {
        params[k] = v === 'true' ? true : (v === 'false' ? false : v);
      });
    }
    if (jalur.length >= 2) {
      return { peran: jalur[0], route: jalur[1], params: params };
    }
    if (jalur.length === 1) {
      return { peran: tebakPeranDariRoute(jalur[0]), route: jalur[0], params: params };
    }
    return null;
  }

  function renderSidebar() {
    var ui = window.Spiritz.ui;
    var sidebar = document.getElementById('sidebar');
    ui.Sidebar.render(sidebar, appState, {
      onToggleDropdown: function () {
        appState.dropdownBuka = !appState.dropdownBuka;
        renderSidebar();
      },
      onSelectRole: function (peranBaru) {
        appState.peran = peranBaru;
        appState.dropdownBuka = false;
        navigate(ui.Sidebar.PERAN_CONFIG[peranBaru].defaultRoute);
      },
      onNavigate: function (routeId) {
        appState.dropdownBuka = false;
        navigate(routeId);
      }
    });
  }

  // Tutup dropdown peran saat klik di luar
  document.addEventListener('click', function () {
    if (appState.dropdownBuka) {
      appState.dropdownBuka = false;
      renderSidebar();
    }
  });

  // Halaman khusus /reset atau #reset untuk mengembalikan data contoh
  function jalankanResetData() {
    var ui = window.Spiritz.ui;
    if (window.Spiritz.storage) {
      window.Spiritz.storage.reset();
    }
    var cfg = ui.Sidebar.PERAN_CONFIG.pelatih;
    appState.peran = 'pelatih';
    if (window.history && window.history.replaceState) {
      var basePath = window.location.pathname.replace(/\/reset\/?$/, '/');
      window.history.replaceState(null, '', basePath + '#pelatih/' + cfg.defaultRoute);
    }
    navigate(cfg.defaultRoute, {}, { replace: true });
    ui.Toast.show('Data contoh berhasil dikembalikan ke kondisi awal.');
  }

  // Tampilan sementara untuk route yang belum terdaftar
  function renderBelumDibangun(container, kode) {
    var ui = window.Spiritz.ui;
    container.innerHTML = ui.Card({
      className: 'empty-state',
      content:
        '<h3 class="text-h4">Halaman ' + kode.toUpperCase() + ' siap dikerjakan di langkah berikutnya</h3>' +
        '<p class="text-body-small text-muted">Halaman ini sudah masuk rencana pengerjaan bertahap dan akan dibangun segera setelah tahap sebelumnya selesai.</p>' +
        ui.Button({ label: 'Kembali ke Halaman Utama Peran', variant: 'primary', size: 'M', id: 'btn-kembali-awal', testId: 'btn-kembali-awal' })
    });
    document.getElementById('btn-kembali-awal').addEventListener('click', function () {
      navigate(ui.Sidebar.PERAN_CONFIG[appState.peran].defaultRoute);
    });
  }

  // Render halaman sesuai route aktif
  function renderHalaman() {
    var main = document.getElementById('main-content');
    var pages = window.Spiritz.pages || {};
    var r = appState.route;
    var p = appState.params || {};

    main.classList.toggle('is-st01-live', r === 'st01-live');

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

  var sedangSinkronHash = false;

  // Navigasi antar halaman + simpan riwayat browser & localStorage
  function navigate(route, params, opts) {
    if (route === 'reset') {
      jalankanResetData();
      return;
    }
    var ui = window.Spiritz.ui;
    var peranTebak = tebakPeranDariRoute(route);
    if (ui && ui.Sidebar && ui.Sidebar.PERAN_CONFIG[peranTebak]) {
      appState.peran = peranTebak;
    }
    appState.route = route;
    appState.params = params || {};

    if (window.Spiritz.storage) {
      window.Spiritz.storage.save();
    }

    var targetHash = buatHash(appState.peran, appState.route, appState.params);
    if (window.location.hash !== targetHash) {
      sedangSinkronHash = true;
      if (opts && opts.replace && window.history && window.history.replaceState) {
        window.history.replaceState(null, '', targetHash);
      } else if (window.history && window.history.pushState) {
        window.history.pushState(null, '', targetHash);
      } else {
        window.location.hash = targetHash;
      }
      sedangSinkronHash = false;
    }

    renderSidebar();
    renderHalaman();
  }

  // Tangani tombol browser Back / Forward
  function onRiwayatBerubah() {
    if (sedangSinkronHash) return;
    var parsed = bacaHash();
    if (!parsed) return;
    if (parsed.reset) {
      jalankanResetData();
      return;
    }
    var ui = window.Spiritz.ui;
    if (ui && ui.Sidebar && ui.Sidebar.PERAN_CONFIG[parsed.peran]) {
      appState.peran = parsed.peran;
    } else {
      appState.peran = tebakPeranDariRoute(parsed.route);
    }
    appState.route = parsed.route;
    appState.params = parsed.params || {};
    appState.dropdownBuka = false;
    if (window.Spiritz.ui && window.Spiritz.ui.Modal) {
      window.Spiritz.ui.Modal.close();
    }
    renderSidebar();
    renderHalaman();
  }

  window.addEventListener('hashchange', onRiwayatBerubah);
  window.addEventListener('popstate', onRiwayatBerubah);
  window.addEventListener('beforeunload', function () {
    if (window.Spiritz.storage) window.Spiritz.storage.save();
  });

  window.Spiritz.navigate = navigate;
  window.Spiritz.resetData = jalankanResetData;
  window.Spiritz.bukaModal = function (kontenHtml, onPasang) {
    window.Spiritz.ui.Modal.open(kontenHtml, onPasang);
  };
  window.Spiritz.tutupModal = function () {
    window.Spiritz.ui.Modal.close();
  };

  // Inisialisasi aplikasi saat halaman siap
  document.addEventListener('DOMContentLoaded', function () {
    var searchParams = new URLSearchParams(window.location.search);
    var parsed = bacaHash();

    if (searchParams.get('reset') === '1' || window.location.pathname.endsWith('/reset') || (parsed && parsed.reset)) {
      jalankanResetData();
    } else if (parsed) {
      appState.peran = parsed.peran;
      appState.route = parsed.route;
      appState.params = parsed.params || {};
      renderSidebar();
      renderHalaman();
    } else {
      navigate(appState.route, appState.params, { replace: true });
    }

    if (window.Spiritz.tester) {
      window.Spiritz.tester.init();
    }
  });
})();
