/* =========================================================
   HALAMAN PL06 — PERBANDINGAN PEMAIN TIM DENGAN CALON PEMAIN
   Mengacu pada board Skeleton & Hi-Fi PL06 (6 layar):
   Pilih Pemain Pembanding (1–3 pemain tim), Ubah Pemain Pembanding
   (3/3 batas tercapai), Hasil 4 Kolom (maks), Hasil 2 Kolom (+ Tambah Pembanding),
   Hasil dengan Pemain Belum Ada Data, dan Data Gagal Dimuat (Coba lagi).
   ========================================================= */

window.Spiritz = window.Spiritz || {};
window.Spiritz.pages = window.Spiritz.pages || {};

(function () {
  var state = {
    calonId: 'c1',
    pilihanIds: [],
    cari: '',
    posisi: 'Semua',
    halaman: 1,
    perHalaman: 12,
    modeUbah: false
  };

  var POSISI_LIST = ['Semua', 'Point Guard', 'Shooting Guard', 'Small Forward', 'Power Forward', 'Center'];

  // Layar 6: State Data Gagal Dimuat (#pelatih/pl06-hasil?calonId=c1&error=1)
  function renderGagalDimuat(container, calon, targetRoute) {
    var ui = window.Spiritz.ui;
    container.innerHTML =
      '<div class="pl03-top-block">' +
        ui.Button({
          label: '‹ Kembali ke Laporan Scout',
          variant: 'secondary',
          size: 'M',
          id: 'pl06-err-kembali',
          testId: 'btn-kembali-laporan'
        }) +
        '<h1 class="page-title text-h3">Perbandingan Pemain dengan Calon Pemain</h1>' +
      '</div>' +
      ui.Card({
        className: 'error-state-card',
        content:
          '<div class="error-icon-circle">' + ui.icon('warning', 20) + '</div>' +
          '<h2 class="card-title text-h3">Data gagal dimuat</h2>' +
          '<p class="card-subtitle text-body-small">Profil dan statistik umum calon pemain dan pemain tim belum<br/>bisa ditampilkan. Periksa koneksi, lalu coba lagi.</p>' +
          ui.Button({
            label: 'Coba lagi',
            variant: 'primary',
            size: 'M',
            id: 'pl06-coba-lagi',
            testId: 'btn-coba-lagi',
            track: 'PL06 Coba Lagi'
          })
      });

    document.getElementById('pl06-err-kembali').addEventListener('click', function () {
      window.Spiritz.navigate('pl05-detail', { calonId: calon.id });
    });
    document.getElementById('pl06-coba-lagi').addEventListener('click', function () {
      window.Spiritz.navigate(targetRoute, { calonId: calon.id }, { replace: true });
    });
  }

  // PL06 — Layar 1 & 2: Pilih / Ubah Pemain Pembanding (1–3 pemain tim)
  function renderPilih(container, params) {
    var ui = window.Spiritz.ui;
    if (params && params.calonId && params.calonId !== state.calonId) {
      state.calonId = params.calonId;
      state.pilihanIds = [];
      state.halaman = 1;
      state.modeUbah = false;
    }
    if (params && params.modeUbah !== undefined) {
      state.modeUbah = Boolean(params.modeUbah);
    }

    var calon = window.Spiritz.data.calonPemain.find(function (c) { return c.id === state.calonId; }) || window.Spiritz.data.calonPemain[0];

    var gagalDimuat = Boolean(params && (params.error === '1' || params.error === 1 || params.error === true)) || Boolean(window.Spiritz.net && window.Spiritz.net.isOffline());
    if (gagalDimuat) {
      renderGagalDimuat(container, calon, 'pl06-pilih');
      return;
    }

    if (calon.statusLaporan !== 'terkirim') {
      container.innerHTML =
        '<div class="pl03-top-block">' +
          ui.Button({
            label: '‹ Kembali ke Laporan Scout',
            variant: 'secondary',
            size: 'M',
            id: 'pl06-kembali-daftar',
            testId: 'btn-kembali-laporan'
          }) +
          '<h1 class="page-title text-h3">Perbandingan Pemain dengan Calon Pemain</h1>' +
        '</div>' +
        '<div class="empty-state pl03-empty-box">' +
          '<h2 class="text-h4">Belum ada data</h2>' +
          '<p class="text-body-small text-muted">Laporan scout untuk ' + calon.nama + ' belum dikirim, sehingga belum dapat dibandingkan dengan pemain tim.</p>' +
        '</div>';
      document.getElementById('pl06-kembali-daftar').addEventListener('click', function () {
        window.Spiritz.navigate('pl05-daftar');
      });
      return;
    }

    var batasPenuh = state.pilihanIds.length >= 3;

    var daftar = window.Spiritz.data.pemainTim.slice();
    var kata = state.cari.trim().toLowerCase();
    if (kata) {
      daftar = daftar.filter(function (p) { return p.nama.toLowerCase().indexOf(kata) !== -1; });
    }
    if (state.posisi !== 'Semua') {
      daftar = daftar.filter(function (p) { return p.posisi === state.posisi; });
    }
    daftar.sort(function (a, b) {
      return a.nama.localeCompare(b.nama, 'id');
    });

    var total = daftar.length;
    var totalHal = Math.max(1, Math.ceil(total / state.perHalaman));
    if (state.halaman > totalHal) state.halaman = totalHal;
    var mulai = (state.halaman - 1) * state.perHalaman;
    var potong = daftar.slice(mulai, mulai + state.perHalaman);

    var opsiPosisi = POSISI_LIST.map(function (pos) {
      return { value: pos, label: pos === 'Semua' ? 'Semua Posisi' : pos };
    });

    var kartuHtml = potong.length === 0
      ? '<div class="empty-state">' +
          '<h3 class="text-h4">Pemain tidak ditemukan</h3>' +
          '<p class="text-body-small text-muted">Tidak ada pemain tim yang cocok dengan pencarian atau filter posisi.</p>' +
          ui.Button({ label: 'Reset Filter', variant: 'primary', size: 'M', id: 'pl06-reset-filter', testId: 'btn-reset-filter' }) +
        '</div>'
      : '<div class="flex-grid-4-cards">' + potong.map(function (p) {
          var terpilih = state.pilihanIds.indexOf(p.id) !== -1;
          var terkunci = !terpilih && batasPenuh;
          var cardCls = 'pl04-pick-card' + (terpilih ? ' is-active' : '') + (terkunci ? ' is-dimmed' : '');

          var tombolHtml = terpilih
            ? '<button type="button" class="pl04-pill-status pl04-pill-btn text-caption-semibold" data-toggle-pl06="' + p.id + '" data-testid="btn-pilih-' + p.id + '" data-track="PL06 Batal Pilih ' + p.nama + '">Dipilih</button>'
            : ui.Button({
                label: 'Pilih untuk dibandingkan',
                variant: 'secondary',
                size: 'S',
                fullWidth: true,
                disabled: terkunci,
                testId: 'btn-pilih-' + p.id,
                attrs: { 'data-toggle-pl06': p.id },
                track: 'PL06 Pilih ' + p.nama
              });

          return (
            '<article class="' + cardCls + '"' + (!terkunci ? ' data-card-pl06="' + p.id + '"' : '') + '>' +
              '<div class="pl04-banner-wrap">' +
                ui.PlayerAvatar(p, { size: 'banner' }) +
                '<span class="pl04-check-badge text-caption-semibold' + (terpilih ? ' is-checked' : '') + '" aria-hidden="true">' + (terpilih ? '✓' : '') + '</span>' +
              '</div>' +
              '<div class="pl04-card-body">' +
                '<div class="flex-col-sm">' +
                  '<div class="text-body-small-semibold">' + p.nama + '</div>' +
                  '<div class="text-caption text-muted">Posisi: ' + p.posisi + '</div>' +
                '</div>' +
                tombolHtml +
              '</div>' +
            '</article>'
          );
        }).join('') + '</div>';

    var teksInfo = total === 0
      ? 'Menampilkan 0 pemain'
      : 'Menampilkan ' + (mulai + 1) + '–' + (mulai + potong.length) + ' dari ' + total + ' pemain';

    container.innerHTML =
      '<div class="pl03-top-block">' +
        ui.Button({
          label: '‹ Kembali ke Laporan Scout',
          variant: 'secondary',
          size: 'M',
          id: 'pl06-kembali-laporan',
          testId: 'btn-kembali-laporan',
          track: 'PL06 Kembali ke Laporan Scout'
        }) +
      '</div>' +

      '<div class="page-header">' +
        '<div class="page-header-copy">' +
          '<h1 class="page-title text-h3">' + (state.modeUbah ? 'Ubah Pemain Pembanding' : 'Pilih Pemain Pembanding') + '</h1>' +
          '<p class="page-subtitle text-body-small">' +
            (state.modeUbah
              ? 'Pilih 1 sampai 3 pemain tim. Hapus centang untuk mengganti pemain pembanding.'
              : 'Pilih 1 sampai 3 pemain tim untuk dibandingkan dengan calon pemain.') +
          '</p>' +
        '</div>' +
        '<div class="page-actions">' +
          '<span class="text-body-small-semibold tabular-nums">' + state.pilihanIds.length + ' dari 3 pemain dipilih</span>' +
          ui.Button({
            label: 'Bandingkan',
            variant: 'primary',
            size: 'M',
            id: 'pl06-mulai-banding',
            testId: 'btn-bandingkan',
            disabled: state.pilihanIds.length < 1,
            track: 'PL06 Bandingkan'
          }) +
        '</div>' +
      '</div>' +

      '<div class="pl06-calon-bar">' +
        ui.PlayerAvatar(calon, { size: 'sm' }) +
        '<div class="flex-col-sm">' +
          '<span class="text-caption text-muted">Calon Pemain</span>' +
          '<span class="text-body-small-semibold">' + calon.nama + '</span>' +
        '</div>' +
        '<span class="pl06-pos-badge text-caption-semibold">' + (calon.posisi || '-') + '</span>' +
      '</div>' +

      '<div class="text-body-small-semibold">Pemain Tim</div>' +

      '<div class="pl07-filter-row">' +
        ui.Input({
          id: 'pl06-cari',
          type: 'search',
          icon: 'search',
          placeholder: 'Cari nama pemain tim',
          value: state.cari,
          className: 'search-box-fixed',
          testId: 'input-cari-pemain-tim'
        }) +
        ui.Input({
          id: 'pl06-posisi',
          label: 'Posisi',
          inline: true,
          as: 'select',
          options: opsiPosisi,
          value: state.posisi,
          testId: 'select-posisi-tim'
        }) +
      '</div>' +

      kartuHtml +

      (total > 0 ? ui.Pagination({
        page: state.halaman,
        totalPages: totalHal,
        infoText: teksInfo,
        prevId: 'pl06-prev',
        nextId: 'pl06-next'
      }) : '');

    document.getElementById('pl06-kembali-laporan').addEventListener('click', function () {
      window.Spiritz.navigate('pl05-detail', { calonId: calon.id });
    });

    document.getElementById('pl06-mulai-banding').addEventListener('click', function () {
      window.Spiritz.navigate('pl06-hasil', { calonId: calon.id });
    });

    document.getElementById('pl06-cari').addEventListener('input', function (e) {
      state.cari = e.target.value;
      state.halaman = 1;
      renderPilih(container);
      var f = document.getElementById('pl06-cari');
      if (f) { f.focus(); f.setSelectionRange(f.value.length, f.value.length); }
    });

    document.getElementById('pl06-posisi').addEventListener('change', function (e) {
      state.posisi = e.target.value;
      state.halaman = 1;
      renderPilih(container);
    });

    var btnReset = document.getElementById('pl06-reset-filter');
    if (btnReset) {
      btnReset.addEventListener('click', function () {
        state.cari = '';
        state.posisi = 'Semua';
        state.halaman = 1;
        renderPilih(container);
      });
    }

    function togglePemain(pid) {
      var idx = state.pilihanIds.indexOf(pid);
      if (idx !== -1) {
        state.pilihanIds.splice(idx, 1);
      } else if (state.pilihanIds.length < 3) {
        state.pilihanIds.push(pid);
      }
      renderPilih(container);
    }

    container.querySelectorAll('[data-toggle-pl06]').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        togglePemain(btn.getAttribute('data-toggle-pl06'));
      });
    });

    container.querySelectorAll('[data-card-pl06]').forEach(function (card) {
      card.addEventListener('click', function () {
        togglePemain(card.getAttribute('data-card-pl06'));
      });
    });

    container.querySelectorAll('[data-page]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.halaman = parseInt(btn.getAttribute('data-page'), 10);
        renderPilih(container);
      });
    });

    var prevBtn = document.getElementById('pl06-prev');
    if (prevBtn) prevBtn.addEventListener('click', function () {
      if (state.halaman > 1) { state.halaman -= 1; renderPilih(container); }
    });
    var nextBtn = document.getElementById('pl06-next');
    if (nextBtn) nextBtn.addEventListener('click', function () {
      if (state.halaman < totalHal) { state.halaman += 1; renderPilih(container); }
    });
  }

  // PL06 — Layar 3, 4, 5, 6: Hasil Perbandingan Pemain dengan Calon Pemain
  function renderHasil(container, params) {
    var ui = window.Spiritz.ui;
    if (params && params.calonId) {
      state.calonId = params.calonId;
    }

    var calon = window.Spiritz.data.calonPemain.find(function (c) { return c.id === state.calonId; }) || window.Spiritz.data.calonPemain[0];

    var gagalDimuat = Boolean(params && (params.error === '1' || params.error === 1 || params.error === true)) || Boolean(window.Spiritz.net && window.Spiritz.net.isOffline());
    if (gagalDimuat) {
      renderGagalDimuat(container, calon, 'pl06-hasil');
      return;
    }

    if (calon.statusLaporan !== 'terkirim') {
      window.Spiritz.navigate('pl06-pilih', { calonId: calon.id }, { replace: true });
      return;
    }

    var semuaTim = window.Spiritz.data.pemainTim;
    var pembanding = state.pilihanIds.map(function (id) {
      return semuaTim.find(function (p) { return p.id === id; });
    }).filter(Boolean);

    if (pembanding.length === 0) {
      window.Spiritz.navigate('pl06-pilih', { calonId: calon.id });
      return;
    }

    // Minimal 1 pemain tim wajib tetap ada: tombol Keluarkan tampil hanya jika pembanding > 1
    var bisaKeluarkan = pembanding.length > 1;
    var bisaTambah = pembanding.length < 3;

    var daftarKolom = [Object.assign({}, calon, { adalahCalon: true, bisaDikeluarkan: false })].concat(
      pembanding.map(function (p) {
        return Object.assign({}, p, { bisaDikeluarkan: bisaKeluarkan });
      })
    );

    container.innerHTML =
      '<div class="pl03-top-block">' +
        ui.Button({
          label: '‹ Kembali ke Laporan Scout',
          variant: 'secondary',
          size: 'M',
          id: 'pl06-hasil-kembali',
          testId: 'btn-kembali-laporan',
          track: 'PL06 Kembali ke Laporan Scout'
        }) +
        '<div class="page-header-copy">' +
          '<h1 class="page-title text-h3">Perbandingan Pemain dengan Calon Pemain</h1>' +
          '<p class="page-subtitle text-caption">Profil dan statistik umum calon pemain dan pemain tim yang dipilih.</p>' +
        '</div>' +
      '</div>' +

      (bisaTambah
        ? '<div class="pl04-action-row">' +
            ui.Button({
              label: 'Tambah Pembanding',
              variant: 'primary',
              size: 'M',
              id: 'pl06-tambah-pembanding',
              testId: 'btn-tambah-pembanding',
              track: 'PL06 Tambah Pembanding'
            }) +
          '</div>'
        : '') +

      window.Spiritz.renderTabelPerbandingan(daftarKolom, { tampilkanTimTerakhir: true });

    document.getElementById('pl06-hasil-kembali').addEventListener('click', function () {
      window.Spiritz.navigate('pl05-detail', { calonId: calon.id });
    });

    var btnTambah = document.getElementById('pl06-tambah-pembanding');
    if (btnTambah) {
      btnTambah.addEventListener('click', function () {
        window.Spiritz.navigate('pl06-pilih', { calonId: calon.id, modeUbah: true });
      });
    }

    container.querySelectorAll('[data-keluarkan]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var pid = btn.getAttribute('data-keluarkan');
        if (state.pilihanIds.length <= 1) return;
        var idxLama = state.pilihanIds.indexOf(pid);
        var target = semuaTim.find(function (p) { return p.id === pid; });
        var namaKeluar = target ? target.nama : 'Pemain';

        state.pilihanIds = state.pilihanIds.filter(function (id) { return id !== pid; });
        renderHasil(container, params);
        ui.Toast.show(namaKeluar + ' dikeluarkan dari perbandingan.', {
          variant: 'neutral',
          centered: true,
          durationMs: 3000,
          actionLabel: 'Urungkan',
          onAction: function () {
            if (state.pilihanIds.indexOf(pid) === -1 && state.pilihanIds.length < 3) {
              var pos = Math.min(Math.max(0, idxLama), state.pilihanIds.length);
              state.pilihanIds.splice(pos, 0, pid);
              renderHasil(container, params);
            }
          }
        });
      });
    });
  }

  window.Spiritz.pages.pl06 = {
    renderPilih: renderPilih,
    renderHasil: renderHasil
  };
})();
