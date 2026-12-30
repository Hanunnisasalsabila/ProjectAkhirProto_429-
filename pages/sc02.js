/* =========================================================
   HALAMAN SC02 — DAFTAR TUGAS PANTAUAN & PROFIL CALON PEMAIN
   Mengacu pada board Skeleton & Hi-Fi SC02 (10 layar):
   Daftar 3 kolom (6/hal), Dropdown Status kustom, Filter Kosong,
   Belum Ada Tugas, Daftar dengan chip Laporan draf / Laporan terkirim,
   serta Profil Calon Pemain (Lengkap, Belum Diisi, Draf, Terkirim).
   ========================================================= */

window.Spiritz = window.Spiritz || {};
window.Spiritz.pages = window.Spiritz.pages || {};

(function () {
  var state = {
    cari: '',
    status: 'Semua',
    statusDropdownBuka: false,
    urut: 'terbaru',
    urutDropdownBuka: false,
    halaman: 1,
    perHalaman: 6
  };

  var OPSI_STATUS = [
    { value: 'Semua', label: 'Semua Status' },
    { value: 'belum_dimulai', label: 'Belum ada laporan' },
    { value: 'draf', label: 'Laporan draf' },
    { value: 'terkirim', label: 'Laporan terkirim' }
  ];

  var OPSI_URUT = [
    { value: 'terbaru', label: 'Terbaru ditugaskan' },
    { value: 'terlama', label: 'Terlama ditugaskan' },
    { value: 'nama-asc', label: 'Nama (A–Z)' }
  ];

  function labelFilterStatus(val) {
    var cocok = OPSI_STATUS.find(function (o) { return o.value === val; });
    return cocok ? cocok.label : 'Semua Status';
  }

  function labelFilterUrut(val) {
    var cocok = OPSI_URUT.find(function (o) { return o.value === val; });
    return cocok ? cocok.label : 'Terbaru ditugaskan';
  }

  function ringkasanDraf(calon) {
    var profilOk = Boolean(calon.posisi && calon.jenisKelamin && calon.tinggi && calon.berat && calon.wingspan && calon.kecepatanLari && calon.loncatanMaks);
    var statOk = (calon.riwayatLaga || []).length > 0;
    var mediaOk = (calon.media || []).length > 0;

    var sudah = [];
    var belum = [];
    (profilOk ? sudah : belum).push('Profil');
    (statOk ? sudah : belum).push('Statistik');
    (mediaOk ? sudah : belum).push('Foto dan Video');

    if (sudah.length === 0) return 'Draf laporan belum dikirim. Profil, Statistik, serta Foto dan Video belum lengkap.';
    if (belum.length === 0) return 'Draf laporan belum dikirim. Seluruh bagian wajib sudah terisi dan siap dikirim.';

    function gabung(arr) {
      if (arr.length === 1) return arr[0];
      if (arr.length === 2) return arr[0] + ' dan ' + arr[1];
      return arr.slice(0, -1).join(', ') + ', dan ' + arr[arr.length - 1];
    }
    return 'Draf laporan belum dikirim. ' + gabung(sudah) + ' sudah terisi, ' + gabung(belum) + ' belum.';
  }

  // SC02 — Layar 1, 2, 3, 4, 7, 9: Daftar Tugas Pantauan Calon Pemain
  function renderDaftar(container, params) {
    var ui = window.Spiritz.ui;
    var simulasiKosong = Boolean(params && (params.empty === '1' || params.empty === 1 || params.empty === true));
    var semuaCalon = simulasiKosong ? [] : window.Spiritz.data.calonPemain.slice();

    // Layar 4: Belum ada tugas (#scout/sc02-daftar?empty=1 atau belum ada data)
    if (semuaCalon.length === 0) {
      container.innerHTML =
        '<div class="page-header">' +
          '<div class="page-header-copy">' +
            '<h1 class="page-title text-h3">Daftar Tugas Pantauan Calon Pemain</h1>' +
          '</div>' +
        '</div>' +
        ui.Card({
          className: 'error-state-card',
          content:
            '<div class="pl07-state-circle">' + ui.icon('inbox', 20) + '</div>' +
            '<h2 class="card-title text-h4">Belum ada tugas</h2>' +
            '<p class="card-subtitle text-body-small">Calon pemain akan muncul di sini setelah pelatih menugaskannya kepada Anda.</p>'
        });
      return;
    }

    var daftar = semuaCalon;
    var kata = state.cari.trim().toLowerCase();

    if (kata) {
      daftar = daftar.filter(function (c) {
        return c.nama.toLowerCase().indexOf(kata) !== -1 ||
          (c.timTerakhir || '').toLowerCase().indexOf(kata) !== -1;
      });
    }
    if (state.status !== 'Semua') {
      daftar = daftar.filter(function (c) { return c.statusLaporan === state.status; });
    }

    function tglUrutSc02(c) {
      if (c.id === 'c3' && (c.tanggalDitugaskan === '2026-11-10' || !c.tanggalDitugaskan)) {
        return '2026-11-17';
      }
      return c.tanggalDitugaskan || c.tanggalDitambahkan || '';
    }

    daftar.sort(function (a, b) {
      if (state.urut === 'nama-asc') return a.nama.localeCompare(b.nama, 'id');
      if (state.urut === 'terlama') return tglUrutSc02(a).localeCompare(tglUrutSc02(b));
      return tglUrutSc02(b).localeCompare(tglUrutSc02(a));
    });

    var total = daftar.length;
    var totalHal = Math.max(1, Math.ceil(total / state.perHalaman));
    if (state.halaman > totalHal) state.halaman = totalHal;
    var mulai = (state.halaman - 1) * state.perHalaman;
    var potong = daftar.slice(mulai, mulai + state.perHalaman);

    // Dropdown Status Kustom (Layar 2)
    var menuStatusHtml = state.statusDropdownBuka
      ? '<div class="pl03-dropdown-menu" role="listbox" id="sc02-status-menu">' +
          OPSI_STATUS.map(function (op) {
            var aktif = state.status === op.value;
            return (
              '<button type="button" role="option" aria-selected="' + (aktif ? 'true' : 'false') + '" class="pl03-dropdown-item text-body-small' + (aktif ? ' text-body-small-semibold is-active' : '') + '" data-sc02-status="' + op.value + '" data-testid="opt-status-' + op.value + '">' +
                '<span>' + op.label + '</span>' +
                (aktif ? '<span>✓</span>' : '') +
              '</button>'
            );
          }).join('') +
        '</div>'
      : '';

    // Dropdown Urutkan Kustom (sesuai Figma)
    var menuUrutHtml = state.urutDropdownBuka
      ? '<div class="pl03-dropdown-menu" role="listbox" id="sc02-urut-menu">' +
          OPSI_URUT.map(function (op) {
            var aktif = state.urut === op.value;
            return (
              '<button type="button" role="option" aria-selected="' + (aktif ? 'true' : 'false') + '" class="pl03-dropdown-item text-body-small' + (aktif ? ' text-body-small-semibold is-active' : '') + '" data-sc02-urut="' + op.value + '" data-testid="opt-urut-' + op.value + '">' +
                '<span>' + op.label + '</span>' +
                (aktif ? '<span>✓</span>' : '') +
              '</button>'
            );
          }).join('') +
        '</div>'
      : '';

    var daftarHtml = '';
    if (potong.length === 0) {
      // Layar 3: Tidak ada calon pemain yang cocok
      var teksCari = state.cari.trim();
      var pesanKosong = '';
      if (teksCari && state.status !== 'Semua') {
        pesanKosong = 'Tidak ada calon pemain bernama "' + teksCari + '" dengan status ' + labelFilterStatus(state.status) + '.';
      } else if (teksCari) {
        pesanKosong = 'Tidak ada calon pemain bernama "' + teksCari + '".';
      } else {
        pesanKosong = 'Tidak ada calon pemain dengan status ' + labelFilterStatus(state.status) + '.';
      }

      daftarHtml = ui.Card({
        className: 'error-state-card',
        content:
          '<div class="pl07-state-circle text-h4">?</div>' +
          '<h2 class="card-title text-h4">Tidak ada calon pemain yang cocok</h2>' +
          '<p class="card-subtitle text-body-small">' + pesanKosong + '</p>' +
          ui.Button({
            label: 'Hapus Pencarian dan Filter',
            variant: 'secondary',
            size: 'M',
            id: 'sc02-reset',
            testId: 'btn-hapus-filter',
            track: 'SC02 Hapus Pencarian dan Filter'
          })
      });
    } else {
      // Layar 1, 7, 9: Grid 3 kolom (6 kartu per halaman)
      daftarHtml = '<div class="flex-grid-3">' + potong.map(function (c) {
        var chipStatusHtml = c.statusLaporan === 'terkirim'
          ? '<span class="sc02-chip-terkirim text-caption-semibold">Laporan terkirim</span>'
          : (c.statusLaporan === 'draf'
              ? '<span class="sc02-chip-draf text-caption-semibold">Laporan draf</span>'
              : '');

        return ui.Card({
          tag: 'article',
          clickable: true,
          className: 'player-card player-card-pl01',
          content:
            ui.PlayerAvatar(c, { size: 'banner' }) +
            '<div class="player-card-body">' +
              '<div class="pl07-card-meta">' +
                '<div class="text-body-semibold">' + c.nama + '</div>' +
                '<div class="text-caption-semibold">' + (c.timTerakhir || '-') + '</div>' +
                (c.posisi ? '<div class="text-caption text-muted">Posisi: ' + c.posisi + '</div>' : '') +
              '</div>' +
              chipStatusHtml +
              '<div class="pl07-card-action">' +
                ui.Button({
                  variant: 'secondary',
                  size: 'M',
                  fullWidth: true,
                  className: 'btn-between',
                  testId: 'btn-lihat-profil-' + c.id,
                  attrs: { 'data-sc02-profil': c.id },
                  track: 'SC02 Lihat Profil ' + c.nama,
                  html: '<span>Lihat Profil</span><span>→</span>'
                }) +
              '</div>' +
            '</div>'
        });
      }).join('') + '</div>';
    }

    var teksInfo = total === 0
      ? 'Menampilkan 0 calon pemain'
      : 'Menampilkan ' + (mulai + 1) + '–' + (mulai + potong.length) + ' dari ' + total + ' calon pemain';

    container.innerHTML =
      '<div class="page-header">' +
        '<div class="page-header-copy">' +
          '<h1 class="page-title text-h3">Daftar Tugas Pantauan Calon Pemain</h1>' +
          '<p class="page-subtitle text-body-small">Calon pemain yang ditugaskan kepada Anda, terbaru di atas.</p>' +
        '</div>' +
      '</div>' +

      '<div class="flex-between">' +
        ui.Input({
          id: 'sc02-cari',
          type: 'search',
          icon: 'search',
          placeholder: 'Cari nama atau tim terakhir',
          value: state.cari,
          className: 'search-box-fixed',
          testId: 'input-cari-tugas'
        }) +
        '<div class="flex-row-wrap">' +
          '<div class="form-group-inline">' +
            '<span class="text-body-small text-muted">Status</span>' +
            '<div class="sc02-status-wrap">' +
              '<button type="button" class="pl03-dropdown-trigger text-body-small-semibold' + (state.statusDropdownBuka ? ' is-open' : '') + '" id="sc02-status-btn" data-testid="dropdown-status-tugas" aria-haspopup="listbox" aria-expanded="' + (state.statusDropdownBuka ? 'true' : 'false') + '">' +
                '<span>' + labelFilterStatus(state.status) + '</span>' +
                ui.icon(state.statusDropdownBuka ? 'chevronUp' : 'chevronDown', 16) +
              '</button>' +
              menuStatusHtml +
            '</div>' +
          '</div>' +
          '<div class="form-group-inline">' +
            '<span class="text-body-small text-muted">Urutkan</span>' +
            '<div class="sc02-status-wrap">' +
              '<button type="button" class="pl03-dropdown-trigger text-body-small-semibold' + (state.urutDropdownBuka ? ' is-open' : '') + '" id="sc02-urut-btn" data-testid="select-urut-tugas" aria-haspopup="listbox" aria-expanded="' + (state.urutDropdownBuka ? 'true' : 'false') + '">' +
                '<span>' + labelFilterUrut(state.urut) + '</span>' +
                ui.icon(state.urutDropdownBuka ? 'chevronUp' : 'chevronDown', 16) +
              '</button>' +
              menuUrutHtml +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>' +

      daftarHtml +

      (total > 0 ? (
        '<div class="pagination-bottom">' +
          ui.Pagination({
            page: state.halaman,
            totalPages: totalHal,
            infoText: teksInfo,
            prevId: 'sc02-prev',
            nextId: 'sc02-next'
          }) +
        '</div>'
      ) : '');

    document.getElementById('sc02-cari').addEventListener('input', function (e) {
      state.cari = e.target.value;
      state.halaman = 1;
      state.statusDropdownBuka = false;
      state.urutDropdownBuka = false;
      renderDaftar(container, params);
      var f = document.getElementById('sc02-cari');
      if (f) { f.focus(); f.setSelectionRange(f.value.length, f.value.length); }
    });

    document.getElementById('sc02-status-btn').addEventListener('click', function () {
      state.statusDropdownBuka = !state.statusDropdownBuka;
      if (state.statusDropdownBuka) state.urutDropdownBuka = false;
      renderDaftar(container, params);
    });

    container.querySelectorAll('[data-sc02-status]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.status = btn.getAttribute('data-sc02-status');
        state.statusDropdownBuka = false;
        state.halaman = 1;
        renderDaftar(container, params);
      });
    });

    document.getElementById('sc02-urut-btn').addEventListener('click', function () {
      state.urutDropdownBuka = !state.urutDropdownBuka;
      if (state.urutDropdownBuka) state.statusDropdownBuka = false;
      renderDaftar(container, params);
    });

    container.querySelectorAll('[data-sc02-urut]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.urut = btn.getAttribute('data-sc02-urut');
        state.urutDropdownBuka = false;
        state.halaman = 1;
        renderDaftar(container, params);
      });
    });

    var btnReset = document.getElementById('sc02-reset');
    if (btnReset) btnReset.addEventListener('click', function () {
      state.cari = '';
      state.status = 'Semua';
      state.statusDropdownBuka = false;
      state.urutDropdownBuka = false;
      state.halaman = 1;
      renderDaftar(container, params);
    });

    container.querySelectorAll('[data-sc02-profil]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.statusDropdownBuka = false;
        state.urutDropdownBuka = false;
        window.Spiritz.navigate('sc02-profil', { calonId: btn.getAttribute('data-sc02-profil') });
      });
    });

    container.querySelectorAll('[data-page]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.halaman = parseInt(btn.getAttribute('data-page'), 10);
        renderDaftar(container, params);
      });
    });

    var prevBtn = document.getElementById('sc02-prev');
    if (prevBtn) prevBtn.addEventListener('click', function () {
      if (state.halaman > 1) { state.halaman -= 1; renderDaftar(container, params); }
    });
    var nextBtn = document.getElementById('sc02-next');
    if (nextBtn) nextBtn.addEventListener('click', function () {
      if (state.halaman < totalHal) { state.halaman += 1; renderDaftar(container, params); }
    });
  }

  // SC02 — Layar 5, 6, 8, 10: Profil Calon Pemain
  function renderProfil(container, params) {
    var utils = window.Spiritz.utils;
    var ui = window.Spiritz.ui;
    var calon = window.Spiritz.data.calonPemain.find(function (c) {
      return c.id === (params && params.calonId);
    }) || window.Spiritz.data.calonPemain[0];

    var bannerHtml = '';
    var adalahTerkirim = calon.statusLaporan === 'terkirim';

    if (adalahTerkirim) {
      var pesanTerkirim = calon.rekomendasi
        ? 'Laporan dan rekomendasi (Grade ' + calon.rekomendasi.grade + ') sudah dikirim ke pelatih.'
        : 'Laporan sudah dikirim ke pelatih. Rekomendasi belum diberikan.';
      bannerHtml = ui.Banner({ message: pesanTerkirim, variant: 'success' });
    } else if (calon.statusLaporan === 'draf') {
      bannerHtml = '<div class="sc02-status-bar text-body-small-semibold">' + ringkasanDraf(calon) + '</div>';
    }

    var aksiHtml =
      '<div class="flex-col-sm">' +
        '<div>' +
          ui.Button({
            label: 'Mulai Membuat Laporan',
            variant: 'primary',
            size: 'M',
            id: 'sc02-ke-sc01',
            testId: 'btn-mulai-laporan',
            disabled: adalahTerkirim,
            track: 'SC02 Mulai Membuat Laporan'
          }) +
        '</div>' +
        '<div class="text-caption text-muted">Data fisik dan kemampuan atletik diisi di laporan.</div>' +
      '</div>';

    function nilaiAtauBelum(val, satuan) {
      if (val === null || val === undefined || val === '') {
        return '<span class="sc02-empty-val">Belum diisi</span>';
      }
      var teks = satuan === 'detik' ? utils.formatAngka(val, 1) + ' detik' : val + ' ' + satuan;
      return '<strong class="tabular-nums">' + teks + '</strong>';
    }

    container.innerHTML =
      '<div class="pl03-top-block">' +
        ui.Button({
          label: '‹ Kembali ke Daftar',
          variant: 'secondary',
          size: 'M',
          id: 'sc02-kembali',
          testId: 'btn-kembali-daftar',
          track: 'SC02 Kembali ke Daftar'
        }) +
        '<h1 class="page-title text-h3">Profil Calon Pemain</h1>' +
      '</div>' +

      bannerHtml +

      '<div class="sc02-profil-split">' +
        '<div class="sc02-profil-left">' +
          ui.Card({
            content:
              '<div class="text-caption-semibold">Identitas Calon Pemain</div>' +
              '<div class="sc02-identity-row">' +
                ui.PlayerAvatar(calon, { size: 'lg' }) +
                '<div class="flex-col-sm">' +
                  '<div class="text-caption text-muted">Nama</div>' +
                  '<div class="text-h3">' + calon.nama + '</div>' +
                  '<div class="text-caption text-muted">Tim Terakhir</div>' +
                  '<div class="text-body-small-semibold">' + (calon.timTerakhir || '-') + '</div>' +
                '</div>' +
              '</div>' +
              '<div class="profile-divider"></div>' +
              '<div class="sc02-identity-cols">' +
                '<div class="sc02-identity-field">' +
                  '<span class="text-caption text-muted">Posisi</span>' +
                  '<strong class="text-body-small-semibold">' + (calon.posisi || 'Belum diisi') + '</strong>' +
                '</div>' +
                '<div class="sc02-identity-field">' +
                  '<span class="text-caption text-muted">Jenis Kelamin</span>' +
                  '<strong class="text-body-small-semibold">' + (calon.jenisKelamin || 'Belum diisi') + '</strong>' +
                '</div>' +
              '</div>'
          }) +
          aksiHtml +
        '</div>' +

        '<div class="sc02-profil-right">' +
          ui.Card({
            content:
              '<div class="text-caption-semibold">Data Fisik</div>' +
              '<div class="pl02-kv-list">' +
                '<div class="pl02-kv-row pl02-kv-row-first text-body-small"><span class="text-muted">Tinggi Badan</span>' + nilaiAtauBelum(calon.tinggi, 'cm') + '</div>' +
                '<div class="pl02-kv-row text-body-small"><span class="text-muted">Berat Badan</span>' + nilaiAtauBelum(calon.berat, 'kg') + '</div>' +
                '<div class="pl02-kv-row text-body-small"><span class="text-muted">Wingspan</span>' + nilaiAtauBelum(calon.wingspan, 'cm') + '</div>' +
              '</div>'
          }) +

          ui.Card({
            content:
              '<div class="text-caption-semibold">Kemampuan Atletik</div>' +
              '<div class="pl02-kv-list">' +
                '<div class="pl02-kv-row pl02-kv-row-first text-body-small"><span class="text-muted">Kecepatan Lari</span>' + nilaiAtauBelum(calon.kecepatanLari, 'detik') + '</div>' +
                '<div class="pl02-kv-row text-body-small"><span class="text-muted">Tinggi Loncatan Maksimal</span>' + nilaiAtauBelum(calon.loncatanMaks, 'cm') + '</div>' +
              '</div>'
          }) +
        '</div>' +
      '</div>';

    document.getElementById('sc02-kembali').addEventListener('click', function () {
      window.Spiritz.navigate('sc02-daftar');
    });

    var btnSc01 = document.getElementById('sc02-ke-sc01');
    if (btnSc01 && !adalahTerkirim) {
      btnSc01.addEventListener('click', function () {
        if (calon.statusLaporan === 'belum_dimulai') {
          calon.statusLaporan = 'draf';
          if (window.Spiritz.storage) window.Spiritz.storage.save();
        }
        window.Spiritz.navigate('sc01-laporan', { calonId: calon.id, tab: 'profil' });
      });
    }
  }

  window.Spiritz.pages.sc02 = {
    renderDaftar: renderDaftar,
    renderProfil: renderProfil
  };
})();
