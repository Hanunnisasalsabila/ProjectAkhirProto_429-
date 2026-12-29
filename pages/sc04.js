/* =========================================================
   HALAMAN SC04 — REKOMENDASI CALON PEMAIN (SCOUT)
   Mengacu pada board Skeleton & Hi-Fi SC04 (8 layar):
   - Layar 1: Rekomendasi — Daftar Calon Pemain (3x2 kartu, urut tanggalDitugaskan)
   - Layar 2: Kondisi Laporan Calon Belum Dikirim (banner notice + kartu putus-putus)
   - Layar 3 & 5: Beri Rekomendasi (Laporan Calon Pemain + Grade A–E & Catatan + Validasi)
   - Layar 6: Periksa Rekomendasi (+ modal konfirmasi sebelum kirim final)
   - Layar 7: Rekomendasi berhasil dikirim (ikon centang hijau + 3 aksi)
   - Layar 8: Daftar Rekomendasi setelah terkirim (chip hijau Rekomendasi terkirim + Lihat Rekomendasi)
   - Layar 9: Rekomendasi Terkirim (read-only: Terkirim ke pelatih, tanggal, nama scout, grade, catatan)
   ========================================================= */

window.Spiritz = window.Spiritz || {};
window.Spiritz.pages = window.Spiritz.pages || {};

(function () {
  var state = {
    calonId: 'c2',
    halCalon: 1,
    perHalCalon: 6,
    filterMedia: 'Semua',
    halMedia: 1,
    perHalMedia: 6,
    gradePilihan: '',
    catatanTeks: '',
    errorList: []
  };

  function renderThumbSvg(adalahVideo) {
    var courtSvg =
      '<svg width="100%" height="100%" viewBox="0 0 160 84" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
        '<rect width="160" height="84" fill="var(--warna-white-200)"/>' +
        '<rect x="64" y="10" width="32" height="22" rx="2" fill="var(--warna-white-50)" stroke="var(--warna-white-700)" stroke-width="1.5"/>' +
        '<line x1="72" y1="24" x2="88" y2="24" stroke="var(--warna-orange-600)" stroke-width="2"/>' +
        '<path d="M74 24 L76 34 L84 34 L86 24" fill="none" stroke="var(--warna-white-700)" stroke-width="1.2"/>' +
        '<line x1="0" y1="60" x2="160" y2="60" stroke="var(--warna-white-400)" stroke-width="1.5"/>' +
        '<path d="M40 84 A42 32 0 0 1 120 84" fill="none" stroke="var(--warna-white-500)" stroke-width="1.5"/>' +
        '<circle cx="114" cy="48" r="10" fill="var(--warna-orange-600)"/>' +
        '<path d="M104 48 H124 M114 38 V58" stroke="var(--warna-orange-800)" stroke-width="1.2"/>' +
      '</svg>';
    var playHtml = adalahVideo
      ? '<span class="pl05-play-badge text-caption-semibold" aria-hidden="true">▶</span>'
      : '';
    return '<div class="pl05-media-thumb">' + courtSvg + playHtml + '</div>';
  }

  function tanggalHariIniIso() {
    var d = new Date();
    var y = d.getFullYear();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
  }

  function renderGagalDimuat(container, judul, subjudul, backLabel, backRoute, backParams, retryRoute, retryParams) {
    var ui = window.Spiritz.ui;
    container.innerHTML =
      '<div class="pl03-top-block">' +
        (backLabel
          ? ui.Button({
              label: backLabel,
              variant: 'secondary',
              size: 'M',
              id: 'sc04-err-kembali',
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
          '<p class="card-subtitle text-body-small">Data rekomendasi calon pemain belum bisa ditampilkan.<br/>Periksa koneksi, lalu coba lagi.</p>' +
          ui.Button({
            label: 'Coba lagi',
            variant: 'primary',
            size: 'M',
            id: 'sc04-coba-lagi',
            testId: 'btn-coba-lagi',
            track: 'SC04 Coba Lagi'
          })
      });

    var btnBack = document.getElementById('sc04-err-kembali');
    if (btnBack) {
      btnBack.addEventListener('click', function () {
        window.Spiritz.navigate(backRoute, backParams || {});
      });
    }
    document.getElementById('sc04-coba-lagi').addEventListener('click', function () {
      window.Spiritz.navigate(retryRoute, retryParams || {}, { replace: true });
    });
  }

  // SC04 — Layar 1, 2, 8: Rekomendasi — Daftar Calon Pemain (3x2 kartu, urut tanggalDitugaskan)
  function renderPilihCalon(container, params) {
    var ui = window.Spiritz.ui;
    var gagalDimuat = Boolean(params && (params.error === '1' || params.error === 1 || params.error === true)) || Boolean(window.Spiritz.net && window.Spiritz.net.isOffline());
    if (gagalDimuat) {
      renderGagalDimuat(
        container,
        'Rekomendasi',
        'Pilih calon pemain yang akan diberi rekomendasi untuk pelatih. Hanya calon yang laporannya sudah dikirim yang bisa dipilih.',
        '',
        'sc04-pilih-calon',
        {},
        'sc04-pilih-calon',
        {}
      );
      return;
    }

    var semuaCalon = window.Spiritz.data.calonPemain;
    var belumId = params && params.belumDikirim ? String(params.belumDikirim) : '';
    var calonBelum = belumId ? semuaCalon.find(function (c) { return c.id === belumId; }) : null;
    var tampilkanBelumDikirim = Boolean(calonBelum);

    // Hanya calon yang laporannya sudah dikirim, urut tanggalDitugaskan terbaru di atas
    var daftarTerkirim = semuaCalon.filter(function (c) {
      return c.statusLaporan === 'terkirim';
    }).sort(function (a, b) {
      return (b.tanggalDitugaskan || b.tanggalDitambahkan || '').localeCompare(a.tanggalDitugaskan || a.tanggalDitambahkan || '');
    });

    var totalTerkirim = daftarTerkirim.length;
    var totalHal = Math.max(1, Math.ceil(totalTerkirim / state.perHalCalon));
    if (state.halCalon > totalHal) state.halCalon = totalHal;
    var mulai = (state.halCalon - 1) * state.perHalCalon;
    var potong = daftarTerkirim.slice(mulai, mulai + state.perHalCalon);

    if (tampilkanBelumDikirim && state.halCalon === 1) {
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
      ? '<div class="empty-state">' +
          '<div class="empty-icon-circle">' + ui.icon('inbox', 24) + '</div>' +
          '<h3 class="text-h4">Belum ada calon pemain yang laporannya dikirim</h3>' +
          '<p class="text-body-small text-muted">Selesaikan dan kirim laporan calon pemain di menu Daftar Tugas Pantauan terlebih dahulu.</p>' +
          ui.Button({
            label: 'Ke Daftar Tugas Pantauan',
            variant: 'primary',
            size: 'M',
            id: 'sc04-ke-tugas',
            testId: 'btn-ke-tugas-pantauan'
          }) +
        '</div>'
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

          var sudah = Boolean(c.rekomendasi);
          var chipHtml = sudah
            ? '<span class="sc02-chip-terkirim text-caption-semibold">Rekomendasi terkirim</span>'
            : '';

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
                chipHtml +
                '<div class="pl07-card-action">' +
                  ui.Button({
                    html: '<span>' + (sudah ? 'Lihat Rekomendasi' : 'Beri Rekomendasi') + '</span><span>→</span>',
                    variant: 'secondary',
                    size: 'M',
                    fullWidth: true,
                    className: 'btn-between',
                    testId: (sudah ? 'btn-lihat-rekomendasi-' : 'btn-beri-rekomendasi-') + c.id,
                    attrs: { 'data-sc04-pilih': c.id, 'data-sc04-mode': sudah ? 'detail' : 'form' },
                    track: 'SC04 ' + (sudah ? 'Lihat' : 'Beri') + ' Rekomendasi ' + c.nama
                  }) +
                '</div>' +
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
          '<h1 class="page-title text-h3">Rekomendasi</h1>' +
          '<p class="page-subtitle text-body-small">Pilih calon pemain yang akan diberi rekomendasi untuk pelatih. Hanya calon yang laporannya sudah dikirim yang bisa dipilih.</p>' +
        '</div>' +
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
              prevId: 'sc04-prev',
              nextId: 'sc04-next'
            }) +
          '</div>'
        : '');

    var btnTugas = document.getElementById('sc04-ke-tugas');
    if (btnTugas) {
      btnTugas.addEventListener('click', function () {
        window.Spiritz.navigate('sc02-daftar');
      });
    }

    container.querySelectorAll('[data-sc04-pilih]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var cid = btn.getAttribute('data-sc04-pilih');
        var mode = btn.getAttribute('data-sc04-mode');
        state.calonId = cid;
        state.filterMedia = 'Semua';
        state.halMedia = 1;
        if (mode === 'detail') {
          window.Spiritz.navigate('sc04-detail', { calonId: cid });
        } else {
          state.gradePilihan = '';
          state.catatanTeks = '';
          state.errorList = [];
          window.Spiritz.navigate('sc04-form', { calonId: cid });
        }
      });
    });

    container.querySelectorAll('[data-page]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.halCalon = parseInt(btn.getAttribute('data-page'), 10);
        renderPilihCalon(container, params);
      });
    });
    var prevBtn = document.getElementById('sc04-prev');
    if (prevBtn) prevBtn.addEventListener('click', function () {
      if (state.halCalon > 1) { state.halCalon -= 1; renderPilihCalon(container, params); }
    });
    var nextBtn = document.getElementById('sc04-next');
    if (nextBtn) nextBtn.addEventListener('click', function () {
      if (state.halCalon < totalHal) { state.halCalon += 1; renderPilihCalon(container, params); }
    });
  }

  // SC04 — Layar 3 & 5: Beri Rekomendasi (Laporan Calon Pemain + Grade A–E + Catatan)
  function renderForm(container, params) {
    var utils = window.Spiritz.utils;
    var ui = window.Spiritz.ui;
    if (params && params.calonId && params.calonId !== state.calonId) {
      state.calonId = params.calonId;
      state.gradePilihan = '';
      state.catatanTeks = '';
      state.errorList = [];
      state.filterMedia = 'Semua';
      state.halMedia = 1;
    }

    var calon = window.Spiritz.data.calonPemain.find(function (c) { return c.id === state.calonId; }) || window.Spiritz.data.calonPemain[0];

    var gagalDimuat = Boolean(params && (params.error === '1' || params.error === 1 || params.error === true)) || Boolean(window.Spiritz.net && window.Spiritz.net.isOffline());
    if (gagalDimuat) {
      renderGagalDimuat(
        container,
        'Beri Rekomendasi',
        calon.nama + ' · ' + calon.timTerakhir,
        '‹ Pilih Calon Pemain',
        'sc04-pilih-calon',
        {},
        'sc04-form',
        { calonId: calon.id }
      );
      return;
    }

    if (calon.statusLaporan !== 'terkirim') {
      window.Spiritz.navigate('sc04-pilih-calon', { belumDikirim: calon.id }, { replace: true });
      return;
    }

    // Jika calon sudah memiliki rekomendasi terkirim, tampilkan layar Read-Only (Layar 9)
    if (calon.rekomendasi) {
      window.Spiritz.navigate('sc04-detail', { calonId: calon.id }, { replace: true });
      return;
    }

    var stat = utils.hitungStatUmum(calon.riwayatLaga);
    var daftarLaga = (calon.riwayatLaga || []).slice().sort(function (a, b) {
      return String(b.tanggal || '').localeCompare(String(a.tanggal || ''));
    });

    var barisLaga = daftarLaga.length === 0
      ? '<tr><td colspan="8" class="empty-cell text-body-small">Belum ada pertandingan yang dipantau.</td></tr>'
      : daftarLaga.map(function (g, idx) {
          return (
            '<tr>' +
              '<td>' +
                '<div class="text-body-small-semibold">Pertandingan ke-' + (g.nomorLaga || (idx + 1)) + '</div>' +
                '<div class="text-caption text-muted">' + utils.formatTanggal(g.tanggal, true) + ' · melawan ' + g.lawan + '</div>' +
              '</td>' +
              '<td>' +
                '<div class="text-body-small">' + g.tempat + '</div>' +
                '<div class="text-caption text-muted">' + g.jenis + '</div>' +
              '</td>' +
              '<td class="num"><strong>' + utils.hitungPoin(g) + '</strong></td>' +
              '<td class="num">' + g.ast + '</td>' +
              '<td class="num">' + g.reb + '</td>' +
              '<td class="num">' + utils.formatPersen(g.fg, g.fga, 1) + '</td>' +
              '<td class="num">' + utils.formatPersen(g.p3, g.p3a, 1) + '</td>' +
              '<td class="num">' + utils.formatPersen(g.ft, g.fta, 1) + '</td>' +
            '</tr>'
          );
        }).join('');

    // Foto atau Video (6 thumbnail per halaman, sama seperti PL05)
    var semuaMedia = calon.media || [];
    var jmlFoto = semuaMedia.filter(function (m) { return m.jenis === 'Foto'; }).length;
    var jmlVideo = semuaMedia.filter(function (m) { return m.jenis === 'Video'; }).length;
    var mediaSaring = semuaMedia.filter(function (m) {
      return state.filterMedia === 'Semua' || m.jenis === state.filterMedia;
    });
    var totalHalMedia = Math.max(1, Math.ceil(mediaSaring.length / state.perHalMedia));
    if (state.halMedia > totalHalMedia) state.halMedia = totalHalMedia;
    var mStart = (state.halMedia - 1) * state.perHalMedia;
    var mPotong = mediaSaring.slice(mStart, mStart + state.perHalMedia);

    var mediaHtml = mPotong.length === 0
      ? '<div class="text-body-small text-muted">Belum ada file foto atau video pada kategori ini.</div>'
      : '<div class="pl05-media-grid">' + mPotong.map(function (m) {
          var thumbHtml = (m.jenis === 'Foto' && m.dataUrl)
            ? '<div class="pl05-media-thumb"><img class="sc01-media-thumb-img" src="' + m.dataUrl + '" alt="' + m.nama + '" /></div>'
            : ((m.jenis === 'Video' && m.thumbUrl)
                ? '<div class="pl05-media-thumb"><img class="sc01-media-thumb-img" src="' + m.thumbUrl + '" alt="' + m.nama + '" /><span class="pl05-play-badge text-caption-semibold" aria-hidden="true">▶</span></div>'
                : renderThumbSvg(m.jenis === 'Video'));
          return (
            '<button type="button" class="pl05-media-item" data-sc04-preview="' + m.id + '" data-testid="btn-media-' + m.id + '">' +
              thumbHtml +
              '<span class="pl05-media-name text-caption-semibold">' + m.nama + '</span>' +
            '</button>'
          );
        }).join('') + '</div>';

    var errGrade = state.errorList.indexOf('grade') !== -1;
    var errCatatan = state.errorList.indexOf('catatan') !== -1;

    var daftarGradeHtml = window.Spiritz.data.gradeRekomendasi.map(function (gr) {
      var terpilih = state.gradePilihan === gr.kode;
      return (
        '<button type="button" class="sc04-grade-option' + (terpilih ? ' is-selected' : '') + (errGrade ? ' is-error' : '') + '" data-pilih-grade="' + gr.kode + '" data-testid="opt-grade-' + gr.kode + '" data-track="SC04 Pilih Grade ' + gr.kode + '" role="radio" aria-checked="' + (terpilih ? 'true' : 'false') + '">' +
          '<span class="sc04-radio-dot' + (terpilih ? ' is-checked' : '') + '" aria-hidden="true"></span>' +
          '<div class="sc04-grade-copy">' +
            '<div class="text-body-small-semibold">Grade ' + gr.kode + ' · ' + gr.judul + '</div>' +
            '<div class="text-caption text-muted">' + gr.deskripsi + '</div>' +
          '</div>' +
        '</button>'
      );
    }).join('');

    container.innerHTML =
      '<div class="pl03-top-block">' +
        ui.Button({
          label: '‹ Pilih Calon Pemain',
          variant: 'secondary',
          size: 'M',
          id: 'sc04-kembali-calon',
          testId: 'btn-pilih-calon',
          track: 'SC04 Kembali ke Pilih Calon'
        }) +
        '<div class="page-header-copy">' +
          '<h1 class="page-title text-h3">Beri Rekomendasi</h1>' +
          '<p class="page-subtitle text-body-small">' + calon.nama + ' · ' + calon.timTerakhir + '</p>' +
        '</div>' +
      '</div>' +

      '<div class="flex-col-sm">' +
        '<div class="text-body-small-semibold">Laporan Calon Pemain</div>' +
        '<div class="text-caption text-muted">Baca laporan sebelum memberi grade. Isinya sama dengan yang dikirim scout ke pelatih.</div>' +
      '</div>' +

      // Kartu 1: Profil Calon Pemain | Data Fisik | Kemampuan Atletik
      ui.Card({
        content:
          '<div class="sc04-profile-cols">' +
            '<div class="sc04-profile-col">' +
              '<div class="text-body-small-semibold">Profil Calon Pemain</div>' +
              '<div class="player-card-head">' +
                ui.PlayerAvatar(calon, { size: 'md' }) +
                '<div class="flex-col-sm">' +
                  '<div class="text-body-small-semibold">' + calon.nama + '</div>' +
                  '<div class="text-caption text-muted">' + (calon.timTerakhir || '-') + '</div>' +
                '</div>' +
              '</div>' +
              '<div class="sc04-kv-list">' +
                '<div class="kv-row text-body-small"><span class="text-muted">Posisi</span><strong>' + (calon.posisi || '-') + '</strong></div>' +
                '<div class="kv-row text-body-small"><span class="text-muted">Jenis Kelamin</span><strong>' + (calon.jenisKelamin || '-') + '</strong></div>' +
              '</div>' +
            '</div>' +
            '<div class="sc04-profile-col">' +
              '<div class="text-body-small-semibold">Data Fisik</div>' +
              '<div class="sc04-kv-list">' +
                '<div class="kv-row text-body-small"><span class="text-muted">Tinggi Badan</span><strong class="tabular-nums">' + (calon.tinggi ? calon.tinggi + ' cm' : '-') + '</strong></div>' +
                '<div class="kv-row text-body-small"><span class="text-muted">Berat Badan</span><strong class="tabular-nums">' + (calon.berat ? calon.berat + ' kg' : '-') + '</strong></div>' +
                '<div class="kv-row text-body-small"><span class="text-muted">Wingspan</span><strong class="tabular-nums">' + (calon.wingspan ? calon.wingspan + ' cm' : '-') + '</strong></div>' +
              '</div>' +
            '</div>' +
            '<div class="sc04-profile-col">' +
              '<div class="text-body-small-semibold">Kemampuan Atletik</div>' +
              '<div class="sc04-kv-list">' +
                '<div class="kv-row text-body-small"><span class="text-muted">Kecepatan Lari</span><strong class="tabular-nums">' + (calon.kecepatanLari ? utils.formatAngka(calon.kecepatanLari, 1) + ' detik' : '-') + '</strong></div>' +
                '<div class="kv-row text-body-small"><span class="text-muted">Tinggi Loncatan Maksimal</span><strong class="tabular-nums">' + (calon.loncatanMaks ? calon.loncatanMaks + ' cm' : '-') + '</strong></div>' +
              '</div>' +
            '</div>' +
          '</div>'
      }) +

      // Kartu 2: Statistik Umum
      ui.Card({
        content:
          '<div class="flex-col-sm">' +
            '<div class="text-body-small-semibold">Statistik Umum</div>' +
            '<div class="text-caption text-muted">Dihitung sistem dari statistik per pertandingan.</div>' +
          '</div>' +
          '<div class="flex-col-sm">' +
            '<div class="text-caption-semibold">Statistik Utama</div>' +
            '<div class="sc04-stat-2col">' +
              '<div class="sc04-kv-list">' +
                '<div class="kv-row text-body-small"><span class="text-muted">PPG - Poin per pertandingan</span><strong class="tabular-nums">' + utils.formatAngka(stat.ppg, 1) + '</strong></div>' +
                '<div class="kv-row text-body-small"><span class="text-muted">RPG - Rebound per pertandingan</span><strong class="tabular-nums">' + utils.formatAngka(stat.rpg, 1) + '</strong></div>' +
                '<div class="kv-row text-body-small"><span class="text-muted">APG - Assist per pertandingan</span><strong class="tabular-nums">' + utils.formatAngka(stat.apg, 1) + '</strong></div>' +
              '</div>' +
              '<div class="sc04-kv-list">' +
                '<div class="kv-row text-body-small"><span class="text-muted">BPG - Block per pertandingan</span><strong class="tabular-nums">' + utils.formatAngka(stat.bpg, 1) + '</strong></div>' +
                '<div class="kv-row text-body-small"><span class="text-muted">SPG - Steal per pertandingan</span><strong class="tabular-nums">' + utils.formatAngka(stat.spg, 1) + '</strong></div>' +
                '<div class="kv-row text-body-small"><span class="text-muted">TPG - Turnover per pertandingan</span><strong class="tabular-nums">' + utils.formatAngka(stat.tpg, 1) + '</strong></div>' +
              '</div>' +
            '</div>' +
          '</div>' +
          '<div class="sc04-shoot-3col">' +
            '<div class="sc04-kv-list">' +
              '<div class="text-caption-semibold">Tembakan Lapangan (FG)</div>' +
              '<div class="kv-row text-body-small"><span class="text-muted">FG%</span><strong class="tabular-nums">' + utils.formatPersen(stat.fg, stat.fga, 1) + '</strong></div>' +
              '<div class="kv-row text-body-small"><span class="text-muted">FG / FGA</span><strong class="tabular-nums">' + stat.fg + ' / ' + stat.fga + '</strong></div>' +
            '</div>' +
            '<div class="sc04-kv-list">' +
              '<div class="text-caption-semibold">Tembakan 3 Poin (3P)</div>' +
              '<div class="kv-row text-body-small"><span class="text-muted">3P%</span><strong class="tabular-nums">' + utils.formatPersen(stat.p3, stat.p3a, 1) + '</strong></div>' +
              '<div class="kv-row text-body-small"><span class="text-muted">3P / 3PA</span><strong class="tabular-nums">' + stat.p3 + ' / ' + stat.p3a + '</strong></div>' +
            '</div>' +
            '<div class="sc04-kv-list">' +
              '<div class="text-caption-semibold">Lemparan Bebas (FT)</div>' +
              '<div class="kv-row text-body-small"><span class="text-muted">FT%</span><strong class="tabular-nums">' + utils.formatPersen(stat.ft, stat.fta, 1) + '</strong></div>' +
              '<div class="kv-row text-body-small"><span class="text-muted">FT / FTA</span><strong class="tabular-nums">' + stat.ft + ' / ' + stat.fta + '</strong></div>' +
            '</div>' +
          '</div>'
      }) +

      // Kartu 3: Statistik per Pertandingan
      ui.Card({
        content:
          '<div class="text-body-small-semibold">Statistik per Pertandingan</div>' +
          '<div class="pl04-table-scroll">' +
            '<table class="sc04-match-table">' +
              '<thead>' +
                '<tr class="text-caption">' +
                  '<th>Pertandingan</th>' +
                  '<th>Tempat dan Kategori</th>' +
                  '<th class="num">Point</th>' +
                  '<th class="num">Assist</th>' +
                  '<th class="num">Rebound</th>' +
                  '<th class="num">FG%</th>' +
                  '<th class="num">3P%</th>' +
                  '<th class="num">FT%</th>' +
                '</tr>' +
              '</thead>' +
              '<tbody>' + barisLaga + '</tbody>' +
            '</table>' +
          '</div>' +
          '<div class="text-caption text-muted">Menampilkan ' + daftarLaga.length + ' dari ' + daftarLaga.length + ' pertandingan, terbaru di atas. Persentase dihitung sistem.</div>'
      }) +

      // Kartu 4: Foto atau Video
      ui.Card({
        content:
          '<div class="text-body-small-semibold">Foto atau Video</div>' +
          '<div class="pl05-media-pills">' +
            '<button type="button" class="pl05-media-pill text-caption-semibold' + (state.filterMedia === 'Semua' ? ' is-active' : '') + '" data-sc04-media="Semua" data-testid="pill-media-semua">Semua (' + semuaMedia.length + ')</button>' +
            '<button type="button" class="pl05-media-pill text-caption-semibold' + (state.filterMedia === 'Foto' ? ' is-active' : '') + '" data-sc04-media="Foto" data-testid="pill-media-foto">Foto (' + jmlFoto + ')</button>' +
            '<button type="button" class="pl05-media-pill text-caption-semibold' + (state.filterMedia === 'Video' ? ' is-active' : '') + '" data-sc04-media="Video" data-testid="pill-media-video">Video (' + jmlVideo + ')</button>' +
          '</div>' +
          mediaHtml +
          (mediaSaring.length > 0
            ? ui.Pagination({
                page: state.halMedia,
                totalPages: totalHalMedia,
                infoText: 'Menampilkan ' + (mStart + 1) + '–' + (mStart + mPotong.length) + ' dari ' + mediaSaring.length + ' file. Pilih Foto atau Video untuk menyaring jenisnya.',
                prevId: 'sc04-media-prev',
                nextId: 'sc04-media-next',
                pageAttr: 'data-media-page'
              })
            : '')
      }) +

      // Kartu 5: Form Rekomendasi (Grade A–E & Catatan)
      ui.Card({
        id: 'sc04-form-card',
        content:
          '<div class="text-body-small-semibold">Rekomendasi</div>' +
          (state.errorList.length > 0
            ? ui.Banner({
                variant: 'error',
                message: 'Ada ' + state.errorList.length + ' isian wajib yang belum lengkap.'
              })
            : '') +
          '<div class="form-group">' +
            '<div class="flex-col-sm">' +
              '<label class="form-label text-caption-semibold">Grade <span class="req-star">*</span></label>' +
              '<div class="text-caption text-muted">Dibandingkan dengan pemain tim di posisi yang sama (lihat menu Bandingkan Calon Pemain).</div>' +
            '</div>' +
            '<div class="sc04-grade-list" role="radiogroup" aria-label="Grade Rekomendasi">' + daftarGradeHtml + '</div>' +
            (errGrade ? '<span class="error-text text-caption">Pilih salah satu grade (A sampai E) terlebih dahulu.</span>' : '') +
          '</div>' +
          ui.Input({
            id: 'sc04-catatan',
            label: 'Catatan',
            required: true,
            as: 'textarea',
            placeholder: 'Tulis alasan grade yang dipilih',
            value: state.catatanTeks,
            error: errCatatan ? 'Catatan alasan grade wajib diisi.' : '',
            testId: 'textarea-catatan-rekomendasi'
          })
      }) +

      '<div class="sc04-bottom-actions">' +
        ui.Button({
          label: 'Periksa Rekomendasi',
          variant: 'primary',
          size: 'M',
          id: 'sc04-ke-periksa',
          testId: 'btn-periksa-rekomendasi',
          track: 'SC04 Periksa Rekomendasi'
        }) +
      '</div>';

    document.getElementById('sc04-kembali-calon').addEventListener('click', function () {
      window.Spiritz.navigate('sc04-pilih-calon');
    });

    container.querySelectorAll('[data-sc04-media]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.filterMedia = btn.getAttribute('data-sc04-media');
        state.halMedia = 1;
        renderForm(container, params);
      });
    });

    container.querySelectorAll('[data-media-page]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.halMedia = parseInt(btn.getAttribute('data-media-page'), 10);
        renderForm(container, params);
      });
    });
    var mPrev = document.getElementById('sc04-media-prev');
    if (mPrev) mPrev.addEventListener('click', function () {
      if (state.halMedia > 1) { state.halMedia -= 1; renderForm(container, params); }
    });
    var mNext = document.getElementById('sc04-media-next');
    if (mNext) mNext.addEventListener('click', function () {
      if (state.halMedia < totalHalMedia) { state.halMedia += 1; renderForm(container, params); }
    });

    container.querySelectorAll('[data-sc04-preview]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var mid = btn.getAttribute('data-sc04-preview');
        var item = semuaMedia.find(function (m) { return m.id === mid; });
        if (!item) return;
        window.Spiritz.mediaUrls = window.Spiritz.mediaUrls || {};
        var videoSrc = window.Spiritz.mediaUrls[item.id] || item.videoUrl || '';
        var isiHtml = (item.jenis === 'Foto' && item.dataUrl)
          ? '<div class="media-preview-stage"><img class="media-preview-img" src="' + item.dataUrl + '" alt="' + item.nama + '" /></div>'
          : ((item.jenis === 'Video' && videoSrc)
              ? '<div class="media-preview-stage"><video class="media-preview-video" src="' + videoSrc + '"' + (item.thumbUrl ? ' poster="' + item.thumbUrl + '"' : '') + ' controls playsinline></video></div>'
              : ((item.jenis === 'Video' && item.thumbUrl)
                  ? '<div class="media-preview-stage"><img class="media-preview-img" src="' + item.thumbUrl + '" alt="' + item.nama + '" /></div>'
                  : '<div class="pl05-modal-preview">' + renderThumbSvg(item.jenis === 'Video') + '</div>'));
        ui.Modal.open({
          wide: true,
          title: item.nama,
          subtitle: item.jenis + ' · ' + (item.ukuran || 'File laporan scout'),
          bodyHtml: isiHtml,
          actionsHtml: ui.Button({ label: 'Tutup', variant: 'primary', size: 'M', id: 'sc04-tutup-media', testId: 'btn-tutup-media' }),
          onMount: function (overlay) {
            var btnTutup = overlay.querySelector('#sc04-tutup-media');
            if (btnTutup) btnTutup.addEventListener('click', function () { ui.Modal.close(); });
          }
        });
      });
    });

    container.querySelectorAll('[data-pilih-grade]').forEach(function (el) {
      el.addEventListener('click', function () {
        state.gradePilihan = el.getAttribute('data-pilih-grade');
        state.errorList = state.errorList.filter(function (e) { return e !== 'grade'; });
        renderForm(container, params);
      });
    });

    var inpCat = document.getElementById('sc04-catatan');
    if (inpCat) {
      inpCat.addEventListener('input', function (e) {
        state.catatanTeks = e.target.value;
        if (state.catatanTeks.trim() && state.errorList.indexOf('catatan') !== -1) {
          state.errorList = state.errorList.filter(function (err) { return err !== 'catatan'; });
          renderForm(container, params);
          var f = document.getElementById('sc04-catatan');
          if (f) { f.focus(); f.setSelectionRange(f.value.length, f.value.length); }
        }
      });
    }

    document.getElementById('sc04-ke-periksa').addEventListener('click', function () {
      var errs = [];
      if (!state.gradePilihan) errs.push('grade');
      if (!state.catatanTeks.trim()) errs.push('catatan');
      state.errorList = errs;
      if (errs.length > 0) {
        renderForm(container, params);
        var card = document.getElementById('sc04-form-card');
        if (card && card.scrollIntoView) card.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
      window.Spiritz.navigate('sc04-periksa', { calonId: calon.id });
    });
  }

  // SC04 — Layar 6: Periksa Rekomendasi
  function renderPeriksa(container, params) {
    var ui = window.Spiritz.ui;
    if (params && params.calonId) {
      state.calonId = params.calonId;
    }

    var calon = window.Spiritz.data.calonPemain.find(function (c) { return c.id === state.calonId; }) || window.Spiritz.data.calonPemain[0];

    if (calon.statusLaporan !== 'terkirim') {
      window.Spiritz.navigate('sc04-pilih-calon', { belumDikirim: calon.id }, { replace: true });
      return;
    }
    if (calon.rekomendasi) {
      window.Spiritz.navigate('sc04-detail', { calonId: calon.id }, { replace: true });
      return;
    }
    if (!state.gradePilihan || !state.catatanTeks.trim()) {
      window.Spiritz.navigate('sc04-form', { calonId: calon.id }, { replace: true });
      return;
    }

    var infoGrade = window.Spiritz.data.gradeRekomendasi.find(function (g) { return g.kode === state.gradePilihan; }) || window.Spiritz.data.gradeRekomendasi[1];
    var simpanGagal = Boolean(params && (params.simpanGagal === '1' || params.simpanGagal === 1 || params.simpanGagal === true));

    container.innerHTML =
      '<div class="page-header">' +
        '<div class="page-header-copy">' +
          '<h1 class="page-title text-h3">Beri Rekomendasi</h1>' +
          '<p class="page-subtitle text-body-small">' + calon.nama + ' · ' + calon.timTerakhir + '</p>' +
        '</div>' +
      '</div>' +

      (simpanGagal
        ? ui.Banner({
            variant: 'error',
            message: 'Rekomendasi gagal dikirim karena gangguan koneksi. Isian Anda masih tersimpan, silakan coba kirim lagi.'
          })
        : '') +

      ui.Card({
        content:
          '<div class="flex-col-sm">' +
            '<div class="text-body-semibold">Periksa Rekomendasi</div>' +
            '<div class="text-body-small text-muted">Periksa grade dan catatan sebelum dikirim. Jika ada yang salah, pilih <strong>Perbaiki Grade dan Catatan</strong>.</div>' +
          '</div>' +

          '<div class="player-card-head">' +
            ui.PlayerAvatar(calon, { size: 'lg' }) +
            '<div class="flex-col-sm">' +
              '<div class="text-h4">' + calon.nama + '</div>' +
              '<div class="text-body-small"><strong>' + calon.timTerakhir + '</strong> <span class="text-muted">· Posisi: ' + (calon.posisi || '-') + '</span></div>' +
            '</div>' +
          '</div>' +

          '<div class="sc04-review-box">' +
            '<div class="text-caption text-muted">Grade</div>' +
            '<div class="text-h3">' + infoGrade.kode + '</div>' +
            '<div class="text-body-small-semibold">' + infoGrade.judul + '</div>' +
          '</div>' +

          '<div class="sc04-review-box">' +
            '<div class="text-caption text-muted">Catatan</div>' +
            '<div class="text-body-small">' + state.catatanTeks.trim() + '</div>' +
          '</div>'
      }) +

      '<div class="sc04-bottom-actions">' +
        ui.Button({
          label: 'Kirim Rekomendasi',
          variant: 'primary',
          size: 'M',
          id: 'sc04-kirim',
          testId: 'btn-kirim-rekomendasi',
          track: 'SC04 Kirim Rekomendasi'
        }) +
        ui.Button({
          label: 'Perbaiki Grade dan Catatan',
          variant: 'secondary',
          size: 'M',
          id: 'sc04-perbaiki',
          testId: 'btn-perbaiki-rekomendasi',
          track: 'SC04 Perbaiki Grade dan Catatan'
        }) +
      '</div>';

    document.getElementById('sc04-perbaiki').addEventListener('click', function () {
      window.Spiritz.navigate('sc04-form', { calonId: calon.id });
    });

    document.getElementById('sc04-kirim').addEventListener('click', function () {
      ui.Modal.open({
        title: 'Kirim rekomendasi ke pelatih?',
        subtitle: 'Setelah dikirim, rekomendasi Grade ' + infoGrade.kode + ' untuk ' + calon.nama + ' akan langsung dapat dibaca pelatih dan tidak dapat diubah lagi.',
        actionsHtml:
          ui.Button({ label: 'Batal', variant: 'secondary', size: 'M', id: 'sc04-modal-batal', testId: 'btn-batal-kirim' }) +
          ui.Button({ label: 'Ya, Kirim Rekomendasi', variant: 'primary', size: 'M', id: 'sc04-modal-konfirmasi', testId: 'btn-konfirmasi-kirim' }),
        onMount: function (overlay) {
          overlay.querySelector('#sc04-modal-batal').addEventListener('click', function () {
            ui.Modal.close();
          });
          overlay.querySelector('#sc04-modal-konfirmasi').addEventListener('click', function () {
            ui.Modal.close();
            var lanjutKirim = function () {
              calon.rekomendasi = {
                grade: infoGrade.kode,
                label: infoGrade.judul,
                tanggalDikirim: tanggalHariIniIso(),
                catatan: state.catatanTeks.trim()
              };
              if (window.Spiritz.storage) {
                window.Spiritz.storage.save();
              }
              ui.Toast.show('Rekomendasi berhasil dikirim.');
              window.Spiritz.navigate('sc04-terkirim', { calonId: calon.id });
            };
            var gagalKirim = function () {
              window.Spiritz.navigate('sc04-periksa', { calonId: calon.id, simpanGagal: '1' }, { replace: true });
            };
            if (window.Spiritz.net && typeof window.Spiritz.net.cekKoneksi === 'function') {
              window.Spiritz.net.cekKoneksi(lanjutKirim, gagalKirim);
            } else if (typeof navigator !== 'undefined' && navigator.onLine === false) {
              gagalKirim();
            } else {
              lanjutKirim();
            }
          });
        }
      });
    });
  }

  // SC04 — Layar 7: Rekomendasi berhasil dikirim
  function renderTerkirim(container, params) {
    var ui = window.Spiritz.ui;
    if (params && params.calonId) {
      state.calonId = params.calonId;
    }
    var calon = window.Spiritz.data.calonPemain.find(function (c) { return c.id === state.calonId; }) || window.Spiritz.data.calonPemain[0];

    container.innerHTML =
      '<div class="page-header">' +
        '<div class="page-header-copy">' +
          '<h1 class="page-title text-h3">Beri Rekomendasi</h1>' +
          '<p class="page-subtitle text-body-small">' + calon.nama + ' · ' + calon.timTerakhir + '</p>' +
        '</div>' +
      '</div>' +

      ui.Card({
        className: 'sc04-success-card',
        content:
          '<div class="sc04-success-circle">' + ui.icon('check', 20) + '</div>' +
          '<div class="text-body-semibold">Rekomendasi berhasil dikirim</div>' +
          '<p class="text-body-small text-muted sc04-success-sub">Rekomendasi untuk ' + calon.nama + ' sudah disimpan<br/>dan siap dibaca pelatih.</p>'
      }) +

      '<div class="sc04-bottom-actions">' +
        ui.Button({
          label: 'Kembali ke Daftar Tugas Pantauan',
          variant: 'secondary',
          size: 'M',
          id: 'sc04-ke-tugas',
          testId: 'btn-kembali-tugas',
          track: 'SC04 Kembali ke Daftar Tugas Pantauan'
        }) +
        ui.Button({
          label: 'Beri Rekomendasi untuk Calon Lain',
          variant: 'secondary',
          size: 'M',
          id: 'sc04-ke-daftar',
          testId: 'btn-calon-lain',
          track: 'SC04 Beri Rekomendasi Calon Lain'
        }) +
        ui.Button({
          label: 'Lihat Rekomendasi yang Dikirim',
          variant: 'primary',
          size: 'M',
          id: 'sc04-lihat-kirim',
          testId: 'btn-lihat-rekomendasi-dikirim',
          track: 'SC04 Lihat Rekomendasi yang Dikirim'
        }) +
      '</div>';

    document.getElementById('sc04-ke-tugas').addEventListener('click', function () {
      window.Spiritz.navigate('sc02-daftar');
    });
    document.getElementById('sc04-ke-daftar').addEventListener('click', function () {
      window.Spiritz.navigate('sc04-pilih-calon');
    });
    document.getElementById('sc04-lihat-kirim').addEventListener('click', function () {
      window.Spiritz.navigate('sc04-detail', { calonId: calon.id });
    });
  }

  // SC04 — Layar 9: Rekomendasi Terkirim (Read-Only)
  function renderDetail(container, params) {
    var utils = window.Spiritz.utils;
    var ui = window.Spiritz.ui;
    if (params && params.calonId) {
      state.calonId = params.calonId;
    }

    var calon = window.Spiritz.data.calonPemain.find(function (c) { return c.id === state.calonId; }) || window.Spiritz.data.calonPemain[0];

    var gagalDimuat = Boolean(params && (params.error === '1' || params.error === 1 || params.error === true)) || Boolean(window.Spiritz.net && window.Spiritz.net.isOffline());
    if (gagalDimuat) {
      renderGagalDimuat(
        container,
        'Rekomendasi Terkirim',
        'Rekomendasi yang sudah dikirim ke pelatih. Hanya untuk dibaca.',
        '‹ Daftar Rekomendasi',
        'sc04-pilih-calon',
        {},
        'sc04-detail',
        { calonId: calon.id }
      );
      return;
    }

    if (!calon.rekomendasi) {
      window.Spiritz.navigate('sc04-form', { calonId: calon.id }, { replace: true });
      return;
    }

    var rekom = calon.rekomendasi;
    var tglKirim = rekom.tanggalDikirim ? utils.formatTanggal(rekom.tanggalDikirim, false) : '9 Desember 2026';

    container.innerHTML =
      '<div class="pl03-top-block">' +
        ui.Button({
          label: '‹ Daftar Rekomendasi',
          variant: 'secondary',
          size: 'M',
          id: 'sc04-detail-kembali',
          testId: 'btn-daftar-rekomendasi',
          track: 'SC04 Kembali ke Daftar Rekomendasi'
        }) +
        '<div class="page-header-copy">' +
          '<h1 class="page-title text-h3">Rekomendasi Terkirim</h1>' +
          '<p class="page-subtitle text-body-small">Rekomendasi yang sudah dikirim ke pelatih. Hanya untuk dibaca.</p>' +
        '</div>' +
      '</div>' +

      ui.Card({
        content:
          '<div class="flex-between">' +
            '<div class="player-card-head">' +
              ui.PlayerAvatar(calon, { size: 'lg' }) +
              '<div class="flex-col-sm">' +
                '<div class="text-h4">' + calon.nama + '</div>' +
                '<div class="text-body-small"><strong>' + calon.timTerakhir + '</strong> <span class="text-muted">· Posisi: ' + (calon.posisi || '-') + '</span></div>' +
              '</div>' +
            '</div>' +
            '<span class="sc02-chip-terkirim text-caption-semibold">Terkirim ke pelatih</span>' +
          '</div>' +

          '<div class="profile-divider"></div>' +

          '<div class="sc04-kv-list">' +
            '<div class="kv-row text-body-small"><span class="text-muted">Tanggal dikirim</span><strong>' + tglKirim + '</strong></div>' +
            '<div class="kv-row text-body-small"><span class="text-muted">Nama Scout</span><strong>' + (calon.namaScout || '-') + '</strong></div>' +
          '</div>' +

          '<div class="sc04-review-box">' +
            '<div class="text-caption text-muted">Grade</div>' +
            '<div class="text-h3">' + rekom.grade + '</div>' +
            '<div class="text-body-small-semibold">' + rekom.label + '</div>' +
          '</div>' +

          '<div class="sc04-review-box">' +
            '<div class="text-caption text-muted">Catatan</div>' +
            '<div class="text-body-small">' + rekom.catatan + '</div>' +
          '</div>'
      }) +

      '<div class="sc04-bottom-actions">' +
        ui.Button({
          label: 'Kembali ke Daftar Rekomendasi',
          variant: 'primary',
          size: 'M',
          id: 'sc04-detail-ke-daftar',
          testId: 'btn-kembali-daftar-rekomendasi',
          track: 'SC04 Kembali ke Daftar Rekomendasi'
        }) +
      '</div>';

    document.getElementById('sc04-detail-kembali').addEventListener('click', function () {
      window.Spiritz.navigate('sc04-pilih-calon');
    });
    document.getElementById('sc04-detail-ke-daftar').addEventListener('click', function () {
      window.Spiritz.navigate('sc04-pilih-calon');
    });
  }

  window.Spiritz.pages.sc04 = {
    render: function (container, route, params) {
      if (route === 'sc04-form') renderForm(container, params);
      else if (route === 'sc04-periksa') renderPeriksa(container, params);
      else if (route === 'sc04-terkirim') renderTerkirim(container, params);
      else if (route === 'sc04-detail') renderDetail(container, params);
      else renderPilihCalon(container, params);
    }
  };
})();
