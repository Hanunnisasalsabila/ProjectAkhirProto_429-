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
    var daftar = window.Spiritz.data.calonPemain.filter(function (c) {
      return c.statusLaporan === 'terkirim';
    });

    var total = daftar.length;
    var totalHal = Math.max(1, Math.ceil(total / state.perHalCalon));
    if (state.halCalon > totalHal) state.halCalon = totalHal;
    var mulai = (state.halCalon - 1) * state.perHalCalon;
    var potong = daftar.slice(mulai, mulai + state.perHalCalon);

    var listHtml = potong.length === 0
      ? '<div class="empty-state"><h3>Belum ada calon pemain yang laporannya dikirim</h3><p>Kirim laporan calon pemain terlebih dahulu agar dapat diberi rekomendasi.</p></div>'
      : '<div style="display:flex;flex-direction:column;gap:12px">' + potong.map(function (c) {
          var sudah = Boolean(c.rekomendasi);
          return (
            '<article class="card" style="padding:18px 20px;display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap">' +
              '<div class="player-card-head">' +
                '<div class="avatar">' + utils.buatInisial(c.nama) + '</div>' +
                '<div>' +
                  '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">' +
                    '<span class="player-name">' + c.nama + '</span>' +
                    (sudah
                      ? '<span class="badge badge-success">Rekomendasi Terkirim · Grade ' + c.rekomendasi.grade + '</span>'
                      : '<span class="badge badge-warning">Belum diberi rekomendasi</span>') +
                  '</div>' +
                  '<div class="player-meta" style="margin-top:4px">' + c.timTerakhir + ' · Posisi: ' + (c.posisi || '-') + '</div>' +
                '</div>' +
              '</div>' +
              '<button type="button" class="btn ' + (sudah ? 'btn-secondary' : 'btn-primary') + ' btn-sm" data-sc04-pilih="' + c.id + '" data-track="SC04 ' + (sudah ? 'Lihat' : 'Beri') + ' Rekomendasi ' + c.nama + '">' +
                (sudah ? 'Lihat Rekomendasi' : 'Beri Rekomendasi') +
              '</button>' +
            '</article>'
          );
        }).join('') + '</div>';

    var tombolHal = '';
    for (var i = 1; i <= totalHal; i++) {
      tombolHal += '<button type="button" class="page-btn ' + (i === state.halCalon ? 'active' : '') + '" data-page="' + i + '">' + i + '</button>';
    }

    container.innerHTML =
      '<div class="page-header">' +
        '<div>' +
          '<h1 class="page-title">Rekomendasi</h1>' +
          '<p class="page-subtitle">Pilih calon pemain yang akan diberi rekomendasi untuk pelatih. Hanya calon yang laporannya sudah dikirim yang bisa dipilih.</p>' +
        '</div>' +
      '</div>' +

      '<div class="section-heading">Calon Pemain</div>' +
      listHtml +

      (total > 0 ? (
        '<div class="pagination-bar">' +
          '<div class="pagination-info">Menampilkan ' + (mulai + 1) + '–' + (mulai + potong.length) + ' dari ' + total + ' calon pemain yang laporannya sudah dikirim</div>' +
          '<div class="pagination-controls">' +
            '<button type="button" class="page-btn" id="sc04-prev" ' + (state.halCalon <= 1 ? 'disabled' : '') + '>‹ Sebelumnya</button>' +
            tombolHal +
            '<button type="button" class="page-btn" id="sc04-next" ' + (state.halCalon >= totalHal ? 'disabled' : '') + '>Berikutnya ›</button>' +
          '</div>' +
        '</div>'
      ) : '');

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
          '<td><strong>Pertandingan ke-' + (g.nomorLaga || (idx + 1)) + '</strong><div style="font-size:12px;color:var(--text-secondary)">' + utils.formatTanggal(g.tanggal, true) + ' · melawan ' + g.lawan + '</div></td>' +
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

    // Bagian bawah: jika rekomendasi sudah dikirim, tampilkan read-only; jika belum, tampilkan form
    var blokRekomendasiHtml = '';
    if (calon.rekomendasi) {
      blokRekomendasiHtml =
        '<div class="card" style="background:var(--primary-soft);border-color:var(--primary-border)">' +
          '<div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;margin-bottom:12px">' +
            '<h2 class="card-title" style="margin:0">Rekomendasi yang Dikirim</h2>' +
            '<span class="badge badge-success">Sudah dikirim ke pelatih</span>' +
          '</div>' +
          '<div style="display:flex;align-items:flex-start;gap:16px">' +
            '<div style="width:52px;height:52px;border-radius:12px;background:var(--primary);color:#fff;font-size:24px;font-weight:700;display:flex;align-items:center;justify-content:center;flex-shrink:0">' + calon.rekomendasi.grade + '</div>' +
            '<div>' +
              '<div style="font-size:17px;font-weight:700;margin-bottom:6px">Grade ' + calon.rekomendasi.grade + ' · ' + calon.rekomendasi.label + '</div>' +
              '<div style="color:var(--text-secondary)"><strong>Catatan:</strong> ' + calon.rekomendasi.catatan + '</div>' +
            '</div>' +
          '</div>' +
        '</div>';
    } else {
      var errGrade = state.errorList.indexOf('grade') !== -1;
      var errCatatan = state.errorList.indexOf('catatan') !== -1;

      var daftarGradeHtml = window.Spiritz.data.gradeRekomendasi.map(function (gr) {
        var terpilih = state.gradePilihan === gr.kode;
        return (
          '<div data-pilih-grade="' + gr.kode + '" data-track="SC04 Pilih Grade ' + gr.kode + '" style="display:flex;align-items:flex-start;gap:12px;padding:12px 14px;border-radius:10px;border:1.5px solid ' + (terpilih ? 'var(--primary)' : 'var(--border-subtle)') + ';background:' + (terpilih ? 'var(--primary-soft)' : 'var(--bg-surface)') + ';cursor:pointer">' +
            '<input type="radio" name="sc04_grade" ' + (terpilih ? 'checked' : '') + ' style="margin-top:4px;accent-color:var(--primary)" />' +
            '<div>' +
              '<div style="font-weight:700;color:var(--text-primary)">Grade ' + gr.kode + ' · ' + gr.judul + '</div>' +
              '<div style="font-size:13px;color:var(--text-secondary)">' + gr.deskripsi + '</div>' +
            '</div>' +
          '</div>'
        );
      }).join('');

      blokRekomendasiHtml =
        '<div class="card">' +
          '<h2 class="card-title">Rekomendasi</h2>' +
          '<p class="card-subtitle">Dibandingkan dengan pemain tim di posisi yang sama (lihat menu Bandingkan Calon Pemain).</p>' +

          (state.errorList.length > 0
            ? '<div class="alert alert-error"><span>Rekomendasi belum lengkap. Pilih Grade dan tulis Catatan alasan terlebih dahulu.</span></div>'
            : '') +

          '<div class="form-group" style="margin-bottom:18px">' +
            '<label class="form-label">Grade <span class="req-star">*</span></label>' +
            '<div style="display:flex;flex-direction:column;gap:8px">' + daftarGradeHtml + '</div>' +
            (errGrade ? '<span class="error-text">Pilih salah satu Grade (A sampai E).</span>' : '') +
          '</div>' +

          '<div class="form-group" style="margin-bottom:20px">' +
            '<label class="form-label" for="sc04-catatan">Catatan <span class="req-star">*</span></label>' +
            '<textarea id="sc04-catatan" class="textarea ' + (errCatatan ? 'is-error' : '') + '" placeholder="Tulis alasan grade yang dipilih (keunggulan, kekurangan, kesiapan trial)...">' + state.catatanTeks + '</textarea>' +
            (errCatatan ? '<span class="error-text">Catatan alasan rekomendasi wajib diisi.</span>' : '') +
          '</div>' +

          '<div style="display:flex;justify-content:flex-end">' +
            '<button type="button" class="btn btn-primary btn-lg" id="sc04-ke-periksa" data-track="SC04 Periksa Rekomendasi">Periksa Rekomendasi</button>' +
          '</div>' +
        '</div>';
    }

    container.innerHTML =
      '<button type="button" class="page-back" id="sc04-kembali-calon">‹ Pilih Calon Pemain</button>' +

      '<div class="page-header">' +
        '<div>' +
          '<h1 class="page-title">' + (calon.rekomendasi ? 'Lihat Rekomendasi' : 'Beri Rekomendasi') + '</h1>' +
          '<p class="page-subtitle">' + calon.nama + ' · ' + calon.timTerakhir + '</p>' +
        '</div>' +
      '</div>' +

      // Pratinjau Laporan Calon Pemain (sama dengan yang dibaca pelatih)
      '<div class="card" style="margin-bottom:20px">' +
        '<h2 class="card-title">Laporan Calon Pemain</h2>' +
        '<p class="card-subtitle">Baca laporan sebelum memberi grade. Isinya sama dengan yang dikirim scout ke pelatih.</p>' +

        '<div class="info-grid-2" style="margin-bottom:18px">' +
          '<div class="stat-card">' +
            '<div class="section-heading">Profil &amp; Data Fisik</div>' +
            '<div class="kv-row"><span class="kv-key">Posisi / Jenis Kelamin</span><span class="kv-val">' + (calon.posisi || '-') + ' · ' + (calon.jenisKelamin || '-') + '</span></div>' +
            '<div class="kv-row"><span class="kv-key">Tinggi / Berat / Wingspan</span><span class="kv-val">' + (calon.tinggi || '-') + ' cm / ' + (calon.berat || '-') + ' kg / ' + (calon.wingspan || '-') + ' cm</span></div>' +
          '</div>' +
          '<div class="stat-card">' +
            '<div class="section-heading">Kemampuan Atletik</div>' +
            '<div class="kv-row"><span class="kv-key">Kecepatan Lari</span><span class="kv-val">' + (calon.kecepatanLari ? utils.formatAngka(calon.kecepatanLari, 1) + ' detik' : '-') + '</span></div>' +
            '<div class="kv-row"><span class="kv-key">Tinggi Loncatan Maksimal</span><span class="kv-val">' + (calon.loncatanMaks ? calon.loncatanMaks + ' cm' : '-') + '</span></div>' +
          '</div>' +
        '</div>' +

        '<div class="section-heading">Statistik Umum (Dihitung Sistem · ' + stat.jumlahLaga + ' Laga)</div>' +
        '<div class="stat-grid-6" style="margin-bottom:18px">' +
          '<div class="stat-card highlight"><div class="stat-label">PPG</div><div class="stat-value accent">' + utils.formatAngka(stat.ppg, 1) + '</div></div>' +
          '<div class="stat-card"><div class="stat-label">RPG</div><div class="stat-value">' + utils.formatAngka(stat.rpg, 1) + '</div></div>' +
          '<div class="stat-card"><div class="stat-label">APG</div><div class="stat-value">' + utils.formatAngka(stat.apg, 1) + '</div></div>' +
          '<div class="stat-card"><div class="stat-label">FG%</div><div class="stat-value">' + utils.formatPersen(stat.fg, stat.fga, 1) + '</div><div class="stat-desc">' + stat.fg + '/' + stat.fga + '</div></div>' +
          '<div class="stat-card"><div class="stat-label">3P%</div><div class="stat-value">' + utils.formatPersen(stat.p3, stat.p3a, 1) + '</div><div class="stat-desc">' + stat.p3 + '/' + stat.p3a + '</div></div>' +
          '<div class="stat-card"><div class="stat-label">FT%</div><div class="stat-value">' + utils.formatPersen(stat.ft, stat.fta, 1) + '</div><div class="stat-desc">' + stat.ft + '/' + stat.fta + '</div></div>' +
        '</div>' +

        '<div class="section-heading">Statistik per Pertandingan</div>' +
        '<div class="table-wrap" style="margin-bottom:18px">' +
          '<table class="data-table">' +
            '<thead><tr><th>Pertandingan</th><th>Tempat dan Kategori</th><th class="num">Point</th><th class="num">Assist</th><th class="num">Rebound</th><th class="num pct-col">FG%</th><th class="num pct-col">3P%</th><th class="num pct-col">FT%</th></tr></thead>' +
            '<tbody>' + barisLaga + '</tbody>' +
          '</table>' +
        '</div>' +

        '<div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:10px">' +
          '<div class="section-heading" style="margin:0">Foto atau Video (' + semuaMedia.length + ')</div>' +
          '<div style="display:flex;gap:6px">' +
            ['Semua', 'Foto', 'Video'].map(function (fm) {
              return '<button type="button" class="btn btn-sm ' + (state.filterMedia === fm ? 'btn-primary' : 'btn-secondary') + '" data-sc04-media="' + fm + '">' + fm + '</button>';
            }).join('') +
          '</div>' +
        '</div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
          mediaSaring.slice(0, 8).map(function (m) {
            return '<span class="badge badge-neutral">' + m.jenis + ': ' + m.nama + '</span>';
          }).join('') +
        '</div>' +
      '</div>' +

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

  // SC04 — Langkah 3: Periksa Rekomendasi (Skeleton Board 191)
  function renderPeriksa(container) {
    var utils = window.Spiritz.utils;
    var calon = window.Spiritz.data.calonPemain.find(function (c) { return c.id === state.calonId; }) || window.Spiritz.data.calonPemain[0];
    var infoGrade = window.Spiritz.data.gradeRekomendasi.find(function (g) { return g.kode === state.gradePilihan; }) || window.Spiritz.data.gradeRekomendasi[1];

    container.innerHTML =
      '<div class="page-header">' +
        '<div>' +
          '<h1 class="page-title">Periksa Rekomendasi</h1>' +
          '<p class="page-subtitle">Periksa grade dan catatan sebelum dikirim. Jika ada yang salah, pilih Perbaiki Grade dan Catatan.</p>' +
        '</div>' +
      '</div>' +

      '<div class="card" style="margin-bottom:20px">' +
        '<div class="player-card-head" style="margin-bottom:18px;padding-bottom:16px;border-bottom:1px solid var(--border-subtle)">' +
          '<div class="avatar avatar-lg">' + utils.buatInisial(calon.nama) + '</div>' +
          '<div>' +
            '<div class="player-name" style="font-size:20px">' + calon.nama + '</div>' +
            '<div class="player-meta">' + calon.timTerakhir + ' · Posisi: ' + (calon.posisi || '-') + '</div>' +
          '</div>' +
        '</div>' +

        '<div class="section-heading">Grade Terpilih</div>' +
        '<div style="display:flex;align-items:center;gap:14px;margin-bottom:18px;padding:14px;border-radius:10px;background:var(--primary-soft);border:1px solid var(--primary-border)">' +
          '<div style="width:46px;height:46px;border-radius:10px;background:var(--primary);color:#fff;font-size:22px;font-weight:700;display:flex;align-items:center;justify-content:center">' + infoGrade.kode + '</div>' +
          '<div><div style="font-weight:700">' + infoGrade.judul + '</div><div class="helper-text">' + infoGrade.deskripsi + '</div></div>' +
        '</div>' +

        '<div class="section-heading">Catatan</div>' +
        '<div style="padding:14px;border-radius:10px;background:var(--bg-subtle);color:var(--text-primary)">' + state.catatanTeks.trim() + '</div>' +
      '</div>' +

      '<div style="display:flex;justify-content:flex-end;gap:12px">' +
        '<button type="button" class="btn btn-secondary" id="sc04-perbaiki">Perbaiki Grade dan Catatan</button>' +
        '<button type="button" class="btn btn-primary btn-lg" id="sc04-kirim" data-track="SC04 Kirim Rekomendasi">Kirim Rekomendasi</button>' +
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
      window.Spiritz.navigate('sc04-terkirim', { calonId: calon.id });
    });
  }

  // SC04 — Langkah 4: Rekomendasi Terkirim (Skeleton Board 196)
  function renderTerkirim(container) {
    var calon = window.Spiritz.data.calonPemain.find(function (c) { return c.id === state.calonId; }) || window.Spiritz.data.calonPemain[0];
    container.innerHTML =
      '<div class="card empty-state" style="max-width:620px;margin:32px auto;border-style:solid">' +
        '<div style="width:64px;height:64px;border-radius:50%;background:var(--success-bg);color:var(--success);font-size:28px;font-weight:700;display:flex;align-items:center;justify-content:center;margin:0 auto 16px">✓</div>' +
        '<h3>Rekomendasi berhasil dikirim</h3>' +
        '<p>Rekomendasi <strong>Grade ' + (calon.rekomendasi ? calon.rekomendasi.grade : '-') + '</strong> untuk <strong>' + calon.nama + '</strong> telah dikirim dan dapat dilihat langsung oleh pelatih.</p>' +
        '<div style="display:flex;justify-content:center;gap:10px;flex-wrap:wrap">' +
          '<button type="button" class="btn btn-primary" id="sc04-lihat-kirim">Lihat Rekomendasi yang Dikirim</button>' +
          '<button type="button" class="btn btn-secondary" id="sc04-ke-daftar">Kembali ke Daftar Rekomendasi</button>' +
        '</div>' +
      '</div>';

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
