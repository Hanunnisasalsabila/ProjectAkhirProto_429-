/* =========================================================
   HALAMAN PL05 — DAFTAR & DETAIL LAPORAN SCOUT
   Mengacu pada board Skeleton PL05 (Daftar, Detail Laporan,
   Catatan Panjang buka/tutup, Belum Ada Rekomendasi, Filter Media)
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
    catatanTerbuka: false,
    filterMedia: 'Semua',
    halMedia: 1,
    perHalMedia: 6
  };

  // PL05 — Daftar Laporan Scout (hanya yang sudah dikirim scout)
  function renderDaftar(container) {
    var utils = window.Spiritz.utils;
    var daftar = window.Spiritz.data.calonPemain.filter(function (c) {
      return c.statusLaporan === 'terkirim';
    });

    var kata = stateDaftar.cari.trim().toLowerCase();
    if (kata) {
      daftar = daftar.filter(function (c) {
        return c.nama.toLowerCase().indexOf(kata) !== -1 ||
          c.timTerakhir.toLowerCase().indexOf(kata) !== -1;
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

    var daftarHtml = '';
    if (potong.length === 0) {
      daftarHtml =
        '<div class="empty-state">' +
          '<h3>Belum ada laporan scout yang cocok</h3>' +
          '<p>Tidak ditemukan laporan calon pemain sesuai pencarian saat ini.</p>' +
          (stateDaftar.cari ? '<button type="button" class="btn btn-secondary" id="pl05-reset-cari">Atur Ulang Pencarian</button>' : '') +
        '</div>';
    } else {
      daftarHtml = '<div style="display:flex;flex-direction:column;gap:12px">' + potong.map(function (c) {
        var badgeRek = c.rekomendasi
          ? '<span class="badge badge-primary">Grade ' + c.rekomendasi.grade + ' · ' + c.rekomendasi.label + '</span>'
          : '<span class="badge badge-neutral">Belum ada rekomendasi</span>';

        return (
          '<article class="card" style="padding:18px 20px;display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap">' +
            '<div class="player-card-head">' +
              '<div class="avatar">' + utils.buatInisial(c.nama) + '</div>' +
              '<div>' +
                '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">' +
                  '<span class="player-name">' + c.nama + '</span>' +
                  '<span class="badge badge-neutral">' + (c.posisi || 'Belum diisi') + '</span>' +
                  badgeRek +
                '</div>' +
                '<div class="player-meta" style="margin-top:4px">Tim Terakhir: <strong>' + c.timTerakhir + '</strong> · Nama Scout: <strong>' + c.namaScout + '</strong></div>' +
              '</div>' +
            '</div>' +
            '<button type="button" class="btn btn-primary btn-sm" data-buka-laporan="' + c.id + '" data-track="PL05 Lihat Laporan ' + c.nama + '">Lihat Laporan</button>' +
          '</article>'
        );
      }).join('') + '</div>';
    }

    var tombolHal = '';
    for (var i = 1; i <= totalHal; i++) {
      tombolHal += '<button type="button" class="page-btn ' + (i === stateDaftar.halaman ? 'active' : '') + '" data-page="' + i + '">' + i + '</button>';
    }

    container.innerHTML =
      '<div class="page-header">' +
        '<div>' +
          '<h1 class="page-title">Laporan Scout</h1>' +
          '<p class="page-subtitle">Calon pemain yang laporannya sudah dikirim scout, terbaru di atas.</p>' +
        '</div>' +
      '</div>' +

      '<div class="filter-bar">' +
        '<div class="form-group grow">' +
          '<label class="form-label" for="pl05-cari">Cari nama calon pemain</label>' +
          '<input id="pl05-cari" class="input" type="search" placeholder="Cari nama calon pemain" value="' + stateDaftar.cari.replace(/"/g, '&quot;') + '" />' +
        '</div>' +
        '<div class="form-group" style="min-width:200px">' +
          '<label class="form-label" for="pl05-urut">Urutkan</label>' +
          '<select id="pl05-urut" class="select">' +
            '<option value="terbaru" ' + (stateDaftar.urut === 'terbaru' ? 'selected' : '') + '>Laporan terbaru</option>' +
            '<option value="nama-asc" ' + (stateDaftar.urut === 'nama-asc' ? 'selected' : '') + '>Nama (A–Z)</option>' +
          '</select>' +
        '</div>' +
      '</div>' +

      daftarHtml +

      (total > 0 ? (
        '<div class="pagination-bar">' +
          '<div class="pagination-info">Menampilkan ' + (mulai + 1) + '–' + (mulai + potong.length) + ' dari ' + total + ' laporan</div>' +
          '<div class="pagination-controls">' +
            '<button type="button" class="page-btn" id="pl05-prev" ' + (stateDaftar.halaman <= 1 ? 'disabled' : '') + '>‹ Sebelumnya</button>' +
            tombolHal +
            '<button type="button" class="page-btn" id="pl05-next" ' + (stateDaftar.halaman >= totalHal ? 'disabled' : '') + '>Berikutnya ›</button>' +
          '</div>' +
        '</div>'
      ) : '');

    document.getElementById('pl05-cari').addEventListener('input', function (e) {
      stateDaftar.cari = e.target.value;
      stateDaftar.halaman = 1;
      renderDaftar(container);
      var f = document.getElementById('pl05-cari');
      if (f) { f.focus(); f.setSelectionRange(f.value.length, f.value.length); }
    });

    document.getElementById('pl05-urut').addEventListener('change', function (e) {
      stateDaftar.urut = e.target.value;
      stateDaftar.halaman = 1;
      renderDaftar(container);
    });

    var btnReset = document.getElementById('pl05-reset-cari');
    if (btnReset) {
      btnReset.addEventListener('click', function () {
        stateDaftar.cari = '';
        renderDaftar(container);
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
        renderDaftar(container);
      });
    });

    var prevBtn = document.getElementById('pl05-prev');
    if (prevBtn) prevBtn.addEventListener('click', function () {
      if (stateDaftar.halaman > 1) { stateDaftar.halaman -= 1; renderDaftar(container); }
    });
    var nextBtn = document.getElementById('pl05-next');
    if (nextBtn) nextBtn.addEventListener('click', function () {
      if (stateDaftar.halaman < totalHal) { stateDaftar.halaman += 1; renderDaftar(container); }
    });
  }

  // PL05 — Detail Laporan dan Rekomendasi Scout
  function renderDetail(container, params) {
    var utils = window.Spiritz.utils;
    var calon = window.Spiritz.data.calonPemain.find(function (c) {
      return c.id === (params && params.calonId);
    }) || window.Spiritz.data.calonPemain[0];

    var stat = utils.hitungStatUmum(calon.riwayatLaga);

    // Blok Rekomendasi Scout (mendukung catatan panjang buka/tutup & belum ada rekomendasi)
    var blokRekomHtml = '';
    if (!calon.rekomendasi) {
      blokRekomHtml =
        '<div class="card" style="margin-bottom:20px;background:var(--bg-subtle)">' +
          '<div class="section-heading">Rekomendasi Scout</div>' +
          '<div style="font-size:16px;font-weight:700;color:var(--text-primary);margin-bottom:4px">Belum ada rekomendasi</div>' +
          '<div class="helper-text">Scout belum memberikan Grade dan Catatan untuk calon pemain ini.</div>' +
        '</div>';
    } else {
      var catatan = calon.rekomendasi.catatan || '';
      var panjang = catatan.length > 110;
      var teksTampil = (panjang && !stateDetail.catatanTerbuka) ? catatan.slice(0, 110) + '...' : catatan;

      blokRekomHtml =
        '<div class="card" style="margin-bottom:20px;background:var(--primary-soft);border-color:var(--primary-border)">' +
          '<div style="display:flex;align-items:flex-start;gap:18px;flex-wrap:wrap">' +
            '<div style="width:56px;height:56px;border-radius:12px;background:var(--primary);color:#fff;font-size:26px;font-weight:700;display:flex;align-items:center;justify-content:center;flex-shrink:0">' +
              calon.rekomendasi.grade +
            '</div>' +
            '<div style="flex:1;min-width:240px">' +
              '<div class="section-heading" style="color:var(--primary-hover);margin-bottom:4px">Rekomendasi Scout · Grade (A sampai E)</div>' +
              '<div style="font-size:17px;font-weight:700;color:var(--text-primary);margin-bottom:6px">' + calon.rekomendasi.label + '</div>' +
              '<div style="font-size:14px;color:var(--text-secondary)"><strong>Catatan:</strong> ' + teksTampil + '</div>' +
              (panjang
                ? '<button type="button" class="btn btn-ghost btn-sm" id="pl05-toggle-catatan" style="margin-top:6px;padding:0;color:var(--primary-hover)">' +
                    (stateDetail.catatanTerbuka ? 'Tutup catatan ▲' : 'Baca catatan lengkap ▼') +
                  '</button>'
                : '') +
            '</div>' +
          '</div>' +
        '</div>';
    }

    // Tabel pertandingan yang dipantau
    var barisLaga = (calon.riwayatLaga || []).map(function (g) {
      return (
        '<tr>' +
          '<td><strong>' + utils.formatTanggal(g.tanggal, false) + '</strong><div style="color:var(--primary-hover);font-weight:600">' + g.lawan + '</div><div style="font-size:12px;color:var(--text-secondary)">' + g.tempat + ' · ' + g.jenis + '</div></td>' +
          '<td class="num"><strong>' + utils.hitungPoin(g) + '</strong></td>' +
          '<td class="num">' + g.ast + '</td>' +
          '<td class="num">' + g.fg + '</td><td class="num">' + g.fga + '</td><td class="num pct-col">' + utils.formatPersen(g.fg, g.fga, 1) + '</td>' +
          '<td class="num">' + g.p3 + '</td><td class="num">' + g.p3a + '</td><td class="num pct-col">' + utils.formatPersen(g.p3, g.p3a, 1) + '</td>' +
          '<td class="num">' + g.ft + '</td><td class="num">' + g.fta + '</td><td class="num pct-col">' + utils.formatPersen(g.ft, g.fta, 1) + '</td>' +
          '<td class="num">' + g.reb + '</td><td class="num">' + g.stl + '</td><td class="num">' + g.blk + '</td><td class="num">' + g.to + '</td>' +
        '</tr>'
      );
    }).join('');

    // Filter dan paginasi Foto atau Video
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
      ? '<div class="helper-text">Belum ada file foto atau video.</div>'
      : '<div class="player-grid">' + mPotong.map(function (m) {
          return (
            '<div class="card" style="padding:14px;display:flex;align-items:center;justify-content:space-between;gap:10px">' +
              '<div>' +
                '<span class="badge ' + (m.jenis === 'Video' ? 'badge-primary' : 'badge-neutral') + '">' + m.jenis + '</span>' +
                '<div style="font-weight:600;margin-top:6px;word-break:break-all">' + m.nama + '</div>' +
                '<div class="helper-text">' + m.ukuran + '</div>' +
              '</div>' +
              '<button type="button" class="btn btn-secondary btn-sm" data-pratinjau-media="' + m.id + '">Lihat</button>' +
            '</div>'
          );
        }).join('') + '</div>';

    var tombolHalMedia = '';
    for (var i = 1; i <= totalHalMedia; i++) {
      tombolHalMedia += '<button type="button" class="page-btn ' + (i === stateDetail.halMedia ? 'active' : '') + '" data-media-page="' + i + '">' + i + '</button>';
    }

    container.innerHTML =
      '<button type="button" class="page-back" id="pl05-kembali">‹ Kembali ke Daftar Laporan</button>' +

      '<div class="card" style="margin-bottom:20px">' +
        '<div class="page-header" style="margin-bottom:18px">' +
          '<div class="player-card-head">' +
            '<div class="avatar avatar-lg">' + utils.buatInisial(calon.nama) + '</div>' +
            '<div>' +
              '<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">' +
                '<h1 class="page-title" style="font-size:24px">' + calon.nama + '</h1>' +
                '<span class="badge badge-primary">' + (calon.posisi || '-') + '</span>' +
              '</div>' +
              '<p class="page-subtitle">Jenis Kelamin: ' + (calon.jenisKelamin || '-') + ' · Tim Terakhir: <strong>' + calon.timTerakhir + '</strong> · Nama Scout: <strong>' + calon.namaScout + '</strong></p>' +
            '</div>' +
          '</div>' +
          '<button type="button" class="btn btn-primary" id="pl05-ke-pl06" data-track="PL05 Bandingkan dengan Pemain Tim">Bandingkan dengan Pemain Tim</button>' +
        '</div>' +

        '<div class="info-grid-2" style="margin-bottom:0">' +
          '<div class="stat-card">' +
            '<div class="section-heading">Data Fisik</div>' +
            '<div class="kv-row"><span class="kv-key">Tinggi Badan</span><span class="kv-val">' + (calon.tinggi ? calon.tinggi + ' cm' : '-') + '</span></div>' +
            '<div class="kv-row"><span class="kv-key">Berat Badan</span><span class="kv-val">' + (calon.berat ? calon.berat + ' kg' : '-') + '</span></div>' +
            '<div class="kv-row"><span class="kv-key">Wingspan</span><span class="kv-val">' + (calon.wingspan ? calon.wingspan + ' cm' : '-') + '</span></div>' +
          '</div>' +
          '<div class="stat-card">' +
            '<div class="section-heading">Kemampuan Atletik</div>' +
            '<div class="kv-row"><span class="kv-key">Kecepatan Lari</span><span class="kv-val">' + (calon.kecepatanLari ? utils.formatAngka(calon.kecepatanLari, 1) + ' detik' : '-') + '</span></div>' +
            '<div class="kv-row"><span class="kv-key">Tinggi Loncatan Maksimal</span><span class="kv-val">' + (calon.loncatanMaks ? calon.loncatanMaks + ' cm' : '-') + '</span></div>' +
          '</div>' +
        '</div>' +
      '</div>' +

      blokRekomHtml +

      '<div class="card" style="margin-bottom:20px">' +
        '<h2 class="card-title">Statistik Umum</h2>' +
        '<p class="card-subtitle">Jumlah Pertandingan Dimainkan: <strong>' + stat.jumlahLaga + '</strong> (dihitung otomatis dari pertandingan yang dipantau).</p>' +
        '<div class="stat-grid-6" style="margin-bottom:18px">' +
          '<div class="stat-card highlight"><div class="stat-label">PPG</div><div class="stat-value accent">' + utils.formatAngka(stat.ppg, 1) + '</div><div class="stat-desc">Poin/laga</div></div>' +
          '<div class="stat-card"><div class="stat-label">RPG</div><div class="stat-value">' + utils.formatAngka(stat.rpg, 1) + '</div><div class="stat-desc">Rebound/laga</div></div>' +
          '<div class="stat-card"><div class="stat-label">APG</div><div class="stat-value">' + utils.formatAngka(stat.apg, 1) + '</div><div class="stat-desc">Assist/laga</div></div>' +
          '<div class="stat-card"><div class="stat-label">BPG</div><div class="stat-value">' + utils.formatAngka(stat.bpg, 1) + '</div><div class="stat-desc">Block/laga</div></div>' +
          '<div class="stat-card"><div class="stat-label">SPG</div><div class="stat-value">' + utils.formatAngka(stat.spg, 1) + '</div><div class="stat-desc">Steal/laga</div></div>' +
          '<div class="stat-card"><div class="stat-label">TPG</div><div class="stat-value">' + utils.formatAngka(stat.tpg, 1) + '</div><div class="stat-desc">Turnover/laga</div></div>' +
        '</div>' +
        '<div class="stat-grid-3">' +
          '<div class="stat-card"><div class="stat-label">Tembakan Lapangan (FG)</div><div class="stat-value">' + utils.formatPersen(stat.fg, stat.fga, 1) + '</div><div class="stat-desc">FG ' + stat.fg + ' / FGA ' + stat.fga + '</div></div>' +
          '<div class="stat-card"><div class="stat-label">Tembakan 3 Poin (3P)</div><div class="stat-value">' + utils.formatPersen(stat.p3, stat.p3a, 1) + '</div><div class="stat-desc">3P ' + stat.p3 + ' / 3PA ' + stat.p3a + '</div></div>' +
          '<div class="stat-card"><div class="stat-label">Lemparan Bebas (FT)</div><div class="stat-value">' + utils.formatPersen(stat.ft, stat.fta, 1) + '</div><div class="stat-desc">FT ' + stat.ft + ' / FTA ' + stat.fta + '</div></div>' +
        '</div>' +
      '</div>' +

      '<div class="card" style="margin-bottom:20px">' +
        '<h2 class="card-title">Pertandingan yang Dipantau</h2>' +
        '<p class="card-subtitle">Menampilkan ' + (calon.riwayatLaga || []).length + ' pertandingan, terbaru di atas.</p>' +
        '<div class="table-wrap">' +
          '<table class="data-table">' +
            '<thead>' +
              '<tr>' +
                '<th>Informasi Pertandingan</th>' +
                '<th class="num">Point</th><th class="num">Assist</th>' +
                '<th class="num">FG</th><th class="num">FGA</th><th class="num pct-col">FG%</th>' +
                '<th class="num">3P</th><th class="num">3PA</th><th class="num pct-col">3P%</th>' +
                '<th class="num">FT</th><th class="num">FTA</th><th class="num pct-col">FT%</th>' +
                '<th class="num">Rebound</th><th class="num">Steal</th><th class="num">Block</th><th class="num">Turnover</th>' +
              '</tr>' +
            '</thead>' +
            '<tbody>' + barisLaga + '</tbody>' +
          '</table>' +
        '</div>' +
      '</div>' +

      '<div class="card">' +
        '<div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;margin-bottom:16px">' +
          '<h2 class="card-title" style="margin:0">Foto atau Video</h2>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
            '<button type="button" class="btn btn-sm ' + (stateDetail.filterMedia === 'Semua' ? 'btn-primary' : 'btn-secondary') + '" data-filter-media="Semua">Semua (' + semuaMedia.length + ')</button>' +
            '<button type="button" class="btn btn-sm ' + (stateDetail.filterMedia === 'Foto' ? 'btn-primary' : 'btn-secondary') + '" data-filter-media="Foto">Foto (' + jmlFoto + ')</button>' +
            '<button type="button" class="btn btn-sm ' + (stateDetail.filterMedia === 'Video' ? 'btn-primary' : 'btn-secondary') + '" data-filter-media="Video">Video (' + jmlVideo + ')</button>' +
          '</div>' +
        '</div>' +
        mediaHtml +
        (mediaSaring.length > 0 ? (
          '<div class="pagination-bar">' +
            '<div class="pagination-info">Menampilkan ' + (mStart + 1) + '–' + (mStart + mPotong.length) + ' dari ' + mediaSaring.length + ' file.</div>' +
            '<div class="pagination-controls">' +
              '<button type="button" class="page-btn" id="pl05-media-prev" ' + (stateDetail.halMedia <= 1 ? 'disabled' : '') + '>‹ Sebelumnya</button>' +
              tombolHalMedia +
              '<button type="button" class="page-btn" id="pl05-media-next" ' + (stateDetail.halMedia >= totalHalMedia ? 'disabled' : '') + '>Berikutnya ›</button>' +
            '</div>' +
          '</div>'
        ) : '') +
      '</div>';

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
        window.Spiritz.bukaModal(
          '<h3 class="card-title">' + file.nama + '</h3>' +
          '<p class="card-subtitle">' + file.jenis + ' · ' + file.ukuran + ' · Calon: ' + calon.nama + '</p>' +
          '<div style="height:220px;border-radius:12px;background:var(--bg-sidebar);color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px">' +
            '<span class="badge badge-primary">' + file.jenis + ' Pratinjau</span>' +
            '<div style="font-weight:600">' + file.nama + '</div>' +
          '</div>' +
          '<div class="modal-actions"><button type="button" class="btn btn-primary" id="modal-tutup-media">Tutup</button></div>',
          function (box, tutup) {
            box.querySelector('#modal-tutup-media').addEventListener('click', tutup);
          }
        );
      });
    });
  }

  window.Spiritz.pages.pl05 = {
    renderDaftar: renderDaftar,
    renderDetail: renderDetail
  };
})();
