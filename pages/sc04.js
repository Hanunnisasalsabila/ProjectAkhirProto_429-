/* =========================================================
   HALAMAN SC04 — REKOMENDASI CALON PEMAIN (SCOUT)
   Mengacu pada board Skeleton SC04:
   Pilih Calon, Baca Laporan + Pilih Grade (A-E) & Tulis Catatan,
   Validasi Belum Lengkap, Periksa Rekomendasi, & Rekomendasi Terkirim.
   ========================================================= */

window.Spiritz = window.Spiritz || {};
window.Spiritz.pages = window.Spiritz.pages || {};

(function () {
  var state = {
    calonId: 'c1',
    halCalon: 1,
    perHalCalon: 6,
    filterMedia: 'Semua',
    gradePilihan: '',
    catatanTeks: '',
    errorList: []
  };

  // SC04 — Langkah 1: Pilih Calon Pemain (hanya yang laporannya sudah dikirim)
  function renderPilihCalon(container) {
    var utils = window.Spiritz.utils;
    var ui = window.Spiritz.ui;
    var daftar = window.Spiritz.data.calonPemain.filter(function (c) {
      return c.statusLaporan === 'terkirim';
    });

    var total = daftar.length;
    var totalHal = Math.max(1, Math.ceil(total / state.perHalCalon));
    if (state.halCalon > totalHal) state.halCalon = totalHal;
    var mulai = (state.halCalon - 1) * state.perHalCalon;
    var potong = daftar.slice(mulai, mulai + state.perHalCalon);

    var listHtml = potong.length === 0
      ? '<div class="empty-state"><h3 class="text-h4">Belum ada calon pemain yang laporannya dikirim</h3><p class="text-body-small text-muted">Kirim laporan calon pemain terlebih dahulu agar dapat diberi rekomendasi.</p></div>'
      : '<div class="flex-col">' + potong.map(function (c) {
          var sudah = Boolean(c.rekomendasi);
          return ui.Card({
            tag: 'article',
            clickable: true,
            content:
              '<div class="flex-between">' +
                '<div class="player-card-head">' +
                  ui.PlayerAvatar(c, { size: 'md' }) +
                  '<div class="flex-col-sm">' +
                    '<div class="flex-row-wrap">' +
                      '<span class="text-body-semibold">' + c.nama + '</span>' +
                      (sudah
                        ? ui.Chip({ label: 'Rekomendasi Terkirim · Grade ' + c.rekomendasi.grade, variant: 'success' })
                        : ui.Chip({ label: 'Belum diberi rekomendasi', variant: 'default' })) +
                    '</div>' +
                    '<div class="text-body-small text-muted">' + c.timTerakhir + ' · Posisi: ' + (c.posisi || '-') + '</div>' +
                  '</div>' +
                '</div>' +
                ui.Button({
                  label: sudah ? 'Lihat Rekomendasi' : 'Beri Rekomendasi',
                  variant: sudah ? 'secondary' : 'primary',
                  size: 'S',
                  attrs: { 'data-sc04-pilih': c.id },
                  track: 'SC04 ' + (sudah ? 'Lihat' : 'Beri') + ' Rekomendasi ' + c.nama
                }) +
              '</div>'
          });
        }).join('') + '</div>';

    container.innerHTML =
      '<div class="page-header">' +
        '<div class="page-header-copy">' +
          '<h1 class="page-title text-h2">Rekomendasi</h1>' +
          '<p class="page-subtitle text-body-small">Pilih calon pemain yang akan diberi rekomendasi untuk pelatih. Hanya calon yang laporannya sudah dikirim yang bisa dipilih.</p>' +
        '</div>' +
      '</div>' +

      '<div class="section-heading text-overline">Calon Pemain</div>' +
      listHtml +

      (total > 0 ? ui.Pagination({
        page: state.halCalon,
        totalPages: totalHal,
        infoText: 'Menampilkan ' + (mulai + 1) + '–' + (mulai + potong.length) + ' dari ' + total + ' calon pemain yang laporannya sudah dikirim',
        prevId: 'sc04-prev',
        nextId: 'sc04-next'
      }) : '');

    container.querySelectorAll('[data-sc04-pilih]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var cid = btn.getAttribute('data-sc04-pilih');
        state.calonId = cid;
        state.gradePilihan = '';
        state.catatanTeks = '';
        state.errorList = [];
        state.filterMedia = 'Semua';
        window.Spiritz.navigate('sc04-form', { calonId: cid });
      });
    });

    container.querySelectorAll('[data-page]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.halCalon = parseInt(btn.getAttribute('data-page'), 10);
        renderPilihCalon(container);
      });
    });
    var prevBtn = document.getElementById('sc04-prev');
    if (prevBtn) prevBtn.addEventListener('click', function () {
      if (state.halCalon > 1) { state.halCalon -= 1; renderPilihCalon(container); }
    });
    var nextBtn = document.getElementById('sc04-next');
    if (nextBtn) nextBtn.addEventListener('click', function () {
      if (state.halCalon < totalHal) { state.halCalon += 1; renderPilihCalon(container); }
    });
  }

  // SC04 — Langkah 2: Baca Laporan + Form Beri Rekomendasi (atau Lihat Terkirim)
  function renderForm(container, params) {
    var utils = window.Spiritz.utils;
    var ui = window.Spiritz.ui;
    if (params && params.calonId && params.calonId !== state.calonId) {
      state.calonId = params.calonId;
      state.gradePilihan = '';
      state.catatanTeks = '';
      state.errorList = [];
    }

    var calon = window.Spiritz.data.calonPemain.find(function (c) { return c.id === state.calonId; }) || window.Spiritz.data.calonPemain[0];
    var stat = utils.hitungStatUmum(calon.riwayatLaga);
    var semuaMedia = calon.media || [];
    var mediaSaring = semuaMedia.filter(function (m) {
      return state.filterMedia === 'Semua' || m.jenis === state.filterMedia;
    });

    var barisLaga = (calon.riwayatLaga || []).map(function (g, idx) {
      return (
        '<tr>' +
          '<td><div class="text-body-small-semibold">Pertandingan ke-' + (g.nomorLaga || (idx + 1)) + '</div><div class="text-caption text-muted">' + utils.formatTanggal(g.tanggal, true) + ' · melawan ' + g.lawan + '</div></td>' +
          '<td>' + g.tempat + ' · ' + g.jenis + '</td>' +
          '<td class="num"><strong>' + utils.hitungPoin(g) + '</strong></td>' +
          '<td class="num">' + g.ast + '</td>' +
          '<td class="num">' + g.reb + '</td>' +
          '<td class="num pct-col">' + utils.formatPersen(g.fg, g.fga, 1) + '</td>' +
          '<td class="num pct-col">' + utils.formatPersen(g.p3, g.p3a, 1) + '</td>' +
          '<td class="num pct-col">' + utils.formatPersen(g.ft, g.fta, 1) + '</td>' +
        '</tr>'
      );
    }).join('');

    var blokRekomendasiHtml = '';
    if (calon.rekomendasi) {
      blokRekomendasiHtml = ui.Card({
        accent: true,
        content:
          '<div class="flex-between">' +
            '<h2 class="card-title text-h4">Rekomendasi yang Dikirim</h2>' +
            ui.Chip({ label: 'Sudah dikirim ke pelatih', variant: 'success' }) +
          '</div>' +
          '<div class="flex-row-wrap">' +
            '<div class="grade-box text-h3">' + calon.rekomendasi.grade + '</div>' +
            '<div class="flex-1 flex-col-sm">' +
              '<div class="text-h5">Grade ' + calon.rekomendasi.grade + ' · ' + calon.rekomendasi.label + '</div>' +
              '<div class="text-body-small text-muted"><strong>Catatan:</strong> ' + calon.rekomendasi.catatan + '</div>' +
            '</div>' +
          '</div>'
      });
    } else {
      var errGrade = state.errorList.indexOf('grade') !== -1;
      var errCatatan = state.errorList.indexOf('catatan') !== -1;

      var daftarGradeHtml = window.Spiritz.data.gradeRekomendasi.map(function (gr) {
        var terpilih = state.gradePilihan === gr.kode;
        return (
          '<div class="grade-option' + (terpilih ? ' is-selected' : '') + '" data-pilih-grade="' + gr.kode + '" data-track="SC04 Pilih Grade ' + gr.kode + '">' +
            '<input type="radio" class="radio-accent" name="sc04_grade" ' + (terpilih ? 'checked' : '') + ' />' +
            '<div class="flex-col-sm">' +
              '<div class="text-body-small-semibold">Grade ' + gr.kode + ' · ' + gr.judul + '</div>' +
              '<div class="text-caption text-muted">' + gr.deskripsi + '</div>' +
            '</div>' +
          '</div>'
        );
      }).join('');

      blokRekomendasiHtml = ui.Card({
        title: 'Rekomendasi',
        subtitle: 'Dibandingkan dengan pemain tim di posisi yang sama (lihat menu Bandingkan Calon Pemain).',
        content:
          (state.errorList.length > 0
            ? ui.Banner({ message: 'Rekomendasi belum lengkap. Pilih Grade dan tulis Catatan alasan terlebih dahulu.', variant: 'error' })
            : '') +

          '<div class="form-group">' +
            '<label class="form-label text-body-small-semibold">Grade <span class="req-star">*</span></label>' +
            '<div class="flex-col-sm">' + daftarGradeHtml + '</div>' +
            (errGrade ? '<span class="error-text text-caption">Pilih salah satu Grade (A sampai E).</span>' : '') +
          '</div>' +

          ui.Input({
            id: 'sc04-catatan',
            label: 'Catatan',
            required: true,
            as: 'textarea',
            placeholder: 'Tulis alasan grade yang dipilih (keunggulan, kekurangan, kesiapan trial)...',
            value: state.catatanTeks,
            error: errCatatan ? 'Catatan alasan rekomendasi wajib diisi.' : ''
          }) +

          '<div class="flex-end">' +
            ui.Button({ label: 'Periksa Rekomendasi', variant: 'primary', size: 'L', id: 'sc04-ke-periksa', track: 'SC04 Periksa Rekomendasi' }) +
          '</div>'
      });
    }

    container.innerHTML =
      '<button type="button" class="page-back text-body-small-semibold" id="sc04-kembali-calon">‹ Pilih Calon Pemain</button>' +

      '<div class="page-header">' +
        '<div class="page-header-copy">' +
          '<h1 class="page-title text-h2">' + (calon.rekomendasi ? 'Lihat Rekomendasi' : 'Beri Rekomendasi') + '</h1>' +
          '<p class="page-subtitle text-body-small">' + calon.nama + ' · ' + calon.timTerakhir + '</p>' +
        '</div>' +
      '</div>' +

      ui.Card({
        title: 'Laporan Calon Pemain',
        subtitle: 'Baca laporan sebelum memberi grade. Isinya sama dengan yang dikirim scout ke pelatih.',
        content:
          '<div class="flex-grid-2">' +
            '<div class="stat-card">' +
              '<div class="section-heading text-overline">Profil &amp; Data Fisik</div>' +
              '<div class="kv-row text-body-small"><span class="text-muted">Posisi / Jenis Kelamin</span><strong>' + (calon.posisi || '-') + ' · ' + (calon.jenisKelamin || '-') + '</strong></div>' +
              '<div class="kv-row text-body-small"><span class="text-muted">Tinggi / Berat / Wingspan</span><strong>' + (calon.tinggi || '-') + ' cm / ' + (calon.berat || '-') + ' kg / ' + (calon.wingspan || '-') + ' cm</strong></div>' +
            '</div>' +
            '<div class="stat-card">' +
              '<div class="section-heading text-overline">Kemampuan Atletik</div>' +
              '<div class="kv-row text-body-small"><span class="text-muted">Kecepatan Lari</span><strong>' + (calon.kecepatanLari ? utils.formatAngka(calon.kecepatanLari, 1) + ' detik' : '-') + '</strong></div>' +
              '<div class="kv-row text-body-small"><span class="text-muted">Tinggi Loncatan Maksimal</span><strong>' + (calon.loncatanMaks ? calon.loncatanMaks + ' cm' : '-') + '</strong></div>' +
            '</div>' +
          '</div>' +

          '<div class="flex-col">' +
            '<div class="section-heading text-overline">Statistik Umum (Dihitung Sistem · ' + stat.jumlahLaga + ' Laga)</div>' +
            '<div class="flex-grid-6">' +
              '<div class="stat-card highlight"><div class="text-caption-semibold text-muted">PPG</div><div class="text-h3 text-accent tabular-nums">' + utils.formatAngka(stat.ppg, 1) + '</div></div>' +
              '<div class="stat-card"><div class="text-caption-semibold text-muted">RPG</div><div class="text-h3 tabular-nums">' + utils.formatAngka(stat.rpg, 1) + '</div></div>' +
              '<div class="stat-card"><div class="text-caption-semibold text-muted">APG</div><div class="text-h3 tabular-nums">' + utils.formatAngka(stat.apg, 1) + '</div></div>' +
              '<div class="stat-card"><div class="text-caption-semibold text-muted">FG%</div><div class="text-h3 tabular-nums">' + utils.formatPersen(stat.fg, stat.fga, 1) + '</div><div class="text-caption text-muted">' + stat.fg + '/' + stat.fga + '</div></div>' +
              '<div class="stat-card"><div class="text-caption-semibold text-muted">3P%</div><div class="text-h3 tabular-nums">' + utils.formatPersen(stat.p3, stat.p3a, 1) + '</div><div class="text-caption text-muted">' + stat.p3 + '/' + stat.p3a + '</div></div>' +
              '<div class="stat-card"><div class="text-caption-semibold text-muted">FT%</div><div class="text-h3 tabular-nums">' + utils.formatPersen(stat.ft, stat.fta, 1) + '</div><div class="text-caption text-muted">' + stat.ft + '/' + stat.fta + '</div></div>' +
            '</div>' +
          '</div>' +

          '<div class="flex-col">' +
            '<div class="section-heading text-overline">Statistik per Pertandingan</div>' +
            ui.Table({
              headHtml: '<tr><th>Pertandingan</th><th>Tempat dan Kategori</th><th class="num">Point</th><th class="num">Assist</th><th class="num">Rebound</th><th class="num pct-col">FG%</th><th class="num pct-col">3P%</th><th class="num pct-col">FT%</th></tr>',
              bodyHtml: barisLaga
            }) +
          '</div>' +

          '<div class="flex-col">' +
            '<div class="flex-between">' +
              '<div class="section-heading text-overline">Foto atau Video (' + semuaMedia.length + ')</div>' +
              '<div class="flex-row-wrap">' +
                ['Semua', 'Foto', 'Video'].map(function (fm) {
                  return ui.Button({ label: fm, variant: state.filterMedia === fm ? 'primary' : 'secondary', size: 'S', attrs: { 'data-sc04-media': fm } });
                }).join('') +
              '</div>' +
            '</div>' +
            '<div class="flex-row-wrap">' +
              mediaSaring.slice(0, 8).map(function (m) {
                return ui.Chip({ label: m.jenis + ': ' + m.nama, variant: 'default' });
              }).join('') +
            '</div>' +
          '</div>'
      }) +

      blokRekomendasiHtml;

    document.getElementById('sc04-kembali-calon').addEventListener('click', function () {
      window.Spiritz.navigate('sc04-pilih-calon');
    });

    container.querySelectorAll('[data-sc04-media]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.filterMedia = btn.getAttribute('data-sc04-media');
        renderForm(container);
      });
    });

    container.querySelectorAll('[data-pilih-grade]').forEach(function (el) {
      el.addEventListener('click', function () {
        state.gradePilihan = el.getAttribute('data-pilih-grade');
        renderForm(container);
      });
    });

    var inpCat = document.getElementById('sc04-catatan');
    if (inpCat) {
      inpCat.addEventListener('input', function (e) {
        state.catatanTeks = e.target.value;
      });
    }

    var btnPeriksa = document.getElementById('sc04-ke-periksa');
    if (btnPeriksa) {
      btnPeriksa.addEventListener('click', function () {
        var errs = [];
        if (!state.gradePilihan) errs.push('grade');
        if (!state.catatanTeks.trim()) errs.push('catatan');
        state.errorList = errs;
        if (errs.length > 0) {
          renderForm(container);
          return;
        }
        window.Spiritz.navigate('sc04-periksa', { calonId: calon.id });
      });
    }
  }

  // SC04 — Langkah 3: Periksa Rekomendasi
  function renderPeriksa(container) {
    var utils = window.Spiritz.utils;
    var ui = window.Spiritz.ui;
    var calon = window.Spiritz.data.calonPemain.find(function (c) { return c.id === state.calonId; }) || window.Spiritz.data.calonPemain[0];
    var infoGrade = window.Spiritz.data.gradeRekomendasi.find(function (g) { return g.kode === state.gradePilihan; }) || window.Spiritz.data.gradeRekomendasi[1];

    container.innerHTML =
      '<div class="page-header">' +
        '<div class="page-header-copy">' +
          '<h1 class="page-title text-h2">Periksa Rekomendasi</h1>' +
          '<p class="page-subtitle text-body-small">Periksa grade dan catatan sebelum dikirim. Jika ada yang salah, pilih Perbaiki Grade dan Catatan.</p>' +
        '</div>' +
      '</div>' +

      ui.Card({
        content:
          '<div class="player-card-head">' +
            ui.PlayerAvatar(calon, { size: 'lg' }) +
            '<div class="flex-col-sm">' +
              '<div class="text-h4">' + calon.nama + '</div>' +
              '<div class="text-body-small text-muted">' + calon.timTerakhir + ' · Posisi: ' + (calon.posisi || '-') + '</div>' +
            '</div>' +
          '</div>' +
          '<div class="profile-divider"></div>' +

          '<div class="flex-col-sm">' +
            '<div class="section-heading text-overline">Grade Terpilih</div>' +
            ui.Card({
              accent: true,
              content:
                '<div class="flex-row">' +
                  '<div class="grade-box text-h3">' + infoGrade.kode + '</div>' +
                  '<div class="flex-col-sm">' +
                    '<div class="text-body-semibold">' + infoGrade.judul + '</div>' +
                    '<div class="text-body-small text-muted">' + infoGrade.deskripsi + '</div>' +
                  '</div>' +
                '</div>'
            }) +
          '</div>' +

          '<div class="flex-col-sm">' +
            '<div class="section-heading text-overline">Catatan</div>' +
            '<div class="note-box text-body-small">' + state.catatanTeks.trim() + '</div>' +
          '</div>'
      }) +

      '<div class="flex-end">' +
        ui.Button({ label: 'Perbaiki Grade dan Catatan', variant: 'secondary', size: 'M', id: 'sc04-perbaiki' }) +
        ui.Button({ label: 'Kirim Rekomendasi', variant: 'primary', size: 'L', id: 'sc04-kirim', track: 'SC04 Kirim Rekomendasi' }) +
      '</div>';

    document.getElementById('sc04-perbaiki').addEventListener('click', function () {
      window.Spiritz.navigate('sc04-form', { calonId: calon.id });
    });

    document.getElementById('sc04-kirim').addEventListener('click', function () {
      calon.rekomendasi = {
        grade: infoGrade.kode,
        label: infoGrade.judul,
        catatan: state.catatanTeks.trim()
      };
      ui.Toast.show('Rekomendasi Grade ' + infoGrade.kode + ' berhasil dikirim.');
      window.Spiritz.navigate('sc04-terkirim', { calonId: calon.id });
    });
  }

  // SC04 — Langkah 4: Rekomendasi Terkirim
  function renderTerkirim(container) {
    var ui = window.Spiritz.ui;
    var calon = window.Spiritz.data.calonPemain.find(function (c) { return c.id === state.calonId; }) || window.Spiritz.data.calonPemain[0];
    container.innerHTML = ui.Card({
      className: 'empty-state success-card',
      content:
        '<div class="success-icon text-h2">✓</div>' +
        '<h3 class="text-h4">Rekomendasi berhasil dikirim</h3>' +
        '<p class="text-body-small text-muted">Rekomendasi <strong>Grade ' + (calon.rekomendasi ? calon.rekomendasi.grade : '-') + '</strong> untuk <strong>' + calon.nama + '</strong> telah dikirim dan dapat dilihat langsung oleh pelatih.</p>' +
        '<div class="flex-center">' +
          ui.Button({ label: 'Lihat Rekomendasi yang Dikirim', variant: 'primary', size: 'M', id: 'sc04-lihat-kirim' }) +
          ui.Button({ label: 'Kembali ke Daftar Rekomendasi', variant: 'secondary', size: 'M', id: 'sc04-ke-daftar' }) +
        '</div>'
    });

    document.getElementById('sc04-lihat-kirim').addEventListener('click', function () {
      window.Spiritz.navigate('sc04-form', { calonId: calon.id });
    });
    document.getElementById('sc04-ke-daftar').addEventListener('click', function () {
      window.Spiritz.navigate('sc04-pilih-calon');
    });
  }

  window.Spiritz.pages.sc04 = {
    render: function (container, route, params) {
      if (route === 'sc04-form') renderForm(container, params);
      else if (route === 'sc04-periksa') renderPeriksa(container);
      else if (route === 'sc04-terkirim') renderTerkirim(container);
      else renderPilihCalon(container);
    }
  };
})();
