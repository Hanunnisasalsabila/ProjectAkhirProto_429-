/* =========================================================
   HALAMAN SC03 — BANDINGKAN CALON PEMAIN (SCOUT)
   Mengacu pada board Skeleton & Hi-Fi SC03 (7 layar):
   - Layar 1: Pilih Calon Pemain (hanya yang laporannya dikirim, 3x2 kartu)
   - Layar 2: Kondisi Laporan Calon Belum Dikirim (banner notice + kartu putus-putus)
   - Layar 3: Pilih Pemain Tim (1–4 dari 15 pemain, grid 5x3, checkbox kanan atas)
   - Layar 4: Batas 4 Pemain Tim Tercapai (banner notice + pill oranye + kartu lain terkunci)
   - Layar 5: Hasil Perbandingan 2 Kolom (1 calon + 1 pemain tim, tanpa tombol Keluarkan)
   - Layar 6: Hasil Perbandingan Maks 5 Kolom (dengan catatan Belum ada data + Keluarkan)
   - Layar 7: Keluarkan Pemain Tim + Toast Urungkan
   ========================================================= */

window.Spiritz = window.Spiritz || {};
window.Spiritz.pages = window.Spiritz.pages || {};

(function () {
  var state = {
    calonId: 'c1',
    pilihanIds: [],
    cariCalon: '',
    halCalon: 1,
    perHalCalon: 6
  };

  function renderGagalDimuat(container, judul, subjudul, backLabel, backRoute, backParams, retryRoute, retryParams) {
    var ui = window.Spiritz.ui;
    container.innerHTML =
      '<div class="pl03-top-block">' +
        (backLabel
          ? ui.Button({
              label: backLabel,
              variant: 'secondary',
              size: 'M',
              id: 'sc03-err-kembali',
              testId: 'btn-kembali-error'
            })
          : '') +
        '<div class="page-header-copy">' +
          '<h1 class="page-title text-h3">' + judul + '</h1>' +
          (subjudul ? '<p class="page-subtitle text-body-small">' + subjudul + '</p>' : '') +
        '</div>' +
      '</div>' +
      ui.Card({
        className: 'error-state-card',
        content:
          '<div class="error-icon-circle">' + ui.icon('warning', 20) + '</div>' +
          '<h2 class="card-title text-h3">Data gagal dimuat</h2>' +
          '<p class="card-subtitle text-body-small">Data perbandingan calon pemain dan pemain tim belum bisa ditampilkan.<br/>Periksa koneksi, lalu coba lagi.</p>' +
          ui.Button({
            label: 'Coba lagi',
            variant: 'primary',
            size: 'M',
            id: 'sc03-coba-lagi',
            testId: 'btn-coba-lagi',
            track: 'SC03 Coba Lagi'
          })
      });

    var btnBack = document.getElementById('sc03-err-kembali');
    if (btnBack) {
      btnBack.addEventListener('click', function () {
        window.Spiritz.navigate(backRoute, backParams || {});
      });
    }
    document.getElementById('sc03-coba-lagi').addEventListener('click', function () {
      window.Spiritz.navigate(retryRoute, retryParams || {}, { replace: true });
    });
  }

  // SC03 — Layar 1 & 2: Pilih Calon Pemain
  function renderPilihCalon(container, params) {
    var ui = window.Spiritz.ui;
    var gagalDimuat = Boolean(params && (params.error === '1' || params.error === 1 || params.error === true)) || Boolean(window.Spiritz.net && window.Spiritz.net.isOffline());
    if (gagalDimuat) {
      renderGagalDimuat(
        container,
        'Bandingkan Calon Pemain',
        'Pilih calon pemain yang akan dibandingkan dengan pemain tim. Hanya calon yang laporannya sudah dikirim yang bisa dipilih.',
        '',
        'sc03-pilih-calon',
        {},
        'sc03-pilih-calon',
        {}
      );
      return;
    }

    var semuaCalon = window.Spiritz.data.calonPemain;
    var belumId = params && params.belumDikirim ? String(params.belumDikirim) : '';
    var calonBelum = belumId ? semuaCalon.find(function (c) { return c.id === belumId; }) : null;
    var tampilkanBelumDikirim = Boolean(calonBelum);

    // Hanya calon yang laporannya sudah dikirim, diurutkan berdasarkan tanggalDitugaskan terbaru di atas
    var daftarTerkirimSemua = semuaCalon.filter(function (c) {
      return c.statusLaporan === 'terkirim';
    }).sort(function (a, b) {
      return (b.tanggalDitugaskan || b.tanggalDitambahkan || '').localeCompare(a.tanggalDitugaskan || a.tanggalDitambahkan || '');
    });

    var kataCari = state.cariCalon.trim().toLowerCase();
    var daftarTerkirim = kataCari
      ? daftarTerkirimSemua.filter(function (c) {
          return c.nama.toLowerCase().indexOf(kataCari) !== -1 ||
            (c.timTerakhir || '').toLowerCase().indexOf(kataCari) !== -1;
        })
      : daftarTerkirimSemua;

    var totalTerkirim = daftarTerkirim.length;
    var totalHal = Math.max(1, Math.ceil(totalTerkirim / state.perHalCalon));
    if (state.halCalon > totalHal) state.halCalon = totalHal;
    var mulai = (state.halCalon - 1) * state.perHalCalon;
    var potong = daftarTerkirim.slice(mulai, mulai + state.perHalCalon);

    // Jika sedang menampilkan kondisi Layar 2 (calon laporan belum dikirim),
    // pastikan kartu calon tersebut muncul pada halaman 1 dalam kondisi disabled putus-putus
    if (tampilkanBelumDikirim && state.halCalon === 1 && !kataCari) {
      var sudahAda = potong.some(function (c) { return c.id === calonBelum.id; });
      if (!sudahAda) {
        if (potong.length >= 6) {
          potong = potong.slice(0, 3).concat([calonBelum], potong.slice(3, 5));
        } else {
          potong = potong.concat([calonBelum]);
        }
      }
    }

    var kartuHtml = potong.length === 0
      ? (kataCari && daftarTerkirimSemua.length > 0
          ? '<div class="empty-state">' +
              '<div class="pl07-state-circle text-h4">?</div>' +
              '<h3 class="text-h4">Tidak ada calon pemain yang cocok</h3>' +
              '<p class="text-body-small text-muted">Tidak ada calon pemain bernama "' + state.cariCalon.trim() + '" yang laporannya sudah dikirim.</p>' +
              ui.Button({
                label: 'Hapus Pencarian',
                variant: 'secondary',
                size: 'M',
                id: 'sc03-reset-cari',
                testId: 'btn-hapus-pencarian',
                track: 'SC03 Hapus Pencarian'
              }) +
            '</div>'
          : '<div class="empty-state">' +
              '<div class="empty-icon-circle">' + ui.icon('inbox', 24) + '</div>' +
              '<h3 class="text-h4">Belum ada calon pemain yang laporannya dikirim</h3>' +
              '<p class="text-body-small text-muted">Selesaikan dan kirim laporan calon pemain di menu Daftar Tugas Pantauan terlebih dahulu.</p>' +
              ui.Button({
                label: 'Ke Daftar Tugas Pantauan',
                variant: 'primary',
                size: 'M',
                id: 'sc03-ke-tugas',
                testId: 'btn-ke-tugas-pantauan'
              }) +
            '</div>')
      : '<div class="flex-grid-3">' + potong.map(function (c) {
          var isBelum = (tampilkanBelumDikirim && c.id === calonBelum.id) || c.statusLaporan !== 'terkirim';
          if (isBelum) {
            return ui.Card({
              tag: 'article',
              className: 'player-card-pl01 sc03-card-unsubmitted',
              content:
                ui.PlayerAvatar(c, { size: 'banner' }) +
                '<div class="player-card-body sc03-card-body-unsubmitted">' +
                  '<div class="flex-col-sm">' +
                    '<div class="text-body-semibold">' + c.nama + '</div>' +
                    '<div class="text-body-small-semibold">' + c.timTerakhir + '</div>' +
                    '<div class="text-body-small text-muted">Posisi: ' + (c.posisi || '-') + '</div>' +
                  '</div>' +
                  ui.Button({
                    label: 'Laporan belum dikirim',
                    variant: 'secondary',
                    size: 'M',
                    fullWidth: true,
                    disabled: true,
                    className: 'sc03-btn-left',
                    testId: 'btn-belum-dikirim-' + c.id
                  }) +
                '</div>'
            });
          }

          return ui.Card({
            tag: 'article',
            clickable: true,
            className: 'player-card-pl01',
            content:
              ui.PlayerAvatar(c, { size: 'banner' }) +
              '<div class="player-card-body">' +
                '<div class="flex-col-sm">' +
                  '<div class="text-body-semibold">' + c.nama + '</div>' +
                  '<div class="text-body-small-semibold">' + c.timTerakhir + '</div>' +
                  '<div class="text-body-small text-muted">Posisi: ' + (c.posisi || '-') + '</div>' +
                '</div>' +
                ui.Button({
                  label: '<span>Bandingkan</span><span>→</span>',
                  variant: 'secondary',
                  size: 'M',
                  fullWidth: true,
                  className: 'btn-between',
                  testId: 'btn-bandingkan-' + c.id,
                  attrs: { 'data-sc03-calon': c.id },
                  track: 'SC03 Pilih Calon ' + c.nama
                }) +
              '</div>'
          });
        }).join('') + '</div>';

    var bannerBelumHtml = tampilkanBelumDikirim
      ? ui.Banner({
          variant: 'notice',
          message: '<strong>Laporan calon pemain ini belum dikirim.</strong> Pilih calon pemain lain.'
        })
      : '';

    var jumlahTampilAkhir = Math.min(mulai + state.perHalCalon, totalTerkirim);

    container.innerHTML =
      '<div class="page-header">' +
        '<div class="page-header-copy">' +
          '<h1 class="page-title text-h3">Bandingkan Calon Pemain</h1>' +
          '<p class="page-subtitle text-body-small">Pilih calon pemain yang akan dibandingkan dengan pemain tim. Hanya calon yang laporannya sudah dikirim yang bisa dipilih.</p>' +
        '</div>' +
      '</div>' +

      '<div class="flex-between">' +
        ui.Input({
          id: 'sc03-cari-calon',
          type: 'search',
          icon: 'search',
          placeholder: 'Cari nama calon pemain',
          value: state.cariCalon,
          className: 'search-box-fixed',
          testId: 'input-cari-calon-sc03'
        }) +
      '</div>' +

      bannerBelumHtml +

      ui.Card({
        className: 'sc03-outer-panel',
        content:
          '<div class="text-body-small-semibold">Calon Pemain</div>' +
          kartuHtml
      }) +

      (totalTerkirim > 0
        ? '<div class="pagination-bottom">' +
            ui.Pagination({
              page: state.halCalon,
              totalPages: totalHal,
              infoText: 'Menampilkan ' + (mulai + 1) + '–' + jumlahTampilAkhir + ' dari ' + totalTerkirim + ' calon pemain yang laporannya sudah dikirim',
              prevId: 'sc03-prev',
              nextId: 'sc03-next'
            }) +
          '</div>'
        : '');

    var inpCari = document.getElementById('sc03-cari-calon');
    if (inpCari) {
      inpCari.addEventListener('input', function (e) {
        state.cariCalon = e.target.value;
        state.halCalon = 1;
        renderPilihCalon(container, params);
        var f = document.getElementById('sc03-cari-calon');
        if (f) { f.focus(); f.setSelectionRange(f.value.length, f.value.length); }
      });
    }

    var btnResetCari = document.getElementById('sc03-reset-cari');
    if (btnResetCari) {
      btnResetCari.addEventListener('click', function () {
        state.cariCalon = '';
        state.halCalon = 1;
        renderPilihCalon(container, params);
      });
    }

    var btnTugas = document.getElementById('sc03-ke-tugas');
    if (btnTugas) {
      btnTugas.addEventListener('click', function () {
        window.Spiritz.navigate('sc02-daftar');
      });
    }

    container.querySelectorAll('[data-sc03-calon]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var cid = btn.getAttribute('data-sc03-calon');
        if (cid !== state.calonId) {
          state.calonId = cid;
          state.pilihanIds = [];
        }
        window.Spiritz.navigate('sc03-pilih-tim', { calonId: cid });
      });
    });

    container.querySelectorAll('[data-page]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.halCalon = parseInt(btn.getAttribute('data-page'), 10);
        renderPilihCalon(container, params);
      });
    });
    var prevBtn = document.getElementById('sc03-prev');
    if (prevBtn) prevBtn.addEventListener('click', function () {
      if (state.halCalon > 1) { state.halCalon -= 1; renderPilihCalon(container, params); }
    });
    var nextBtn = document.getElementById('sc03-next');
    if (nextBtn) nextBtn.addEventListener('click', function () {
      if (state.halCalon < totalHal) { state.halCalon += 1; renderPilihCalon(container, params); }
    });
  }

  // SC03 — Layar 3 & 4: Pilih 1 sampai 4 Pemain Tim (Grid 5x3, Maksimal 5 Kolom)
  function renderPilihTim(container, params) {
    var ui = window.Spiritz.ui;
    if (params && params.calonId && params.calonId !== state.calonId) {
      state.calonId = params.calonId;
      state.pilihanIds = [];
    }

    var calon = window.Spiritz.data.calonPemain.find(function (c) { return c.id === state.calonId; }) || window.Spiritz.data.calonPemain[0];

    var gagalDimuat = Boolean(params && (params.error === '1' || params.error === 1 || params.error === true)) || Boolean(window.Spiritz.net && window.Spiritz.net.isOffline());
    if (gagalDimuat) {
      renderGagalDimuat(
        container,
        'Pilih Pemain Tim',
        'Pilih satu atau lebih pemain tim untuk dibandingkan dengan calon pemain.',
        '‹ Pilih Calon Pemain',
        'sc03-pilih-calon',
        {},
        'sc03-pilih-tim',
        { calonId: calon.id }
      );
      return;
    }

    // Jika laporan calon belum dikirim, arahkan kembali ke Layar 2 dengan banner peringatan
    if (calon.statusLaporan !== 'terkirim') {
      window.Spiritz.navigate('sc03-pilih-calon', { belumDikirim: calon.id }, { replace: true });
      return;
    }

    var batasPenuh = state.pilihanIds.length >= 4;

    var daftarTim = window.Spiritz.data.pemainTim.slice().sort(function (a, b) {
      return a.nama.localeCompare(b.nama, 'id');
    });

    var kartuHtml = daftarTim.map(function (p) {
      var terpilih = state.pilihanIds.indexOf(p.id) !== -1;
      var terkunci = !terpilih && batasPenuh;
      var cardCls = 'sc03-pick-card' + (terpilih ? ' is-selected' : '') + (terkunci ? ' is-dimmed' : '');

      return (
        '<button type="button" class="' + cardCls + '" data-toggle-sc03="' + p.id + '" data-testid="card-pemain-' + p.id + '" data-track="SC03 ' + (terpilih ? 'Batal Pilih ' : 'Pilih ') + p.nama + '"' + (terkunci ? ' disabled aria-disabled="true"' : '') + ' aria-pressed="' + (terpilih ? 'true' : 'false') + '">' +
          '<div class="sc03-banner-wrap">' +
            ui.PlayerAvatar(p, { size: 'banner' }) +
            '<span class="sc03-check-badge text-caption-semibold' + (terpilih ? ' is-checked' : '') + '" aria-hidden="true">' + (terpilih ? '✓' : '') + '</span>' +
          '</div>' +
          '<div class="sc03-pick-body">' +
            '<div class="text-body-small-semibold">' + p.nama + '</div>' +
            '<div class="text-caption text-muted">Posisi: ' + p.posisi + '</div>' +
          '</div>' +
        '</button>'
      );
    }).join('');

    var labelTombol = state.pilihanIds.length > 0
      ? 'Bandingkan ' + state.pilihanIds.length + ' Pemain'
      : 'Pilih 1 pemain tim';

    var pillCls = 'sc03-count-pill text-caption-semibold' + (batasPenuh ? ' is-full' : '');

    container.innerHTML =
      '<div class="pl03-top-block">' +
        ui.Button({
          label: '‹ Pilih Calon Pemain',
          variant: 'secondary',
          size: 'M',
          id: 'sc03-ke-calon',
          testId: 'btn-pilih-calon',
          track: 'SC03 Kembali ke Pilih Calon'
        }) +
        '<div class="page-header-copy">' +
          '<h1 class="page-title text-h3">Pilih Pemain Tim</h1>' +
          '<p class="page-subtitle text-body-small">Pilih satu atau lebih pemain tim untuk dibandingkan dengan calon pemain.</p>' +
        '</div>' +
      '</div>' +

      ui.Card({
        className: 'sc03-calon-summary',
        content:
          '<div class="player-card-head">' +
            ui.PlayerAvatar(calon, { size: 'md' }) +
            '<div class="flex-col-sm">' +
              '<div class="text-caption text-muted">Calon pemain yang dibandingkan</div>' +
              '<div class="text-body-small-semibold">' + calon.nama + '</div>' +
              '<div class="text-body-small"><strong>' + calon.timTerakhir + '</strong> <span class="text-muted">· Posisi: ' + (calon.posisi || '-') + '</span></div>' +
            '</div>' +
          '</div>'
      }) +

      (batasPenuh
        ? ui.Banner({
            variant: 'notice',
            message: '<strong>Batas 4 pemain tim tercapai.</strong> Lepas satu pemain untuk memilih pemain lain.'
          })
        : '') +

      ui.Card({
        className: 'sc03-outer-panel',
        content:
          '<div class="sc03-pick-header">' +
            '<div class="flex-col-sm">' +
              '<div class="sc03-pick-title-row">' +
                '<span class="text-body-small-semibold">Pemain Tim</span>' +
                '<span class="' + pillCls + '">' + state.pilihanIds.length + ' dari 4 dipilih</span>' +
              '</div>' +
              '<div class="text-caption text-muted">Pilih 1 sampai 4 pemain tim. Maksimal 5 pemain dibandingkan sekaligus (1 calon dan 4 pemain tim) supaya tabel tetap mudah dibaca.</div>' +
            '</div>' +
            ui.Button({
              label: labelTombol,
              variant: 'primary',
              size: 'M',
              id: 'sc03-mulai-banding',
              testId: 'btn-bandingkan-pemain',
              disabled: state.pilihanIds.length < 1,
              track: 'SC03 Bandingkan'
            }) +
          '</div>' +
          '<div class="sc03-pick-grid">' + kartuHtml + '</div>'
      });

    document.getElementById('sc03-ke-calon').addEventListener('click', function () {
      window.Spiritz.navigate('sc03-pilih-calon');
    });

    document.getElementById('sc03-mulai-banding').addEventListener('click', function () {
      if (state.pilihanIds.length < 1) return;
      window.Spiritz.navigate('sc03-hasil', { calonId: calon.id });
    });

    container.querySelectorAll('[data-toggle-sc03]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var pid = btn.getAttribute('data-toggle-sc03');
        var idx = state.pilihanIds.indexOf(pid);
        if (idx !== -1) {
          state.pilihanIds.splice(idx, 1);
          renderPilihTim(container, params);
        } else if (state.pilihanIds.length < 4) {
          state.pilihanIds.push(pid);
          renderPilihTim(container, params);
        }
      });
    });
  }

  // SC03 — Layar 5, 6, 7: Hasil Perbandingan (1 Calon + 1–4 Pemain Tim)
  function renderHasil(container, params) {
    var ui = window.Spiritz.ui;
    if (params && params.calonId) {
      state.calonId = params.calonId;
    }

    var calon = window.Spiritz.data.calonPemain.find(function (c) { return c.id === state.calonId; }) || window.Spiritz.data.calonPemain[0];

    var gagalDimuat = Boolean(params && (params.error === '1' || params.error === 1 || params.error === true)) || Boolean(window.Spiritz.net && window.Spiritz.net.isOffline());
    if (gagalDimuat) {
      renderGagalDimuat(
        container,
        'Hasil Perbandingan',
        'Profil dan statistik umum calon pemain dan pemain tim yang dipilih.',
        '‹ Pilih Pemain Tim',
        'sc03-pilih-tim',
        { calonId: calon.id },
        'sc03-hasil',
        { calonId: calon.id }
      );
      return;
    }

    if (calon.statusLaporan !== 'terkirim') {
      window.Spiritz.navigate('sc03-pilih-calon', { belumDikirim: calon.id }, { replace: true });
      return;
    }

    var semuaTim = window.Spiritz.data.pemainTim;
    var pembanding = state.pilihanIds.map(function (id) {
      return semuaTim.find(function (p) { return p.id === id; });
    }).filter(Boolean);

    if (pembanding.length === 0) {
      window.Spiritz.navigate('sc03-pilih-tim', { calonId: calon.id }, { replace: true });
      return;
    }

    // Minimal 1 pemain tim tetap ada: tombol Keluarkan tampil hanya jika pembanding > 1
    var bisaKeluarkan = pembanding.length > 1;

    var daftarKolom = [Object.assign({}, calon, { adalahCalon: true, bisaDikeluarkan: false })].concat(
      pembanding.map(function (p) {
        return Object.assign({}, p, { bisaDikeluarkan: bisaKeluarkan });
      })
    );

    container.innerHTML =
      '<div class="pl03-top-block">' +
        ui.Button({
          label: '‹ Pilih Pemain Tim',
          variant: 'secondary',
          size: 'M',
          id: 'sc03-hasil-kembali',
          testId: 'btn-kembali-pilih-tim',
          track: 'SC03 Kembali ke Pilih Pemain Tim'
        }) +
        '<div class="page-header-copy">' +
          '<h1 class="page-title text-h3">Hasil Perbandingan</h1>' +
          '<p class="page-subtitle text-body-small">Profil dan statistik umum calon pemain dan pemain tim yang dipilih.</p>' +
        '</div>' +
      '</div>' +

      '<div class="sc03-action-row">' +
        ui.Button({
          label: 'Lanjut ke Rekomendasi',
          variant: 'primary',
          size: 'M',
          id: 'sc03-ke-rekom',
          testId: 'btn-lanjut-rekomendasi',
          track: 'SC03 Lanjut ke Rekomendasi'
        }) +
        ui.Button({
          label: 'Ubah Pemain Tim',
          variant: 'secondary',
          size: 'M',
          id: 'sc03-ubah-tim',
          testId: 'btn-ubah-pemain-tim',
          track: 'SC03 Ubah Pemain Tim'
        }) +
        ui.Button({
          label: 'Kembali ke Bandingkan Calon Pemain',
          variant: 'secondary',
          size: 'M',
          id: 'sc03-ke-awal',
          testId: 'btn-kembali-bandingkan',
          track: 'SC03 Kembali ke Bandingkan Calon Pemain'
        }) +
      '</div>' +

      window.Spiritz.renderTabelPerbandingan(daftarKolom, { mode: 'sc03', tampilkanTimTerakhir: true });

    document.getElementById('sc03-hasil-kembali').addEventListener('click', function () {
      window.Spiritz.navigate('sc03-pilih-tim', { calonId: calon.id });
    });
    document.getElementById('sc03-ubah-tim').addEventListener('click', function () {
      window.Spiritz.navigate('sc03-pilih-tim', { calonId: calon.id });
    });
    document.getElementById('sc03-ke-awal').addEventListener('click', function () {
      window.Spiritz.navigate('sc03-pilih-calon');
    });
    document.getElementById('sc03-ke-rekom').addEventListener('click', function () {
      window.Spiritz.navigate('sc04-form', { calonId: calon.id });
    });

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
          variant: 'orange',
          centered: true,
          hideIcon: true,
          durationMs: 6000,
          actionLabel: 'Urungkan',
          onAction: function () {
            if (state.pilihanIds.indexOf(pid) === -1 && state.pilihanIds.length < 4) {
              var pos = Math.min(Math.max(0, idxLama), state.pilihanIds.length);
              state.pilihanIds.splice(pos, 0, pid);
              renderHasil(container, params);
            }
          }
        });
      });
    });
  }

  window.Spiritz.pages.sc03 = {
    render: function (container, route, params) {
      if (route === 'sc03-pilih-tim') renderPilihTim(container, params);
      else if (route === 'sc03-hasil') renderHasil(container, params);
      else renderPilihCalon(container, params);
    }
  };
})();
