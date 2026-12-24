/* =========================================================
   HALAMAN SC01 — BUAT & KIRIM LAPORAN CALON PEMAIN (3 TAB)
   Mengacu pada board Skeleton SC01 versi Tab:
   Tab Profil, Tab Statistik (Per Pertandingan + Catat ala ST01 + Statistik Umum),
   Tab Foto & Video, serta Periksa Laporan & Laporan Terkirim.
   ========================================================= */

window.Spiritz = window.Spiritz || {};
window.Spiritz.pages = window.Spiritz.pages || {};

(function () {
  var state = {
    calonId: 'c6',
    tab: 'profil',         // 'profil' | 'statistik' | 'media'
    subStat: 'per_laga',   // 'per_laga' | 'umum' | 'catat'
    waktuSimpan: '16.28',
    pesanUpload: '',
    errorUpload: '',
    errorProfil: '',
    // State pencatatan pertandingan calon pemain (gaya ST01)
    catatLaga: null
  };

  function perbaruiWaktuSimpan() {
    var d = new Date();
    state.waktuSimpan = String(d.getHours()).padStart(2, '0') + '.' + String(d.getMinutes()).padStart(2, '0');
  }

  function mulaiCatatBaru() {
    state.catatLaga = {
      tanggal: new Date().toISOString().slice(0, 10),
      lawan: '',
      tempat: '',
      jenis: 'Liga',
      fg: 0, fga: 0, p3: 0, p3a: 0, ft: 0, fta: 0,
      ast: 0, reb: 0, stl: 0, blk: 0, to: 0,
      riwayatAksi: [],
      error: ''
    };
  }

  // Cek kelengkapan 3 bagian wajib sebelum laporan bisa dikirim
  function cekKelengkapan(c) {
    var profilOk = Boolean(
      c.posisi && c.jenisKelamin &&
      c.tinggi > 0 && c.berat > 0 && c.wingspan > 0 &&
      c.kecepatanLari > 0 && c.loncatanMaks > 0
    );
    var statOk = (c.riwayatLaga || []).length > 0;
    var mediaOk = (c.media || []).length > 0;
    return {
      profilOk: profilOk,
      statOk: statOk,
      mediaOk: mediaOk,
      semuaOk: profilOk && statOk && mediaOk
    };
  }

  function renderLaporan(container, params) {
    var utils = window.Spiritz.utils;
    if (params && params.calonId) state.calonId = params.calonId;
    if (params && params.tab) state.tab = params.tab;

    var calon = window.Spiritz.data.calonPemain.find(function (c) { return c.id === state.calonId; }) || window.Spiritz.data.calonPemain[0];
    var cek = cekKelengkapan(calon);

    var kontenTab = '';

    // --- TAB 1: PROFIL ---
    if (state.tab === 'profil') {
      var posisiList = ['Point Guard', 'Shooting Guard', 'Small Forward', 'Power Forward', 'Center'];
      kontenTab =
        (state.errorProfil ? '<div class="alert alert-error"><span>' + state.errorProfil + '</span></div>' : '') +
        '<div class="card">' +
          '<h2 class="card-title">Identitas Calon Pemain</h2>' +
          '<p class="card-subtitle">Nama dan Tim Terakhir diisi oleh pelatih. Lengkapi posisi, jenis kelamin, data fisik, dan tes atletik.</p>' +

          '<div class="info-grid-2">' +
            '<div class="form-group"><label class="form-label">Nama (Diisi pelatih)</label><input class="input" value="' + calon.nama + '" disabled /></div>' +
            '<div class="form-group"><label class="form-label">Tim Terakhir (Diisi pelatih)</label><input class="input" value="' + calon.timTerakhir + '" disabled /></div>' +
          '</div>' +

          '<div class="form-group" style="margin-bottom:16px">' +
            '<label class="form-label">Posisi <span class="req-star">*</span></label>' +
            '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
              posisiList.map(function (pos) {
                return '<button type="button" class="btn btn-sm ' + (calon.posisi === pos ? 'btn-primary' : 'btn-secondary') + '" data-sc01-pos="' + pos + '">' + pos + '</button>';
              }).join('') +
            '</div>' +
          '</div>' +

          '<div class="form-group" style="margin-bottom:20px">' +
            '<label class="form-label">Jenis Kelamin <span class="req-star">*</span></label>' +
            '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
              ['Laki-laki', 'Perempuan'].map(function (jk) {
                return '<button type="button" class="btn btn-sm ' + (calon.jenisKelamin === jk ? 'btn-primary' : 'btn-secondary') + '" data-sc01-jk="' + jk + '">' + jk + '</button>';
              }).join('') +
            '</div>' +
          '</div>' +

          '<div class="section-heading">Data Fisik</div>' +
          '<div class="info-grid-3" style="margin-bottom:20px">' +
            '<div class="form-group"><label class="form-label" for="sc01-tinggi">Tinggi Badan <span class="req-star">*</span></label><div class="input-unit"><input id="sc01-tinggi" type="number" value="' + (calon.tinggi || '') + '" placeholder="185" /><span>cm</span></div></div>' +
            '<div class="form-group"><label class="form-label" for="sc01-berat">Berat Badan <span class="req-star">*</span></label><div class="input-unit"><input id="sc01-berat" type="number" value="' + (calon.berat || '') + '" placeholder="78" /><span>kg</span></div></div>' +
            '<div class="form-group"><label class="form-label" for="sc01-wingspan">Wingspan <span class="req-star">*</span></label><div class="input-unit"><input id="sc01-wingspan" type="number" value="' + (calon.wingspan || '') + '" placeholder="190" /><span>cm</span></div></div>' +
          '</div>' +

          '<div class="section-heading">Kemampuan Atletik</div>' +
          '<div class="info-grid-2" style="margin-bottom:0">' +
            '<div class="form-group"><label class="form-label" for="sc01-lari">Kecepatan Lari <span class="req-star">*</span></label><div class="input-unit"><input id="sc01-lari" type="number" step="0.1" value="' + (calon.kecepatanLari || '') + '" placeholder="4.2" /><span>detik</span></div></div>' +
            '<div class="form-group"><label class="form-label" for="sc01-loncat">Tinggi Loncatan Maksimal <span class="req-star">*</span></label><div class="input-unit"><input id="sc01-loncat" type="number" value="' + (calon.loncatanMaks || '') + '" placeholder="70" /><span>cm</span></div></div>' +
          '</div>' +
        '</div>';
    }

    // --- TAB 2: STATISTIK ---
    else if (state.tab === 'statistik') {
      if (state.subStat === 'catat' && state.catatLaga) {
        var cl = state.catatLaga;
        var noKe = (calon.riwayatLaga || []).length + 1;
        var poinLive = utils.hitungPoin(cl);

        kontenTab =
          (cl.error ? '<div class="alert alert-error"><span>' + cl.error + '</span></div>' : '') +
          '<div class="card" style="margin-bottom:16px">' +
            '<h2 class="card-title">Informasi Pertandingan · Pertandingan ke-' + noKe + '</h2>' +
            '<p class="card-subtitle">Dipakai pelatih untuk membaca konteks statistik pertandingan ini.</p>' +
            '<div class="info-grid-2" style="margin-bottom:12px">' +
              '<div class="form-group"><label class="form-label" for="cl-tgl">Tanggal Pertandingan <span class="req-star">*</span></label><input id="cl-tgl" type="date" class="input" value="' + cl.tanggal + '" /></div>' +
              '<div class="form-group"><label class="form-label" for="cl-lawan">Tim Lawan <span class="req-star">*</span></label><input id="cl-lawan" type="text" class="input" placeholder="Contoh: Pelita Jaya Muda" value="' + cl.lawan.replace(/"/g, '&quot;') + '" /></div>' +
            '</div>' +
            '<div class="info-grid-2" style="margin-bottom:0">' +
              '<div class="form-group"><label class="form-label" for="cl-tempat">Tempat <span class="req-star">*</span></label><input id="cl-tempat" type="text" class="input" placeholder="Contoh: GOR Amongrogo" value="' + cl.tempat.replace(/"/g, '&quot;') + '" /></div>' +
              '<div class="form-group"><label class="form-label" for="cl-jenis">Kategori</label>' +
                '<select id="cl-jenis" class="select">' +
                  ['Liga', 'Turnamen', 'Friendly/Sparring'].map(function (j) { return '<option value="' + j + '" ' + (cl.jenis === j ? 'selected' : '') + '>' + j + '</option>'; }).join('') +
                '</select>' +
              '</div>' +
            '</div>' +
          '</div>' +

          '<div class="info-grid-2" style="align-items:start">' +
            '<div class="card">' +
              '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px">' +
                '<h2 class="card-title" style="margin:0">Pencatatan · ' + calon.nama + '</h2>' +
                '<button type="button" class="btn btn-secondary btn-sm" id="cl-undo" ' + (cl.riwayatAksi.length === 0 ? 'disabled' : '') + '>↶ Undo Terakhir</button>' +
              '</div>' +
              '<div class="section-heading">Serangan</div>' +
              '<div style="display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin-bottom:14px">' +
                ['FG Masuk', 'FG Gagal', '3P Masuk', '3P Gagal', 'FT Masuk', 'FT Gagal', 'Assist'].map(function (k) {
                  var cls = k.indexOf('Masuk') !== -1 ? 'btn-primary' : 'btn-secondary';
                  return '<button type="button" class="btn ' + cls + '" data-cl-aksi="' + k + '" data-track="SC01 Catat ' + k + '">' + k + '</button>';
                }).join('') +
              '</div>' +
              '<div class="section-heading">Pertahanan</div>' +
              '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:14px">' +
                ['Rebound', 'Steal', 'Block'].map(function (k) {
                  return '<button type="button" class="btn btn-secondary" data-cl-aksi="' + k + '">' + k + '</button>';
                }).join('') +
              '</div>' +
              '<div class="section-heading">Kesalahan</div>' +
              '<button type="button" class="btn btn-danger-soft" style="width:100%" data-cl-aksi="Turnover">Turnover</button>' +
            '</div>' +

            '<div class="card">' +
              '<h2 class="card-title">Statistik Pertandingan Ini</h2>' +
              '<p class="card-subtitle">Terhitung otomatis dari kejadian yang diklik.</p>' +
              '<div class="stat-grid-3" style="margin-bottom:14px">' +
                '<div class="stat-card highlight"><div class="stat-label">Point</div><div class="stat-value accent">' + poinLive + '</div></div>' +
                '<div class="stat-card"><div class="stat-label">Assist</div><div class="stat-value">' + cl.ast + '</div></div>' +
                '<div class="stat-card"><div class="stat-label">Rebound</div><div class="stat-value">' + cl.reb + '</div></div>' +
              '</div>' +
              '<div class="kv-row"><span class="kv-key">FG / FGA (FG%)</span><span class="kv-val">' + cl.fg + ' / ' + cl.fga + ' (' + utils.formatPersen(cl.fg, cl.fga, 1) + ')</span></div>' +
              '<div class="kv-row"><span class="kv-key">3P / 3PA (3P%)</span><span class="kv-val">' + cl.p3 + ' / ' + cl.p3a + ' (' + utils.formatPersen(cl.p3, cl.p3a, 1) + ')</span></div>' +
              '<div class="kv-row"><span class="kv-key">FT / FTA (FT%)</span><span class="kv-val">' + cl.ft + ' / ' + cl.fta + ' (' + utils.formatPersen(cl.ft, cl.fta, 1) + ')</span></div>' +
              '<div class="kv-row"><span class="kv-key">Steal / Block / Turnover</span><span class="kv-val">' + cl.stl + ' / ' + cl.blk + ' / ' + cl.to + '</span></div>' +
            '</div>' +
          '</div>' +

          '<div style="display:flex;justify-content:flex-end;gap:12px">' +
            '<button type="button" class="btn btn-secondary" id="cl-batal">Batalkan</button>' +
            '<button type="button" class="btn btn-primary" id="cl-simpan" data-track="SC01 Simpan Statistik Pertandingan">Simpan Statistik Pertandingan</button>' +
          '</div>';
      } else {
        var subTabHtml =
          '<div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;margin-bottom:16px">' +
            '<div style="display:flex;gap:8px">' +
              '<button type="button" class="btn btn-sm ' + (state.subStat === 'per_laga' ? 'btn-primary' : 'btn-secondary') + '" data-substat="per_laga">Per Pertandingan (' + (calon.riwayatLaga || []).length + ')</button>' +
              '<button type="button" class="btn btn-sm ' + (state.subStat === 'umum' ? 'btn-primary' : 'btn-secondary') + '" data-substat="umum">Statistik Umum (Dihitung Sistem)</button>' +
            '</div>' +
            '<button type="button" class="btn btn-primary btn-sm" id="sc01-catat-baru" data-track="SC01 Catat Pertandingan Baru">+ Catat Pertandingan ke-' + ((calon.riwayatLaga || []).length + 1) + '</button>' +
          '</div>';

        if (state.subStat === 'per_laga') {
          var laga = calon.riwayatLaga || [];
          kontenTab = subTabHtml + (laga.length === 0
            ? '<div class="empty-state"><h3>Belum ada pertandingan tercatat (wajib)</h3><p>Catat minimal 1 pertandingan calon pemain agar statistik umum dapat dihitung sistem.</p></div>'
            : '<div class="table-wrap"><table class="data-table"><thead><tr>' +
                '<th>Pertandingan</th><th class="num">Point</th><th class="num">Assist</th>' +
                '<th class="num">FG</th><th class="num">FGA</th><th class="num pct-col">FG%</th>' +
                '<th class="num">3P</th><th class="num">3PA</th><th class="num pct-col">3P%</th>' +
                '<th class="num">FT</th><th class="num">FTA</th><th class="num pct-col">FT%</th>' +
                '<th class="num">Rebound</th><th class="num">Steal</th><th class="num">Block</th><th class="num">Turnover</th>' +
              '</tr></thead><tbody>' +
              laga.map(function (g, idx) {
                return (
                  '<tr>' +
                    '<td><strong>Pertandingan ke-' + (g.nomorLaga || (idx + 1)) + '</strong><div>' + utils.formatTanggal(g.tanggal, true) + ' · ' + g.lawan + '</div><div style="font-size:12px;color:var(--text-secondary)">' + g.tempat + ' · ' + g.jenis + '</div></td>' +
                    '<td class="num"><strong>' + utils.hitungPoin(g) + '</strong></td>' +
                    '<td class="num">' + g.ast + '</td>' +
                    '<td class="num">' + g.fg + '</td><td class="num">' + g.fga + '</td><td class="num pct-col">' + utils.formatPersen(g.fg, g.fga, 1) + '</td>' +
                    '<td class="num">' + g.p3 + '</td><td class="num">' + g.p3a + '</td><td class="num pct-col">' + utils.formatPersen(g.p3, g.p3a, 1) + '</td>' +
                    '<td class="num">' + g.ft + '</td><td class="num">' + g.fta + '</td><td class="num pct-col">' + utils.formatPersen(g.ft, g.fta, 1) + '</td>' +
                    '<td class="num">' + g.reb + '</td><td class="num">' + g.stl + '</td><td class="num">' + g.blk + '</td><td class="num">' + g.to + '</td>' +
                  '</tr>'
                );
              }).join('') +
              '</tbody></table></div>');
        } else {
          var stat = utils.hitungStatUmum(calon.riwayatLaga);
          kontenTab = subTabHtml + (stat.jumlahLaga === 0
            ? '<div class="empty-state"><h3>Belum ada statistik umum</h3><p>Catat minimal 1 pertandingan terlebih dahulu.</p></div>'
            : '<div class="card">' +
                '<h2 class="card-title">Statistik Umum</h2>' +
                '<p class="card-subtitle">Dihitung otomatis oleh sistem dari ' + stat.jumlahLaga + ' pertandingan tercatat.</p>' +
                '<div class="stat-grid-6" style="margin-bottom:18px">' +
                  '<div class="stat-card highlight"><div class="stat-label">PPG</div><div class="stat-value accent">' + utils.formatAngka(stat.ppg, 1) + '</div></div>' +
                  '<div class="stat-card"><div class="stat-label">RPG</div><div class="stat-value">' + utils.formatAngka(stat.rpg, 1) + '</div></div>' +
                  '<div class="stat-card"><div class="stat-label">APG</div><div class="stat-value">' + utils.formatAngka(stat.apg, 1) + '</div></div>' +
                  '<div class="stat-card"><div class="stat-label">BPG</div><div class="stat-value">' + utils.formatAngka(stat.bpg, 1) + '</div></div>' +
                  '<div class="stat-card"><div class="stat-label">SPG</div><div class="stat-value">' + utils.formatAngka(stat.spg, 1) + '</div></div>' +
                  '<div class="stat-card"><div class="stat-label">TPG</div><div class="stat-value">' + utils.formatAngka(stat.tpg, 1) + '</div></div>' +
                '</div>' +
                '<div class="stat-grid-3">' +
                  '<div class="stat-card"><div class="stat-label">FG%</div><div class="stat-value">' + utils.formatPersen(stat.fg, stat.fga, 1) + '</div><div class="stat-desc">FG ' + stat.fg + ' / FGA ' + stat.fga + '</div></div>' +
                  '<div class="stat-card"><div class="stat-label">3P%</div><div class="stat-value">' + utils.formatPersen(stat.p3, stat.p3a, 1) + '</div><div class="stat-desc">3P ' + stat.p3 + ' / 3PA ' + stat.p3a + '</div></div>' +
                  '<div class="stat-card"><div class="stat-label">FT%</div><div class="stat-value">' + utils.formatPersen(stat.ft, stat.fta, 1) + '</div><div class="stat-desc">FT ' + stat.ft + ' / FTA ' + stat.fta + '</div></div>' +
                '</div>' +
              '</div>');
        }
      }
    }

    // --- TAB 3: FOTO DAN VIDEO ---
    else {
      var daftarMedia = calon.media || [];
      kontenTab =
        (state.pesanUpload ? '<div class="alert alert-success"><span>' + state.pesanUpload + '</span></div>' : '') +
        (state.errorUpload ? '<div class="alert alert-error"><span>' + state.errorUpload + '</span></div>' : '') +
        '<div class="card" style="margin-bottom:16px">' +
          '<div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px">' +
            '<div>' +
              '<h2 class="card-title">Foto atau Video <span class="badge badge-danger" style="margin-left:6px">Wajib diisi</span></h2>' +
              '<p class="card-subtitle" style="margin-bottom:0">Unggah foto atau video aksi calon pemain (maks. 50 MB per file). Bisa memilih lebih dari satu file.</p>' +
            '</div>' +
            '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
              '<label class="btn btn-primary" style="cursor:pointer" data-track="SC01 Pilih Foto atau Video">Pilih Foto atau Video<input id="sc01-file-input" type="file" multiple accept="image/*,video/*" style="display:none" /></label>' +
              '<button type="button" class="btn btn-soft" id="sc01-media-demo" data-track="SC01 Tambah Media Contoh">+ Tambah Media Contoh</button>' +
            '</div>' +
          '</div>' +
        '</div>' +

        (daftarMedia.length === 0
          ? '<div class="empty-state"><h3>Belum ada file foto atau video</h3><p>Unggah minimal 1 foto atau video agar laporan dapat dikirim ke pelatih.</p></div>'
          : '<div class="player-grid">' + daftarMedia.map(function (m) {
              return (
                '<div class="card" style="padding:14px;display:flex;align-items:center;justify-content:space-between;gap:10px">' +
                  '<div>' +
                    '<span class="badge ' + (m.jenis === 'Video' ? 'badge-primary' : 'badge-neutral') + '">' + m.jenis + '</span>' +
                    '<div style="font-weight:600;margin-top:6px;word-break:break-all">' + m.nama + '</div>' +
                    '<div class="helper-text">' + m.ukuran + '</div>' +
                  '</div>' +
                  '<button type="button" class="btn btn-danger-soft btn-sm" data-hapus-media="' + m.id + '">Hapus</button>' +
                '</div>'
              );
            }).join('') + '</div>');
    }

    container.innerHTML =
      '<button type="button" class="page-back" id="sc01-kembali-daftar">‹ Daftar Tugas Pantauan</button>' +

      '<div class="page-header">' +
        '<div>' +
          '<h1 class="page-title">' + calon.nama + '</h1>' +
          '<p class="page-subtitle">' + calon.timTerakhir + ' · <span style="color:var(--success);font-weight:600">✓ Tersimpan otomatis · ' + state.waktuSimpan + '</span></p>' +
        '</div>' +
        '<div class="page-actions">' +
          '<span class="badge badge-warning">Draf · belum dikirim</span>' +
          '<button type="button" class="btn btn-primary" id="sc01-periksa" data-track="SC01 Periksa Laporan">Periksa Laporan</button>' +
        '</div>' +
      '</div>' +

      '<div class="tabs">' +
        '<button type="button" class="tab-btn ' + (state.tab === 'profil' ? 'active' : '') + '" data-sc01-tab="profil">Profil ' + (cek.profilOk ? '<span style="color:var(--success)">✓</span>' : '') + '</button>' +
        '<button type="button" class="tab-btn ' + (state.tab === 'statistik' ? 'active' : '') + '" data-sc01-tab="statistik">Statistik ' + (cek.statOk ? '<span style="color:var(--success)">✓</span>' : '') + '</button>' +
        '<button type="button" class="tab-btn ' + (state.tab === 'media' ? 'active' : '') + '" data-sc01-tab="media">Foto dan Video ' + (cek.mediaOk ? '<span style="color:var(--success)">✓</span>' : '') + '</button>' +
      '</div>' +

      kontenTab;

    // Event navigasi atas & tab
    document.getElementById('sc01-kembali-daftar').addEventListener('click', function () {
      window.Spiritz.navigate('sc02-daftar');
    });
    document.getElementById('sc01-periksa').addEventListener('click', function () {
      window.Spiritz.navigate('sc01-periksa', { calonId: calon.id });
    });

    container.querySelectorAll('[data-sc01-tab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.tab = btn.getAttribute('data-sc01-tab');
        if (state.tab === 'statistik' && state.subStat === 'catat' && !state.catatLaga) {
          state.subStat = 'per_laga';
        }
        renderLaporan(container);
      });
    });

    // Event Tab Profil
    if (state.tab === 'profil') {
      container.querySelectorAll('[data-sc01-pos]').forEach(function (b) {
        b.addEventListener('click', function () {
          calon.posisi = b.getAttribute('data-sc01-pos');
          perbaruiWaktuSimpan();
          renderLaporan(container);
        });
      });
      container.querySelectorAll('[data-sc01-jk]').forEach(function (b) {
        b.addEventListener('click', function () {
          calon.jenisKelamin = b.getAttribute('data-sc01-jk');
          perbaruiWaktuSimpan();
          renderLaporan(container);
        });
      });
      function ikatAngka(idEl, key) {
        var el = document.getElementById(idEl);
        if (!el) return;
        el.addEventListener('change', function (e) {
          var v = Number(e.target.value);
          if (e.target.value !== '' && (isNaN(v) || v <= 0)) {
            state.errorProfil = 'Nilai fisik dan kemampuan atletik harus berupa angka lebih dari 0.';
          } else {
            state.errorProfil = '';
            calon[key] = e.target.value === '' ? null : v;
            perbaruiWaktuSimpan();
          }
          renderLaporan(container);
        });
      }
      ikatAngka('sc01-tinggi', 'tinggi');
      ikatAngka('sc01-berat', 'berat');
      ikatAngka('sc01-wingspan', 'wingspan');
      ikatAngka('sc01-lari', 'kecepatanLari');
      ikatAngka('sc01-loncat', 'loncatanMaks');
    }

    // Event Tab Statistik
    if (state.tab === 'statistik') {
      container.querySelectorAll('[data-substat]').forEach(function (b) {
        b.addEventListener('click', function () {
          state.subStat = b.getAttribute('data-substat');
          renderLaporan(container);
        });
      });

      var btnCatatBaru = document.getElementById('sc01-catat-baru');
      if (btnCatatBaru) {
        btnCatatBaru.addEventListener('click', function () {
          mulaiCatatBaru();
          state.subStat = 'catat';
          renderLaporan(container);
        });
      }

      if (state.subStat === 'catat' && state.catatLaga) {
        document.getElementById('cl-tgl').addEventListener('input', function (e) { state.catatLaga.tanggal = e.target.value; });
        document.getElementById('cl-lawan').addEventListener('input', function (e) { state.catatLaga.lawan = e.target.value; });
        document.getElementById('cl-tempat').addEventListener('input', function (e) { state.catatLaga.tempat = e.target.value; });
        document.getElementById('cl-jenis').addEventListener('change', function (e) { state.catatLaga.jenis = e.target.value; });

        container.querySelectorAll('[data-cl-aksi]').forEach(function (b) {
          b.addEventListener('click', function () {
            var kj = b.getAttribute('data-cl-aksi');
            var c = state.catatLaga;
            c.riwayatAksi.push(kj);
            if (kj === 'FG Masuk') { c.fg++; c.fga++; }
            else if (kj === 'FG Gagal') { c.fga++; }
            else if (kj === '3P Masuk') { c.fg++; c.fga++; c.p3++; c.p3a++; }
            else if (kj === '3P Gagal') { c.fga++; c.p3a++; }
            else if (kj === 'FT Masuk') { c.ft++; c.fta++; }
            else if (kj === 'FT Gagal') { c.fta++; }
            else if (kj === 'Assist') c.ast++;
            else if (kj === 'Rebound') c.reb++;
            else if (kj === 'Steal') c.stl++;
            else if (kj === 'Block') c.blk++;
            else if (kj === 'Turnover') c.to++;
            renderLaporan(container);
          });
        });

        document.getElementById('cl-undo').addEventListener('click', function () {
          var c = state.catatLaga;
          var kj = c.riwayatAksi.pop();
          if (!kj) return;
          if (kj === 'FG Masuk') { c.fg--; c.fga--; }
          else if (kj === 'FG Gagal') { c.fga--; }
          else if (kj === '3P Masuk') { c.fg--; c.fga--; c.p3--; c.p3a--; }
          else if (kj === '3P Gagal') { c.fga--; c.p3a--; }
          else if (kj === 'FT Masuk') { c.ft--; c.fta--; }
          else if (kj === 'FT Gagal') { c.fta--; }
          else if (kj === 'Assist') c.ast--;
          else if (kj === 'Rebound') c.reb--;
          else if (kj === 'Steal') c.stl--;
          else if (kj === 'Block') c.blk--;
          else if (kj === 'Turnover') c.to--;
          renderLaporan(container);
        });

        document.getElementById('cl-batal').addEventListener('click', function () {
          state.catatLaga = null;
          state.subStat = 'per_laga';
          renderLaporan(container);
        });

        document.getElementById('cl-simpan').addEventListener('click', function () {
          var c = state.catatLaga;
          if (!c.tanggal || !c.lawan.trim() || !c.tempat.trim()) {
            c.error = 'Tanggal, Tim Lawan, dan Tempat pertandingan wajib diisi.';
            renderLaporan(container);
            return;
          }
          calon.riwayatLaga = calon.riwayatLaga || [];
          calon.riwayatLaga.unshift({
            nomorLaga: calon.riwayatLaga.length + 1,
            tanggal: c.tanggal,
            lawan: c.lawan.trim(),
            tempat: c.tempat.trim(),
            jenis: c.jenis,
            bermain: true,
            fg: c.fg, fga: c.fga, p3: c.p3, p3a: c.p3a, ft: c.ft, fta: c.fta,
            reb: c.reb, ast: c.ast, stl: c.stl, blk: c.blk, to: c.to
          });
          state.catatLaga = null;
          state.subStat = 'per_laga';
          perbaruiWaktuSimpan();
          renderLaporan(container);
        });
      }
    }

    // Event Tab Foto & Video
    if (state.tab === 'media') {
      var fileInput = document.getElementById('sc01-file-input');
      if (fileInput) {
        fileInput.addEventListener('change', function (e) {
          var files = Array.from(e.target.files || []);
          var gagal = 0;
          var berhasil = 0;
          calon.media = calon.media || [];
          files.forEach(function (f) {
            if (f.size > 50 * 1024 * 1024) {
              gagal += 1;
              return;
            }
            var adalahVideo = f.type.indexOf('video') === 0 || /\.(mp4|mov|webm)$/i.test(f.name);
            var mb = Math.max(0.1, f.size / (1024 * 1024)).toFixed(1).replace('.', ',') + ' MB';
            calon.media.unshift({
              id: 'med_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
              jenis: adalahVideo ? 'Video' : 'Foto',
              nama: f.name,
              ukuran: mb
            });
            berhasil += 1;
          });
          state.errorUpload = gagal > 0 ? gagal + ' file gagal diunggah karena melebihi batas ukuran 50 MB.' : '';
          state.pesanUpload = berhasil > 0 ? berhasil + ' file berhasil diunggah.' : '';
          perbaruiWaktuSimpan();
          renderLaporan(container);
        });
      }

      var btnDemo = document.getElementById('sc01-media-demo');
      if (btnDemo) {
        btnDemo.addEventListener('click', function () {
          calon.media = calon.media || [];
          var depan = calon.nama.split(' ')[0];
          calon.media.unshift(
            { id: 'demo_f_' + Date.now(), jenis: 'Foto', nama: 'Foto_' + depan + '_Aksi.jpg', ukuran: '1,6 MB' },
            { id: 'demo_v_' + (Date.now() + 1), jenis: 'Video', nama: 'Highlight_' + depan + '.mp4', ukuran: '14,8 MB' }
          );
          state.errorUpload = '';
          state.pesanUpload = '2 media contoh (Foto & Video) ditambahkan.';
          perbaruiWaktuSimpan();
          renderLaporan(container);
        });
      }

      container.querySelectorAll('[data-hapus-media]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var mid = btn.getAttribute('data-hapus-media');
          calon.media = (calon.media || []).filter(function (m) { return m.id !== mid; });
          perbaruiWaktuSimpan();
          renderLaporan(container);
        });
      });
    }
  }

  // SC01 — Periksa Laporan Sebelum Dikirim (Skeleton Board 147, 159, 163)
  function renderPeriksa(container, params) {
    var utils = window.Spiritz.utils;
    if (params && params.calonId) state.calonId = params.calonId;
    var calon = window.Spiritz.data.calonPemain.find(function (c) { return c.id === state.calonId; }) || window.Spiritz.data.calonPemain[0];
    var cek = cekKelengkapan(calon);
    var stat = utils.hitungStatUmum(calon.riwayatLaga);

    var kurang = [];
    if (!cek.profilOk) kurang.push('Profil, Data Fisik, dan Kemampuan Atletik');
    if (!cek.statOk) kurang.push('Statistik Pertandingan (minimal 1 pertandingan)');
    if (!cek.mediaOk) kurang.push('Foto atau Video (minimal 1 file)');

    container.innerHTML =
      '<button type="button" class="page-back" id="sc01-kembali-lap">‹ Kembali ke Laporan</button>' +

      '<div class="page-header">' +
        '<div>' +
          '<h1 class="page-title">Periksa Laporan</h1>' +
          '<p class="page-subtitle">' + calon.nama + ' · ' + calon.timTerakhir + ' — Pratinjau laporan sebelum dikirim ke pelatih.</p>' +
        '</div>' +
      '</div>' +

      (!cek.semuaOk
        ? '<div class="alert alert-error"><span>Laporan belum bisa dikirim. Lengkapi bagian wajib berikut: <strong>' + kurang.join(', ') + '</strong>.</span></div>'
        : '<div class="alert alert-success"><span>Seluruh bagian wajib sudah lengkap. Periksa kembali lalu klik Kirim Laporan.</span></div>') +

      // Bagian 1: Profil
      '<div class="card" style="margin-bottom:16px">' +
        '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px">' +
          '<h2 class="card-title" style="margin:0">Profil Calon Pemain ' + (cek.profilOk ? '<span class="badge badge-success">Lengkap</span>' : '<span class="badge badge-danger">Belum lengkap</span>') + '</h2>' +
          '<button type="button" class="btn btn-secondary btn-sm" data-perbaiki="profil">Perbaiki</button>' +
        '</div>' +
        '<div class="info-grid-2" style="margin-bottom:0">' +
          '<div>' +
            '<div class="kv-row"><span class="kv-key">Posisi / Jenis Kelamin</span><span class="kv-val">' + (calon.posisi || '-') + ' · ' + (calon.jenisKelamin || '-') + '</span></div>' +
            '<div class="kv-row"><span class="kv-key">Tinggi / Berat / Wingspan</span><span class="kv-val">' + (calon.tinggi || '-') + ' cm / ' + (calon.berat || '-') + ' kg / ' + (calon.wingspan || '-') + ' cm</span></div>' +
          '</div>' +
          '<div>' +
            '<div class="kv-row"><span class="kv-key">Kecepatan Lari</span><span class="kv-val">' + (calon.kecepatanLari ? utils.formatAngka(calon.kecepatanLari, 1) + ' detik' : '-') + '</span></div>' +
            '<div class="kv-row"><span class="kv-key">Tinggi Loncatan Maksimal</span><span class="kv-val">' + (calon.loncatanMaks ? calon.loncatanMaks + ' cm' : '-') + '</span></div>' +
          '</div>' +
        '</div>' +
      '</div>' +

      // Bagian 2: Statistik
      '<div class="card" style="margin-bottom:16px">' +
        '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px">' +
          '<h2 class="card-title" style="margin:0">Statistik Umum &amp; Pertandingan ' + (cek.statOk ? '<span class="badge badge-success">' + stat.jumlahLaga + ' laga</span>' : '<span class="badge badge-danger">Belum ada pertandingan</span>') + '</h2>' +
          '<button type="button" class="btn btn-secondary btn-sm" data-perbaiki="statistik">Perbaiki</button>' +
        '</div>' +
        (cek.statOk
          ? '<div class="stat-grid-6">' +
              '<div class="stat-card highlight"><div class="stat-label">PPG</div><div class="stat-value accent">' + utils.formatAngka(stat.ppg, 1) + '</div></div>' +
              '<div class="stat-card"><div class="stat-label">RPG</div><div class="stat-value">' + utils.formatAngka(stat.rpg, 1) + '</div></div>' +
              '<div class="stat-card"><div class="stat-label">APG</div><div class="stat-value">' + utils.formatAngka(stat.apg, 1) + '</div></div>' +
              '<div class="stat-card"><div class="stat-label">FG%</div><div class="stat-value">' + utils.formatPersen(stat.fg, stat.fga, 1) + '</div></div>' +
              '<div class="stat-card"><div class="stat-label">3P%</div><div class="stat-value">' + utils.formatPersen(stat.p3, stat.p3a, 1) + '</div></div>' +
              '<div class="stat-card"><div class="stat-label">FT%</div><div class="stat-value">' + utils.formatPersen(stat.ft, stat.fta, 1) + '</div></div>' +
            '</div>'
          : '<div class="helper-text">Belum ada statistik pertandingan yang dicatat.</div>') +
      '</div>' +

      // Bagian 3: Foto & Video
      '<div class="card" style="margin-bottom:20px">' +
        '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px">' +
          '<h2 class="card-title" style="margin:0">Foto atau Video ' + (cek.mediaOk ? '<span class="badge badge-success">' + calon.media.length + ' file</span>' : '<span class="badge badge-danger">Belum diisi</span>') + '</h2>' +
          '<button type="button" class="btn btn-secondary btn-sm" data-perbaiki="media">Perbaiki</button>' +
        '</div>' +
        (cek.mediaOk
          ? '<div style="display:flex;gap:8px;flex-wrap:wrap">' + calon.media.map(function (m) {
              return '<span class="badge badge-neutral">' + m.jenis + ': ' + m.nama + '</span>';
            }).join('') + '</div>'
          : '<div class="helper-text">Belum ada foto atau video yang diunggah.</div>') +
      '</div>' +

      '<div style="display:flex;justify-content:flex-end;gap:12px">' +
        '<button type="button" class="btn btn-secondary" id="sc01-periksa-batal">Kembali</button>' +
        '<button type="button" class="btn btn-primary btn-lg" id="sc01-kirim" ' + (cek.semuaOk ? '' : 'disabled') + ' data-track="SC01 Kirim Laporan">Kirim Laporan</button>' +
      '</div>';

    document.getElementById('sc01-kembali-lap').addEventListener('click', function () {
      window.Spiritz.navigate('sc01-laporan', { calonId: calon.id });
    });
    document.getElementById('sc01-periksa-batal').addEventListener('click', function () {
      window.Spiritz.navigate('sc01-laporan', { calonId: calon.id });
    });
    container.querySelectorAll('[data-perbaiki]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        window.Spiritz.navigate('sc01-laporan', { calonId: calon.id, tab: btn.getAttribute('data-perbaiki') });
      });
    });
    document.getElementById('sc01-kirim').addEventListener('click', function () {
      calon.statusLaporan = 'terkirim';
      window.Spiritz.navigate('sc01-terkirim', { calonId: calon.id });
    });
  }

  // SC01 — Laporan Terkirim (Skeleton Board 155)
  function renderTerkirim(container) {
    var calon = window.Spiritz.data.calonPemain.find(function (c) { return c.id === state.calonId; }) || window.Spiritz.data.calonPemain[0];
    container.innerHTML =
      '<div class="card empty-state" style="max-width:620px;margin:32px auto;border-style:solid">' +
        '<div style="width:64px;height:64px;border-radius:50%;background:var(--success-bg);color:var(--success);font-size:28px;font-weight:700;display:flex;align-items:center;justify-content:center;margin:0 auto 16px">✓</div>' +
        '<h3>Laporan berhasil dikirim</h3>' +
        '<p>Laporan pemantauan untuk <strong>' + calon.nama + '</strong> (' + calon.timTerakhir + ') sudah terkirim ke pelatih dan siap dibandingkan atau diberi rekomendasi.</p>' +
        '<div style="display:flex;justify-content:center;gap:10px;flex-wrap:wrap">' +
          '<button type="button" class="btn btn-primary" id="sc01-ke-sc03">Bandingkan Calon Pemain</button>' +
          '<button type="button" class="btn btn-soft" id="sc01-ke-sc04">Beri Rekomendasi</button>' +
          '<button type="button" class="btn btn-secondary" id="sc01-ke-sc02">Kembali ke Daftar Tugas</button>' +
        '</div>' +
      '</div>';

    document.getElementById('sc01-ke-sc03').addEventListener('click', function () {
      window.Spiritz.navigate('sc03-pilih-tim', { calonId: calon.id });
    });
    document.getElementById('sc01-ke-sc04').addEventListener('click', function () {
      window.Spiritz.navigate('sc04-form', { calonId: calon.id });
    });
    document.getElementById('sc01-ke-sc02').addEventListener('click', function () {
      window.Spiritz.navigate('sc02-daftar');
    });
  }

  window.Spiritz.pages.sc01 = {
    render: function (container, route, params) {
      if (route === 'sc01-periksa') renderPeriksa(container, params);
      else if (route === 'sc01-terkirim') renderTerkirim(container, params);
      else renderLaporan(container, params);
    }
  };
})();
