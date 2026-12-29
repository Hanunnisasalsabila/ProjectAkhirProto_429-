/* =========================================================
   HALAMAN PL05 — DAFTAR & DETAIL LAPORAN SCOUT
   Mengacu pada board Skeleton & Hi-Fi PL05 (8 layar):
   Daftar 3 kolom (6/hal), Kosong, Gagal Dimuat Daftar,
   Detail Laporan (Catatan Singkat / Panjang Terbuka / Panjang Terlipat /
   Belum Ada Rekomendasi), dan Gagal Dimuat Detail.
   ========================================================= */

window.Spiritz = window.Spiritz || {};
window.Spiritz.pages = window.Spiritz.pages || {};

(function () {
  var stateDaftar = {
    cari: '',
    urut: 'terbaru',
    halaman: 1,
    perHalaman: 6
  };

  var stateDetail = {
    calonId: '',
    catatanTerbuka: false,
    filterMedia: 'Semua',
    halMedia: 1,
    perHalMedia: 6
  };

  // Ilustrasi thumbnail lapangan basket ringan memakai token CSS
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

  // PL05 — Layar 1, 2, 3: Daftar Laporan Scout (3 kolom, 6 per halaman)
  function renderDaftar(container, params) {
    var ui = window.Spiritz.ui;
    var gagalDimuat = Boolean(params && (params.error === '1' || params.error === 1 || params.error === true)) || Boolean(window.Spiritz.net && window.Spiritz.net.isOffline());
    var simulasiKosong = Boolean(params && (params.empty === '1' || params.empty === 1 || params.empty === true));

    // Layar 3: Daftar Laporan Gagal Dimuat (#pelatih/pl05-daftar?error=1)
    if (gagalDimuat) {
      container.innerHTML =
        '<button type="button" class="page-back text-body-small" id="pl05-err-kembali" data-testid="btn-kembali-daftar">‹ Daftar Laporan</button>' +
        ui.Card({
          className: 'error-state-card',
          content:
            '<div class="error-icon-circle">' + ui.icon('warning', 20) + '</div>' +
            '<h1 class="card-title text-h3">Data gagal dimuat</h1>' +
            '<p class="card-subtitle text-body-small">Daftar calon pemain yang memiliki laporan scout belum<br/>bisa ditampilkan. Periksa koneksi, lalu coba lagi.</p>' +
            ui.Button({
              label: 'Coba lagi',
              variant: 'primary',
              size: 'M',
              id: 'pl05-coba-lagi',
              testId: 'btn-coba-lagi',
              track: 'PL05 Coba Lagi Daftar'
            })
        });

      document.getElementById('pl05-err-kembali').addEventListener('click', function () {
        window.Spiritz.navigate('pl05-daftar', {}, { replace: true });
      });
      document.getElementById('pl05-coba-lagi').addEventListener('click', function () {
        window.Spiritz.navigate('pl05-daftar', {}, { replace: true });
      });
      return;
    }

    var semuaTerkirim = simulasiKosong
      ? []
      : window.Spiritz.data.calonPemain.filter(function (c) { return c.statusLaporan === 'terkirim'; });

    // Layar 2: Daftar Laporan Kosong (#pelatih/pl05-daftar?empty=1 atau belum ada laporan)
    if (semuaTerkirim.length === 0) {
      container.innerHTML =
        '<div class="page-header">' +
          '<div class="page-header-copy">' +
            '<h1 class="page-title text-h3">Laporan Scout</h1>' +
          '</div>' +
        '</div>' +
        '<div class="empty-state pl03-empty-box">' +
          '<div class="empty-icon-circle">' + ui.icon('logo', 20) + '</div>' +
          '<h2 class="text-h4">Belum ada laporan scout</h2>' +
          '<p class="text-body-small text-muted">Laporan akan muncul di sini setelah scout mengirim<br/>laporan calon pemain.</p>' +
        '</div>';
      return;
    }

    // Layar 1: Daftar Laporan Scout 3 kolom (6 per halaman)
    var daftar = semuaTerkirim.slice();
    var kata = stateDaftar.cari.trim().toLowerCase();
    if (kata) {
      daftar = daftar.filter(function (c) {
        return c.nama.toLowerCase().indexOf(kata) !== -1 ||
          (c.timTerakhir || '').toLowerCase().indexOf(kata) !== -1;
      });
    }

    daftar.sort(function (a, b) {
      if (stateDaftar.urut === 'nama-asc') return a.nama.localeCompare(b.nama, 'id');
      return (b.tanggalDitambahkan || '').localeCompare(a.tanggalDitambahkan || '');
    });

    var total = daftar.length;
    var totalHal = Math.max(1, Math.ceil(total / stateDaftar.perHalaman));
    if (stateDaftar.halaman > totalHal) stateDaftar.halaman = totalHal;
    var mulai = (stateDaftar.halaman - 1) * stateDaftar.perHalaman;
    var potong = daftar.slice(mulai, mulai + stateDaftar.perHalaman);

    var daftarHtml = potong.length === 0
      ? '<div class="empty-state">' +
          '<h3 class="text-h4">Laporan scout tidak ditemukan</h3>' +
          '<p class="text-body-small text-muted">Tidak ditemukan laporan dengan kata kunci "' + stateDaftar.cari.trim() + '".</p>' +
          ui.Button({ label: 'Reset Pencarian', variant: 'primary', size: 'M', id: 'pl05-reset-cari', testId: 'btn-reset-pencarian' }) +
        '</div>'
      : '<div class="flex-grid-3">' + potong.map(function (c) {
          return ui.Card({
            tag: 'article',
            clickable: true,
            className: 'player-card player-card-pl01',
            content:
              ui.PlayerAvatar(c, { size: 'banner' }) +
              '<div class="player-card-body">' +
                '<div class="pl07-card-meta">' +
                  '<div class="text-body-semibold">' + c.nama + '</div>' +
                  '<div>' + ui.Chip({ label: c.posisi || 'Belum diisi', variant: 'default' }) + '</div>' +
                  '<div class="text-caption text-muted">Tim Terakhir: <strong class="text-body-small-semibold">' + (c.timTerakhir || '-') + '</strong></div>' +
                  '<div class="text-caption text-muted">Nama Scout: <strong class="text-body-small-semibold">' + (c.namaScout || '-') + '</strong></div>' +
                '</div>' +
                '<div class="pl07-card-action">' +
                  ui.Button({
                    variant: 'secondary',
                    size: 'M',
                    fullWidth: true,
                    className: 'btn-between',
                    testId: 'btn-lihat-laporan-' + c.id,
                    attrs: { 'data-buka-laporan': c.id },
                    track: 'PL05 Lihat Laporan ' + c.nama,
                    html: '<span>Lihat Laporan</span><span>→</span>'
                  }) +
                '</div>' +
              '</div>'
          });
        }).join('') + '</div>';

    var teksInfo = total === 0
      ? 'Menampilkan 0 laporan'
      : 'Menampilkan ' + (mulai + 1) + '–' + (mulai + potong.length) + ' dari ' + total + ' laporan';

    container.innerHTML =
      '<div class="page-header">' +
        '<div class="page-header-copy">' +
          '<h1 class="page-title text-h3">Laporan Scout</h1>' +
          '<p class="page-subtitle text-body-small">Calon pemain yang laporannya sudah dikirim scout, terbaru di atas.</p>' +
        '</div>' +
      '</div>' +

      '<div class="pl07-filter-row">' +
        ui.Input({
          id: 'pl05-cari',
          type: 'search',
          icon: 'search',
          placeholder: 'Cari nama calon pemain',
          value: stateDaftar.cari,
          className: 'search-box-fixed',
          testId: 'input-cari-laporan'
        }) +
        ui.Input({
          id: 'pl05-urut',
          label: 'Urutkan',
          inline: true,
          as: 'select',
          options: [
            { value: 'terbaru', label: 'Laporan terbaru' },
            { value: 'nama-asc', label: 'Nama (A–Z)' }
          ],
          value: stateDaftar.urut,
          testId: 'select-urut-laporan'
        }) +
      '</div>' +

      daftarHtml +

      (total > 0 ? (
        '<div class="pagination-bottom">' +
          ui.Pagination({
            page: stateDaftar.halaman,
            totalPages: totalHal,
            infoText: teksInfo,
            prevId: 'pl05-prev',
            nextId: 'pl05-next'
          }) +
        '</div>'
      ) : '');

    document.getElementById('pl05-cari').addEventListener('input', function (e) {
      stateDaftar.cari = e.target.value;
      stateDaftar.halaman = 1;
      renderDaftar(container, params);
      var f = document.getElementById('pl05-cari');
      if (f) { f.focus(); f.setSelectionRange(f.value.length, f.value.length); }
    });

    document.getElementById('pl05-urut').addEventListener('change', function (e) {
      stateDaftar.urut = e.target.value;
      stateDaftar.halaman = 1;
      renderDaftar(container, params);
    });

    var btnReset = document.getElementById('pl05-reset-cari');
    if (btnReset) {
      btnReset.addEventListener('click', function () {
        stateDaftar.cari = '';
        renderDaftar(container, params);
      });
    }

    container.querySelectorAll('[data-buka-laporan]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        stateDetail.catatanTerbuka = false;
        stateDetail.filterMedia = 'Semua';
        stateDetail.halMedia = 1;
        window.Spiritz.navigate('pl05-detail', { calonId: btn.getAttribute('data-buka-laporan') });
      });
    });

    container.querySelectorAll('[data-page]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        stateDaftar.halaman = parseInt(btn.getAttribute('data-page'), 10);
        renderDaftar(container, params);
      });
    });

    var prevBtn = document.getElementById('pl05-prev');
    if (prevBtn) prevBtn.addEventListener('click', function () {
      if (stateDaftar.halaman > 1) { stateDaftar.halaman -= 1; renderDaftar(container, params); }
    });
    var nextBtn = document.getElementById('pl05-next');
    if (nextBtn) nextBtn.addEventListener('click', function () {
      if (stateDaftar.halaman < totalHal) { stateDaftar.halaman += 1; renderDaftar(container, params); }
    });
  }

  // PL05 — Layar 4, 5, 6, 7, 8: Detail Laporan dan Rekomendasi Scout
  function renderDetail(container, params) {
    var utils = window.Spiritz.utils;
    var ui = window.Spiritz.ui;
    var calon = window.Spiritz.data.calonPemain.find(function (c) {
      return c.id === (params && params.calonId);
    }) || window.Spiritz.data.calonPemain[0];

    if (stateDetail.calonId !== calon.id) {
      stateDetail.calonId = calon.id;
      stateDetail.catatanTerbuka = false;
      stateDetail.filterMedia = 'Semua';
      stateDetail.halMedia = 1;
    }

    // Layar 8: Detail Laporan Gagal Dimuat (#pelatih/pl05-detail?calonId=c1&error=1)
    var gagalDimuat = Boolean(params && (params.error === '1' || params.error === 1 || params.error === true)) || Boolean(window.Spiritz.net && window.Spiritz.net.isOffline());
    if (gagalDimuat) {
      container.innerHTML =
        '<button type="button" class="page-back text-body-small" id="pl05-err-kembali" data-testid="btn-kembali-daftar">‹ Daftar Laporan</button>' +
        ui.Card({
          className: 'error-state-card',
          content:
            '<div class="error-icon-circle">' + ui.icon('warning', 20) + '</div>' +
            '<h1 class="card-title text-h3">Data gagal dimuat</h1>' +
            '<p class="card-subtitle text-body-small">Laporan dan rekomendasi scout belum bisa ditampilkan.<br/>Periksa koneksi, lalu coba lagi.</p>' +
            '<div class="flex-center">' +
              ui.Button({
                label: 'Coba lagi',
                variant: 'primary',
                size: 'M',
                id: 'pl05-coba-lagi',
                testId: 'btn-coba-lagi',
                track: 'PL05 Coba Lagi Detail'
              }) +
              ui.Button({
                label: 'Kembali ke Daftar Laporan',
                variant: 'secondary',
                size: 'M',
                id: 'pl05-err-daftar',
                testId: 'btn-kembali-daftar-laporan'
              }) +
            '</div>'
        });

      document.getElementById('pl05-err-kembali').addEventListener('click', function () {
        window.Spiritz.navigate('pl05-daftar');
      });
      document.getElementById('pl05-err-daftar').addEventListener('click', function () {
        window.Spiritz.navigate('pl05-daftar');
      });
      document.getElementById('pl05-coba-lagi').addEventListener('click', function () {
        window.Spiritz.navigate('pl05-detail', { calonId: calon.id }, { replace: true });
      });
      return;
    }

    var stat = utils.hitungStatUmum(calon.riwayatLaga);
    var paksaTanpaRekom = Boolean(params && (params.noRekom === '1' || params.noRekom === 1));
    var rekom = paksaTanpaRekom ? null : calon.rekomendasi;

    // Blok Rekomendasi Scout (Layar 4, 5, 6, 7)
    var blokRekomHtml = '';
    if (!rekom) {
      blokRekomHtml =
        '<div class="pl05-rekom-empty">' +
          '<div class="text-caption-semibold text-muted">Rekomendasi Scout</div>' +
          '<div class="text-body-semibold">Belum ada rekomendasi</div>' +
          '<div class="text-body-small text-muted">Scout belum memberikan Grade dan Catatan untuk calon pemain ini.</div>' +
        '</div>';
    } else {
      var catatan = rekom.catatan || '';
      var panjang = catatan.length > 130;
      var teksTampil = (panjang && !stateDetail.catatanTerbuka) ? catatan.slice(0, 128).trim() + '...' : catatan;

      blokRekomHtml = ui.Card({
        content:
          '<div class="pl05-rekom-row">' +
            '<div class="pl05-rekom-left">' +
              '<div class="pl05-grade-badge text-h3">' + rekom.grade + '</div>' +
              '<div class="flex-col-sm">' +
                '<div class="text-caption-semibold text-muted">Rekomendasi Scout · Grade (A sampai E)</div>' +
                '<div class="text-body-semibold">' + rekom.label + '</div>' +
              '</div>' +
            '</div>' +
            '<div class="pl02-vdivider"></div>' +
            '<div class="pl05-rekom-right">' +
              '<div class="text-caption-semibold">Catatan</div>' +
              '<div class="text-body-small text-muted">' + teksTampil + '</div>' +
              (panjang
                ? ui.Button({
                    label: stateDetail.catatanTerbuka ? 'Tampilkan lebih sedikit' : 'Baca selengkapnya',
                    variant: 'link',
                    id: 'pl05-toggle-catatan',
                    testId: 'btn-toggle-catatan',
                    track: 'PL05 Toggle Catatan'
                  })
                : '') +
            '</div>' +
          '</div>'
      });
    }

    // Tabel Pertandingan yang Dipantau (3 baris header seperti PL03)
    var daftarLaga = (calon.riwayatLaga || []).slice().sort(function (a, b) {
      return String(b.tanggal || '').localeCompare(String(a.tanggal || ''));
    });

    var barisLaga = daftarLaga.length === 0
      ? '<tr><td colspan="16" class="empty-cell text-body-small">Belum ada pertandingan yang dipantau.</td></tr>'
      : daftarLaga.map(function (g) {
          return (
            '<tr>' +
              '<td class="pl03-td-info">' +
                '<div class="text-caption-semibold">' + utils.formatTanggal(g.tanggal, false) + '</div>' +
                '<div class="text-body-small-semibold">' + g.lawan + '</div>' +
                '<div class="text-caption text-muted">' + g.tempat + ' · ' + g.jenis + '</div>' +
              '</td>' +
              '<td class="pl03-td-num text-body-small">' + utils.hitungPoin(g) + '</td>' +
              '<td class="pl03-td-num text-body-small">' + g.ast + '</td>' +
              '<td class="pl03-td-num text-body-small">' + g.fg + '</td>' +
              '<td class="pl03-td-num text-body-small">' + g.fga + '</td>' +
              '<td class="pl03-pct-col text-body-small">' + utils.formatPersen(g.fg, g.fga, 1) + '</td>' +
              '<td class="pl03-td-num text-body-small">' + g.p3 + '</td>' +
              '<td class="pl03-td-num text-body-small">' + g.p3a + '</td>' +
              '<td class="pl03-pct-col text-body-small">' + utils.formatPersen(g.p3, g.p3a, 1) + '</td>' +
              '<td class="pl03-td-num text-body-small">' + g.ft + '</td>' +
              '<td class="pl03-td-num text-body-small">' + g.fta + '</td>' +
              '<td class="pl03-pct-col text-body-small">' + utils.formatPersen(g.ft, g.fta, 1) + '</td>' +
              '<td class="pl03-td-num text-body-small">' + g.reb + '</td>' +
              '<td class="pl03-td-num text-body-small">' + g.stl + '</td>' +
              '<td class="pl03-td-num text-body-small">' + g.blk + '</td>' +
              '<td class="pl03-td-num text-body-small">' + g.to + '</td>' +
            '</tr>'
          );
        }).join('');

    // Foto atau Video (6 thumbnail per halaman)
    var semuaMedia = calon.media || [];
    var jmlFoto = semuaMedia.filter(function (m) { return m.jenis === 'Foto'; }).length;
    var jmlVideo = semuaMedia.filter(function (m) { return m.jenis === 'Video'; }).length;
    var mediaSaring = semuaMedia.filter(function (m) {
      return stateDetail.filterMedia === 'Semua' || m.jenis === stateDetail.filterMedia;
    });
    var totalHalMedia = Math.max(1, Math.ceil(mediaSaring.length / stateDetail.perHalMedia));
    if (stateDetail.halMedia > totalHalMedia) stateDetail.halMedia = totalHalMedia;
    var mStart = (stateDetail.halMedia - 1) * stateDetail.perHalMedia;
    var mPotong = mediaSaring.slice(mStart, mStart + stateDetail.perHalMedia);

    var mediaHtml = mPotong.length === 0
      ? '<div class="text-body-small text-muted">Belum ada file foto atau video pada kategori ini.</div>'
      : '<div class="pl05-media-grid">' + mPotong.map(function (m) {
          var thumbHtml = (m.jenis === 'Foto' && m.dataUrl)
            ? '<div class="pl05-media-thumb"><img class="sc01-media-thumb-img" src="' + m.dataUrl + '" alt="' + m.nama + '" /></div>'
            : ((m.jenis === 'Video' && m.thumbUrl)
                ? '<div class="pl05-media-thumb"><img class="sc01-media-thumb-img" src="' + m.thumbUrl + '" alt="' + m.nama + '" /><span class="pl05-play-badge text-caption-semibold" aria-hidden="true">▶</span></div>'
                : renderThumbSvg(m.jenis === 'Video'));
          return (
            '<button type="button" class="pl05-media-item" data-pratinjau-media="' + m.id + '" data-testid="btn-media-' + m.id + '">' +
              thumbHtml +
              '<span class="pl05-media-name text-caption-semibold">' + m.nama + '</span>' +
            '</button>'
          );
        }).join('') + '</div>';

    container.innerHTML =
      '<div class="pl03-top-block">' +
        ui.Button({
          label: '‹ Kembali ke Daftar Laporan',
          variant: 'secondary',
          size: 'M',
          id: 'pl05-kembali',
          testId: 'btn-kembali-daftar',
          track: 'PL05 Kembali ke Daftar Laporan'
        }) +
      '</div>' +

      '<div class="pl05-top-split">' +
        ui.Card({
          className: 'pl05-profile-card',
          content:
            '<div class="pl05-profile-top">' +
              ui.PlayerAvatar(calon, { size: 'square' }) +
              '<div class="flex-col-sm">' +
                '<h1 class="page-title text-h5">' + calon.nama + '</h1>' +
                '<div>' + ui.Chip({ label: calon.posisi || '-', variant: 'default' }) + '</div>' +
                '<div class="text-caption text-muted">Jenis Kelamin: ' + (calon.jenisKelamin || '-') + '</div>' +
              '</div>' +
            '</div>' +
            '<div class="flex-col-sm text-body-small text-muted">' +
              '<div>Tim Terakhir: ' + (calon.timTerakhir || '-') + '</div>' +
              '<div>Nama Scout: ' + (calon.namaScout || '-') + '</div>' +
            '</div>' +
            '<div class="profile-divider"></div>' +
            '<div class="flex-col-sm">' +
              '<div class="text-overline">Data Fisik</div>' +
              '<div class="pl05-attr-grid">' +
                '<div class="pl05-attr-item"><span class="text-caption text-muted">Tinggi Badan</span><span class="text-body-small tabular-nums">' + (calon.tinggi ? calon.tinggi + ' cm' : '-') + '</span></div>' +
                '<div class="pl05-attr-item"><span class="text-caption text-muted">Berat Badan</span><span class="text-body-small tabular-nums">' + (calon.berat ? calon.berat + ' kg' : '-') + '</span></div>' +
                '<div class="pl05-attr-item"><span class="text-caption text-muted">Wingspan</span><span class="text-body-small tabular-nums">' + (calon.wingspan ? calon.wingspan + ' cm' : '-') + '</span></div>' +
              '</div>' +
            '</div>' +
            '<div class="flex-col-sm">' +
              '<div class="text-overline">Kemampuan Atletik</div>' +
              '<div class="pl05-attr-grid">' +
                '<div class="pl05-attr-item"><span class="text-caption text-muted">Kecepatan Lari</span><span class="text-body-small tabular-nums">' + (calon.kecepatanLari ? utils.formatAngka(calon.kecepatanLari, 1) + ' detik' : '-') + '</span></div>' +
                '<div class="pl05-attr-item"><span class="text-caption text-muted">Tinggi Loncatan Maksimal</span><span class="text-body-small tabular-nums">' + (calon.loncatanMaks ? calon.loncatanMaks + ' cm' : '-') + '</span></div>' +
              '</div>' +
            '</div>' +
            '<div class="pl05-profile-cta">' +
              ui.Button({
                label: 'Bandingkan dengan Pemain Tim',
                variant: 'primary',
                size: 'M',
                fullWidth: true,
                id: 'pl05-ke-pl06',
                testId: 'btn-bandingkan-tim',
                track: 'PL05 Bandingkan dengan Pemain Tim'
              }) +
            '</div>'
        }) +

        '<div class="pl05-right-col">' +
          blokRekomHtml +

          ui.Card({
            content:
              '<div class="flex-between">' +
                '<h2 class="card-title text-body-semibold">Statistik Umum</h2>' +
                '<div class="flex-row text-body-small text-muted"><span>Jumlah Pertandingan Dimainkan</span><strong class="text-h4 tabular-nums">' + stat.jumlahLaga + '</strong></div>' +
              '</div>' +
              '<div class="text-caption text-muted">Statistik Utama</div>' +
              '<div class="pl05-stat-6">' +
                '<div class="pl05-stat-tile"><div class="text-caption text-muted">PPG</div><div class="text-h4 tabular-nums">' + utils.formatAngka(stat.ppg, 1) + '</div><div class="text-caption text-muted">Poin per pertandingan</div></div>' +
                '<div class="pl05-stat-tile"><div class="text-caption text-muted">RPG</div><div class="text-h4 tabular-nums">' + utils.formatAngka(stat.rpg, 1) + '</div><div class="text-caption text-muted">Rebound per pertandingan</div></div>' +
                '<div class="pl05-stat-tile"><div class="text-caption text-muted">APG</div><div class="text-h4 tabular-nums">' + utils.formatAngka(stat.apg, 1) + '</div><div class="text-caption text-muted">Assist per pertandingan</div></div>' +
                '<div class="pl05-stat-tile"><div class="text-caption text-muted">BPG</div><div class="text-h4 tabular-nums">' + utils.formatAngka(stat.bpg, 1) + '</div><div class="text-caption text-muted">Block per pertandingan</div></div>' +
                '<div class="pl05-stat-tile"><div class="text-caption text-muted">SPG</div><div class="text-h4 tabular-nums">' + utils.formatAngka(stat.spg, 1) + '</div><div class="text-caption text-muted">Steal per pertandingan</div></div>' +
                '<div class="pl05-stat-tile"><div class="text-caption text-muted">TPG</div><div class="text-h4 tabular-nums">' + utils.formatAngka(stat.tpg, 1) + '</div><div class="text-caption text-muted">Turnover per pertandingan</div></div>' +
              '</div>' +
              '<div class="flex-grid-3">' +
                '<div class="pl05-stat-tile"><div class="text-caption-semibold">Tembakan Lapangan (FG)</div><div class="text-h4 tabular-nums">' + utils.formatPersen(stat.fg, stat.fga, 1) + '</div><div class="text-caption text-muted tabular-nums">FG ' + stat.fg + ' / FGA ' + stat.fga + '</div></div>' +
                '<div class="pl05-stat-tile"><div class="text-caption-semibold">Tembakan 3 Poin (3P)</div><div class="text-h4 tabular-nums">' + utils.formatPersen(stat.p3, stat.p3a, 1) + '</div><div class="text-caption text-muted tabular-nums">3P ' + stat.p3 + ' / 3PA ' + stat.p3a + '</div></div>' +
                '<div class="pl05-stat-tile"><div class="text-caption-semibold">Lemparan Bebas (FT)</div><div class="text-h4 tabular-nums">' + utils.formatPersen(stat.ft, stat.fta, 1) + '</div><div class="text-caption text-muted tabular-nums">FT ' + stat.ft + ' / FTA ' + stat.fta + '</div></div>' +
              '</div>'
          }) +
        '</div>' +
      '</div>' +

      ui.Card({
        content:
          '<div class="flex-between">' +
            '<h2 class="card-title text-body-semibold">Pertandingan yang Dipantau</h2>' +
            '<span class="text-body-small text-muted">Menampilkan ' + daftarLaga.length + ' pertandingan, terbaru di atas</span>' +
          '</div>' +
          '<div class="pl03-table-card">' +
            '<div class="pl05-match-scroll">' +
              '<table class="pl03-table">' +
                '<thead>' +
                  '<tr class="text-caption">' +
                    '<th rowspan="3" class="pl03-th-left">Informasi Pertandingan</th>' +
                    '<th colspan="11">Serangan</th>' +
                    '<th colspan="3">Pertahanan</th>' +
                    '<th>Kesalahan</th>' +
                  '</tr>' +
                  '<tr class="text-caption">' +
                    '<th colspan="2" class="pl03-th-wrap">Point dan Assist</th>' +
                    '<th colspan="3" class="pl03-th-wrap">Tembakan Lapangan (FG)</th>' +
                    '<th colspan="3" class="pl03-th-wrap">Tembakan 3 Poin (3P)</th>' +
                    '<th colspan="3" class="pl03-th-wrap">Lemparan Bebas (FT)</th>' +
                    '<th colspan="3"></th>' +
                    '<th></th>' +
                  '</tr>' +
                  '<tr class="text-caption">' +
                    '<th>Point</th><th>Assist</th>' +
                    '<th>FG</th><th>FGA</th><th>FG%</th>' +
                    '<th>3P</th><th>3PA</th><th>3P%</th>' +
                    '<th>FT</th><th>FTA</th><th>FT%</th>' +
                    '<th>Rebound</th><th>Steal</th><th>Block</th>' +
                    '<th>Turnover</th>' +
                  '</tr>' +
                '</thead>' +
                '<tbody>' + barisLaga + '</tbody>' +
              '</table>' +
            '</div>' +
            '<div class="pl03-table-footer text-caption text-muted">Gulir tabel untuk melihat pertandingan lainnya.</div>' +
          '</div>'
      }) +

      ui.Card({
        content:
          '<h2 class="card-title text-body-semibold">Foto atau Video</h2>' +
          '<div class="pl05-media-pills">' +
            '<button type="button" class="pl05-media-pill text-caption-semibold' + (stateDetail.filterMedia === 'Semua' ? ' is-active' : '') + '" data-filter-media="Semua" data-testid="pill-media-semua">Semua (' + semuaMedia.length + ')</button>' +
            '<button type="button" class="pl05-media-pill text-caption-semibold' + (stateDetail.filterMedia === 'Foto' ? ' is-active' : '') + '" data-filter-media="Foto" data-testid="pill-media-foto">Foto (' + jmlFoto + ')</button>' +
            '<button type="button" class="pl05-media-pill text-caption-semibold' + (stateDetail.filterMedia === 'Video' ? ' is-active' : '') + '" data-filter-media="Video" data-testid="pill-media-video">Video (' + jmlVideo + ')</button>' +
          '</div>' +
          mediaHtml +
          (mediaSaring.length > 0 ? ui.Pagination({
            page: stateDetail.halMedia,
            totalPages: totalHalMedia,
            infoText: 'Menampilkan ' + (mStart + 1) + '–' + (mStart + mPotong.length) + ' dari ' + mediaSaring.length + ' file. Pilih Foto atau Video untuk menyaring jenisnya.',
            prevId: 'pl05-media-prev',
            nextId: 'pl05-media-next',
            pageAttr: 'data-media-page'
          }) : '')
      });

    document.getElementById('pl05-kembali').addEventListener('click', function () {
      window.Spiritz.navigate('pl05-daftar');
    });

    document.getElementById('pl05-ke-pl06').addEventListener('click', function () {
      window.Spiritz.navigate('pl06-pilih', { calonId: calon.id });
    });

    var btnCat = document.getElementById('pl05-toggle-catatan');
    if (btnCat) {
      btnCat.addEventListener('click', function () {
        stateDetail.catatanTerbuka = !stateDetail.catatanTerbuka;
        renderDetail(container, params);
      });
    }

    container.querySelectorAll('[data-filter-media]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        stateDetail.filterMedia = btn.getAttribute('data-filter-media');
        stateDetail.halMedia = 1;
        renderDetail(container, params);
      });
    });

    container.querySelectorAll('[data-media-page]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        stateDetail.halMedia = parseInt(btn.getAttribute('data-media-page'), 10);
        renderDetail(container, params);
      });
    });

    var mPrev = document.getElementById('pl05-media-prev');
    if (mPrev) mPrev.addEventListener('click', function () {
      if (stateDetail.halMedia > 1) { stateDetail.halMedia -= 1; renderDetail(container, params); }
    });
    var mNext = document.getElementById('pl05-media-next');
    if (mNext) mNext.addEventListener('click', function () {
      if (stateDetail.halMedia < totalHalMedia) { stateDetail.halMedia += 1; renderDetail(container, params); }
    });

    container.querySelectorAll('[data-pratinjau-media]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var mid = btn.getAttribute('data-pratinjau-media');
        var file = semuaMedia.find(function (x) { return x.id === mid; });
        if (!file) return;
        window.Spiritz.mediaUrls = window.Spiritz.mediaUrls || {};
        var videoSrc = window.Spiritz.mediaUrls[file.id] || file.videoUrl || '';
        var isiHtml = (file.jenis === 'Foto' && file.dataUrl)
          ? '<div class="media-preview-stage"><img class="media-preview-img" src="' + file.dataUrl + '" alt="' + file.nama + '" /></div>'
          : ((file.jenis === 'Video' && videoSrc)
              ? '<div class="media-preview-stage"><video class="media-preview-video" src="' + videoSrc + '"' + (file.thumbUrl ? ' poster="' + file.thumbUrl + '"' : '') + ' controls playsinline></video></div>'
              : ((file.jenis === 'Video' && file.thumbUrl)
                  ? '<div class="media-preview-stage"><img class="media-preview-img" src="' + file.thumbUrl + '" alt="' + file.nama + '" /></div>'
                  : '<div class="preview-box">' +
                      ui.Chip({ label: file.jenis + ' Pratinjau', variant: 'accent' }) +
                      '<div class="text-body-semibold text-on-dark">' + file.nama + '</div>' +
                    '</div>'));
        ui.Modal.open({
          wide: true,
          title: file.nama,
          subtitle: file.jenis + ' · ' + file.ukuran + ' · Calon: ' + calon.nama,
          bodyHtml: isiHtml,
          actionsHtml: ui.Button({ label: 'Tutup', variant: 'primary', size: 'M', id: 'modal-tutup-media', testId: 'btn-tutup-media' }),
          onMount: function (box, tutup) {
            box.querySelector('#modal-tutup-media').addEventListener('click', tutup);
          }
        });
      });
    });
  }

  window.Spiritz.pages.pl05 = {
    renderDaftar: renderDaftar,
    renderDetail: renderDetail
  };
})();
