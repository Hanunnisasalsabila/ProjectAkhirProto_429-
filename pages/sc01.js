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
    tab: 'profil',
    subStat: 'per_laga',
    waktuSimpan: '16.28',
    pesanUpload: '',
    errorUpload: '',
    errorProfil: '',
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
    var ui = window.Spiritz.ui;
    if (params && params.calonId) state.calonId = params.calonId;
    if (params && params.tab) state.tab = params.tab;

    var calon = window.Spiritz.data.calonPemain.find(function (c) { return c.id === state.calonId; }) || window.Spiritz.data.calonPemain[0];
    var cek = cekKelengkapan(calon);

    var kontenTab = '';

    // --- TAB 1: PROFIL ---
    if (state.tab === 'profil') {
      var posisiList = ['Point Guard', 'Shooting Guard', 'Small Forward', 'Power Forward', 'Center'];
      kontenTab =
        (state.errorProfil ? ui.Banner({ message: state.errorProfil, variant: 'error' }) : '') +
        ui.Card({
          title: 'Identitas Calon Pemain',
          subtitle: 'Nama dan Tim Terakhir diisi oleh pelatih. Lengkapi posisi, jenis kelamin, data fisik, dan tes atletik.',
          content:
            '<div class="flex-grid-2">' +
              ui.Input({ label: 'Nama (Diisi pelatih)', value: calon.nama, disabled: true }) +
              ui.Input({ label: 'Tim Terakhir (Diisi pelatih)', value: calon.timTerakhir, disabled: true }) +
            '</div>' +

            '<div class="form-group">' +
              '<label class="form-label text-body-small-semibold">Posisi <span class="req-star">*</span></label>' +
              '<div class="flex-row-wrap">' +
                posisiList.map(function (pos) {
                  return ui.Button({ label: pos, variant: calon.posisi === pos ? 'primary' : 'secondary', size: 'S', attrs: { 'data-sc01-pos': pos } });
                }).join('') +
              '</div>' +
            '</div>' +

            '<div class="form-group">' +
              '<label class="form-label text-body-small-semibold">Jenis Kelamin <span class="req-star">*</span></label>' +
              '<div class="flex-row-wrap">' +
                ['Laki-laki', 'Perempuan'].map(function (jk) {
                  return ui.Button({ label: jk, variant: calon.jenisKelamin === jk ? 'primary' : 'secondary', size: 'S', attrs: { 'data-sc01-jk': jk } });
                }).join('') +
              '</div>' +
            '</div>' +

            '<div class="flex-col">' +
              '<div class="section-heading text-overline">Data Fisik</div>' +
              '<div class="flex-grid-3">' +
                ui.Input({ id: 'sc01-tinggi', label: 'Tinggi Badan', required: true, as: 'unit', unit: 'cm', value: calon.tinggi || '', placeholder: '185' }) +
                ui.Input({ id: 'sc01-berat', label: 'Berat Badan', required: true, as: 'unit', unit: 'kg', value: calon.berat || '', placeholder: '78' }) +
                ui.Input({ id: 'sc01-wingspan', label: 'Wingspan', required: true, as: 'unit', unit: 'cm', value: calon.wingspan || '', placeholder: '190' }) +
              '</div>' +
            '</div>' +

            '<div class="flex-col">' +
              '<div class="section-heading text-overline">Kemampuan Atletik</div>' +
              '<div class="flex-grid-2">' +
                ui.Input({ id: 'sc01-lari', label: 'Kecepatan Lari', required: true, as: 'unit', unit: 'detik', step: '0.1', value: calon.kecepatanLari || '', placeholder: '4.2' }) +
                ui.Input({ id: 'sc01-loncat', label: 'Tinggi Loncatan Maksimal', required: true, as: 'unit', unit: 'cm', value: calon.loncatanMaks || '', placeholder: '70' }) +
              '</div>' +
            '</div>'
        });
    }

    // --- TAB 2: STATISTIK ---
    else if (state.tab === 'statistik') {
      if (state.subStat === 'catat' && state.catatLaga) {
        var cl = state.catatLaga;
        var noKe = (calon.riwayatLaga || []).length + 1;
        var poinLive = utils.hitungPoin(cl);

        kontenTab =
          (cl.error ? ui.Banner({ message: cl.error, variant: 'error' }) : '') +
          ui.Card({
            title: 'Informasi Pertandingan · Pertandingan ke-' + noKe,
            subtitle: 'Dipakai pelatih untuk membaca konteks statistik pertandingan ini.',
            content:
              '<div class="flex-grid-2">' +
                ui.Input({ id: 'cl-tgl', label: 'Tanggal Pertandingan', required: true, type: 'date', value: cl.tanggal }) +
                ui.Input({ id: 'cl-lawan', label: 'Tim Lawan', required: true, placeholder: 'Contoh: Pelita Jaya Muda', value: cl.lawan }) +
              '</div>' +
              '<div class="flex-grid-2">' +
                ui.Input({ id: 'cl-tempat', label: 'Tempat', required: true, placeholder: 'Contoh: GOR Amongrogo', value: cl.tempat }) +
                ui.Input({
                  id: 'cl-jenis',
                  label: 'Kategori',
                  as: 'select',
                  options: ['Liga', 'Turnamen', 'Friendly/Sparring'],
                  value: cl.jenis
                }) +
              '</div>'
          }) +

          '<div class="flex-grid-2">' +
            ui.Card({
              content:
                '<div class="flex-between">' +
                  '<h2 class="card-title text-h4">Pencatatan · ' + calon.nama + '</h2>' +
                  ui.Button({ label: '↶ Undo Terakhir', variant: 'secondary', size: 'S', id: 'cl-undo', disabled: cl.riwayatAksi.length === 0 }) +
                '</div>' +
                '<div class="flex-col-sm">' +
                  '<div class="section-heading text-overline">Serangan</div>' +
                  '<div class="aksi-flex-2">' +
                    ['FG Masuk', 'FG Gagal', '3P Masuk', '3P Gagal', 'FT Masuk', 'FT Gagal', 'Assist'].map(function (k) {
                      return ui.Button({
                        label: k,
                        variant: k.indexOf('Masuk') !== -1 ? 'primary' : 'secondary',
                        size: 'M',
                        attrs: { 'data-cl-aksi': k },
                        track: 'SC01 Catat ' + k
                      });
                    }).join('') +
                  '</div>' +
                '</div>' +
                '<div class="flex-col-sm">' +
                  '<div class="section-heading text-overline">Pertahanan</div>' +
                  '<div class="aksi-flex-3">' +
                    ['Rebound', 'Steal', 'Block'].map(function (k) {
                      return ui.Button({ label: k, variant: 'secondary', size: 'M', attrs: { 'data-cl-aksi': k } });
                    }).join('') +
                  '</div>' +
                '</div>' +
                '<div class="flex-col-sm">' +
                  '<div class="section-heading text-overline">Kesalahan</div>' +
                  ui.Button({ label: 'Turnover', variant: 'secondary', size: 'M', fullWidth: true, attrs: { 'data-cl-aksi': 'Turnover' } }) +
                '</div>'
            }) +

            ui.Card({
              title: 'Statistik Pertandingan Ini',
              subtitle: 'Terhitung otomatis dari kejadian yang diklik.',
              content:
                '<div class="flex-grid-3">' +
                  '<div class="stat-card highlight"><div class="text-caption-semibold text-muted">Point</div><div class="text-h3 text-accent tabular-nums">' + poinLive + '</div></div>' +
                  '<div class="stat-card"><div class="text-caption-semibold text-muted">Assist</div><div class="text-h3 tabular-nums">' + cl.ast + '</div></div>' +
                  '<div class="stat-card"><div class="text-caption-semibold text-muted">Rebound</div><div class="text-h3 tabular-nums">' + cl.reb + '</div></div>' +
                '</div>' +
                '<div class="flex-col-sm">' +
                  '<div class="kv-row text-body-small"><span class="text-muted">FG / FGA (FG%)</span><strong>' + cl.fg + ' / ' + cl.fga + ' (' + utils.formatPersen(cl.fg, cl.fga, 1) + ')</strong></div>' +
                  '<div class="kv-row text-body-small"><span class="text-muted">3P / 3PA (3P%)</span><strong>' + cl.p3 + ' / ' + cl.p3a + ' (' + utils.formatPersen(cl.p3, cl.p3a, 1) + ')</strong></div>' +
                  '<div class="kv-row text-body-small"><span class="text-muted">FT / FTA (FT%)</span><strong>' + cl.ft + ' / ' + cl.fta + ' (' + utils.formatPersen(cl.ft, cl.fta, 1) + ')</strong></div>' +
                  '<div class="kv-row text-body-small"><span class="text-muted">Steal / Block / Turnover</span><strong>' + cl.stl + ' / ' + cl.blk + ' / ' + cl.to + '</strong></div>' +
                '</div>'
            }) +
          '</div>' +

          '<div class="flex-end">' +
            ui.Button({ label: 'Batalkan', variant: 'secondary', size: 'M', id: 'cl-batal' }) +
            ui.Button({ label: 'Simpan Statistik Pertandingan', variant: 'primary', size: 'M', id: 'cl-simpan', track: 'SC01 Simpan Statistik Pertandingan' }) +
          '</div>';
      } else {
        var subTabHtml =
          '<div class="flex-between">' +
            '<div class="flex-row-wrap">' +
              ui.Button({ label: 'Per Pertandingan (' + (calon.riwayatLaga || []).length + ')', variant: state.subStat === 'per_laga' ? 'primary' : 'secondary', size: 'S', attrs: { 'data-substat': 'per_laga' } }) +
              ui.Button({ label: 'Statistik Umum (Dihitung Sistem)', variant: state.subStat === 'umum' ? 'primary' : 'secondary', size: 'S', attrs: { 'data-substat': 'umum' } }) +
            '</div>' +
            ui.Button({ label: '+ Catat Pertandingan ke-' + ((calon.riwayatLaga || []).length + 1), variant: 'primary', size: 'S', id: 'sc01-catat-baru', track: 'SC01 Catat Pertandingan Baru' }) +
          '</div>';

        if (state.subStat === 'per_laga') {
          var laga = calon.riwayatLaga || [];
          kontenTab = subTabHtml + (laga.length === 0
            ? '<div class="empty-state"><h3 class="text-h4">Belum ada pertandingan tercatat (wajib)</h3><p class="text-body-small text-muted">Catat minimal 1 pertandingan calon pemain agar statistik umum dapat dihitung sistem.</p></div>'
            : ui.Table({
                headHtml:
                  '<tr>' +
                    '<th>Pertandingan</th><th class="num">Point</th><th class="num">Assist</th>' +
                    '<th class="num">FG</th><th class="num">FGA</th><th class="num pct-col">FG%</th>' +
                    '<th class="num">3P</th><th class="num">3PA</th><th class="num pct-col">3P%</th>' +
                    '<th class="num">FT</th><th class="num">FTA</th><th class="num pct-col">FT%</th>' +
                    '<th class="num">Rebound</th><th class="num">Steal</th><th class="num">Block</th><th class="num">Turnover</th>' +
                  '</tr>',
                bodyHtml: laga.map(function (g, idx) {
                  return (
                    '<tr>' +
                      '<td><div class="text-body-small-semibold">Pertandingan ke-' + (g.nomorLaga || (idx + 1)) + '</div><div>' + utils.formatTanggal(g.tanggal, true) + ' · ' + g.lawan + '</div><div class="text-caption text-muted">' + g.tempat + ' · ' + g.jenis + '</div></td>' +
                      '<td class="num"><strong>' + utils.hitungPoin(g) + '</strong></td>' +
                      '<td class="num">' + g.ast + '</td>' +
                      '<td class="num">' + g.fg + '</td><td class="num">' + g.fga + '</td><td class="num pct-col">' + utils.formatPersen(g.fg, g.fga, 1) + '</td>' +
                      '<td class="num">' + g.p3 + '</td><td class="num">' + g.p3a + '</td><td class="num pct-col">' + utils.formatPersen(g.p3, g.p3a, 1) + '</td>' +
                      '<td class="num">' + g.ft + '</td><td class="num">' + g.fta + '</td><td class="num pct-col">' + utils.formatPersen(g.ft, g.fta, 1) + '</td>' +
                      '<td class="num">' + g.reb + '</td><td class="num">' + g.stl + '</td><td class="num">' + g.blk + '</td><td class="num">' + g.to + '</td>' +
                    '</tr>'
                  );
                }).join('')
              }));
        } else {
          var stat = utils.hitungStatUmum(calon.riwayatLaga);
          kontenTab = subTabHtml + (stat.jumlahLaga === 0
            ? '<div class="empty-state"><h3 class="text-h4">Belum ada statistik umum</h3><p class="text-body-small text-muted">Catat minimal 1 pertandingan terlebih dahulu.</p></div>'
            : ui.Card({
                title: 'Statistik Umum',
                subtitle: 'Dihitung otomatis oleh sistem dari ' + stat.jumlahLaga + ' pertandingan tercatat.',
                content:
                  '<div class="flex-grid-6">' +
                    '<div class="stat-card highlight"><div class="text-caption-semibold text-muted">PPG</div><div class="text-h3 text-accent tabular-nums">' + utils.formatAngka(stat.ppg, 1) + '</div></div>' +
                    '<div class="stat-card"><div class="text-caption-semibold text-muted">RPG</div><div class="text-h3 tabular-nums">' + utils.formatAngka(stat.rpg, 1) + '</div></div>' +
                    '<div class="stat-card"><div class="text-caption-semibold text-muted">APG</div><div class="text-h3 tabular-nums">' + utils.formatAngka(stat.apg, 1) + '</div></div>' +
                    '<div class="stat-card"><div class="text-caption-semibold text-muted">BPG</div><div class="text-h3 tabular-nums">' + utils.formatAngka(stat.bpg, 1) + '</div></div>' +
                    '<div class="stat-card"><div class="text-caption-semibold text-muted">SPG</div><div class="text-h3 tabular-nums">' + utils.formatAngka(stat.spg, 1) + '</div></div>' +
                    '<div class="stat-card"><div class="text-caption-semibold text-muted">TPG</div><div class="text-h3 tabular-nums">' + utils.formatAngka(stat.tpg, 1) + '</div></div>' +
                  '</div>' +
                  '<div class="flex-grid-3">' +
                    '<div class="stat-card"><div class="text-caption-semibold text-muted">FG%</div><div class="text-h3 tabular-nums">' + utils.formatPersen(stat.fg, stat.fga, 1) + '</div><div class="text-caption text-muted">FG ' + stat.fg + ' / FGA ' + stat.fga + '</div></div>' +
                    '<div class="stat-card"><div class="text-caption-semibold text-muted">3P%</div><div class="text-h3 tabular-nums">' + utils.formatPersen(stat.p3, stat.p3a, 1) + '</div><div class="text-caption text-muted">3P ' + stat.p3 + ' / 3PA ' + stat.p3a + '</div></div>' +
                    '<div class="stat-card"><div class="text-caption-semibold text-muted">FT%</div><div class="text-h3 tabular-nums">' + utils.formatPersen(stat.ft, stat.fta, 1) + '</div><div class="text-caption text-muted">FT ' + stat.ft + ' / FTA ' + stat.fta + '</div></div>' +
                  '</div>'
              }));
        }
      }
    }

    // --- TAB 3: FOTO DAN VIDEO ---
    else {
      var daftarMedia = calon.media || [];
      kontenTab =
        (state.pesanUpload ? ui.Banner({ message: state.pesanUpload, variant: 'success' }) : '') +
        (state.errorUpload ? ui.Banner({ message: state.errorUpload, variant: 'error' }) : '') +
        ui.Card({
          content:
            '<div class="flex-between">' +
              '<div class="card-header-block">' +
                '<div class="flex-row-wrap">' +
                  '<h2 class="card-title text-h4">Foto atau Video</h2>' +
                  ui.Chip({ label: 'Wajib diisi', variant: 'error' }) +
                '</div>' +
                '<p class="card-subtitle text-body-small">Unggah foto atau video aksi calon pemain (maks. 50 MB per file). Bisa memilih lebih dari satu file.</p>' +
              '</div>' +
              '<div class="flex-row-wrap">' +
                ui.Button({
                  as: 'label',
                  variant: 'primary',
                  size: 'M',
                  track: 'SC01 Pilih Foto atau Video',
                  html: 'Pilih Foto atau Video<input id="sc01-file-input" type="file" multiple accept="image/*,video/*" hidden />'
                }) +
                ui.Button({ label: '+ Tambah Media Contoh', variant: 'secondary', size: 'M', id: 'sc01-media-demo', track: 'SC01 Tambah Media Contoh' }) +
              '</div>' +
            '</div>'
        }) +

        (daftarMedia.length === 0
          ? '<div class="empty-state"><h3 class="text-h4">Belum ada file foto atau video</h3><p class="text-body-small text-muted">Unggah minimal 1 foto atau video agar laporan dapat dikirim ke pelatih.</p></div>'
          : '<div class="flex-grid-3">' + daftarMedia.map(function (m) {
              return ui.Card({
                content:
                  '<div class="flex-between">' +
                    '<div class="flex-col-sm flex-1">' +
                      '<div>' + ui.Chip({ label: m.jenis, variant: m.jenis === 'Video' ? 'accent' : 'default' }) + '</div>' +
                      '<div class="text-body-small-semibold break-all">' + m.nama + '</div>' +
                      '<div class="text-caption text-muted">' + m.ukuran + '</div>' +
                    '</div>' +
                    ui.Button({ label: 'Hapus', variant: 'secondary', size: 'S', attrs: { 'data-hapus-media': m.id } }) +
                  '</div>'
              });
            }).join('') + '</div>');
    }

    container.innerHTML =
      '<button type="button" class="page-back text-body-small-semibold" id="sc01-kembali-daftar">‹ Daftar Tugas Pantauan</button>' +

      '<div class="page-header">' +
        '<div class="page-header-copy">' +
          '<h1 class="page-title text-h2">' + calon.nama + '</h1>' +
          '<p class="page-subtitle text-body-small">' + calon.timTerakhir + ' · <span class="text-success">✓ Tersimpan otomatis · ' + state.waktuSimpan + '</span></p>' +
        '</div>' +
        '<div class="page-actions">' +
          ui.Chip({ label: 'Draf · belum dikirim', variant: 'accent' }) +
          ui.Button({ label: 'Periksa Laporan', variant: 'primary', size: 'M', id: 'sc01-periksa', track: 'SC01 Periksa Laporan' }) +
        '</div>' +
      '</div>' +

      '<div class="tabs">' +
        '<button type="button" class="tab-btn text-body-small-semibold ' + (state.tab === 'profil' ? 'active' : '') + '" data-sc01-tab="profil">Profil ' + (cek.profilOk ? '<span class="text-accent">✓</span>' : '') + '</button>' +
        '<button type="button" class="tab-btn text-body-small-semibold ' + (state.tab === 'statistik' ? 'active' : '') + '" data-sc01-tab="statistik">Statistik ' + (cek.statOk ? '<span class="text-accent">✓</span>' : '') + '</button>' +
        '<button type="button" class="tab-btn text-body-small-semibold ' + (state.tab === 'media' ? 'active' : '') + '" data-sc01-tab="media">Foto dan Video ' + (cek.mediaOk ? '<span class="text-accent">✓</span>' : '') + '</button>' +
      '</div>' +

      kontenTab;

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
          ui.Toast.show('Statistik pertandingan berhasil disimpan.');
          renderLaporan(container);
        });
      }
    }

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

  // SC01 — Periksa Laporan Sebelum Dikirim
  function renderPeriksa(container, params) {
    var utils = window.Spiritz.utils;
    var ui = window.Spiritz.ui;
    if (params && params.calonId) state.calonId = params.calonId;
    var calon = window.Spiritz.data.calonPemain.find(function (c) { return c.id === state.calonId; }) || window.Spiritz.data.calonPemain[0];
    var cek = cekKelengkapan(calon);
    var stat = utils.hitungStatUmum(calon.riwayatLaga);

    var kurang = [];
    if (!cek.profilOk) kurang.push('Profil, Data Fisik, dan Kemampuan Atletik');
    if (!cek.statOk) kurang.push('Statistik Pertandingan (minimal 1 pertandingan)');
    if (!cek.mediaOk) kurang.push('Foto atau Video (minimal 1 file)');

    container.innerHTML =
      '<button type="button" class="page-back text-body-small-semibold" id="sc01-kembali-lap">‹ Kembali ke Laporan</button>' +

      '<div class="page-header">' +
        '<div class="page-header-copy">' +
          '<h1 class="page-title text-h2">Periksa Laporan</h1>' +
          '<p class="page-subtitle text-body-small">' + calon.nama + ' · ' + calon.timTerakhir + ' — Pratinjau laporan sebelum dikirim ke pelatih.</p>' +
        '</div>' +
      '</div>' +

      (!cek.semuaOk
        ? ui.Banner({ message: 'Laporan belum bisa dikirim. Lengkapi bagian wajib berikut: <strong>' + kurang.join(', ') + '</strong>.', variant: 'error' })
        : ui.Banner({ message: 'Seluruh bagian wajib sudah lengkap. Periksa kembali lalu klik Kirim Laporan.', variant: 'success' })) +

      ui.Card({
        content:
          '<div class="flex-between">' +
            '<div class="flex-row-wrap">' +
              '<h2 class="card-title text-h4">Profil Calon Pemain</h2>' +
              ui.Chip({ label: cek.profilOk ? 'Lengkap' : 'Belum lengkap', variant: cek.profilOk ? 'accent' : 'error' }) +
            '</div>' +
            ui.Button({ label: 'Perbaiki', variant: 'secondary', size: 'S', attrs: { 'data-perbaiki': 'profil' } }) +
          '</div>' +
          '<div class="flex-grid-2">' +
            '<div class="flex-col-sm">' +
              '<div class="kv-row text-body-small"><span class="text-muted">Posisi / Jenis Kelamin</span><strong>' + (calon.posisi || '-') + ' · ' + (calon.jenisKelamin || '-') + '</strong></div>' +
              '<div class="kv-row text-body-small"><span class="text-muted">Tinggi / Berat / Wingspan</span><strong>' + (calon.tinggi || '-') + ' cm / ' + (calon.berat || '-') + ' kg / ' + (calon.wingspan || '-') + ' cm</strong></div>' +
            '</div>' +
            '<div class="flex-col-sm">' +
              '<div class="kv-row text-body-small"><span class="text-muted">Kecepatan Lari</span><strong>' + (calon.kecepatanLari ? utils.formatAngka(calon.kecepatanLari, 1) + ' detik' : '-') + '</strong></div>' +
              '<div class="kv-row text-body-small"><span class="text-muted">Tinggi Loncatan Maksimal</span><strong>' + (calon.loncatanMaks ? calon.loncatanMaks + ' cm' : '-') + '</strong></div>' +
            '</div>' +
          '</div>'
      }) +

      ui.Card({
        content:
          '<div class="flex-between">' +
            '<div class="flex-row-wrap">' +
              '<h2 class="card-title text-h4">Statistik Umum &amp; Pertandingan</h2>' +
              ui.Chip({ label: cek.statOk ? stat.jumlahLaga + ' laga' : 'Belum ada pertandingan', variant: cek.statOk ? 'accent' : 'error' }) +
            '</div>' +
            ui.Button({ label: 'Perbaiki', variant: 'secondary', size: 'S', attrs: { 'data-perbaiki': 'statistik' } }) +
          '</div>' +
          (cek.statOk
            ? '<div class="flex-grid-6">' +
                '<div class="stat-card highlight"><div class="text-caption-semibold text-muted">PPG</div><div class="text-h3 text-accent tabular-nums">' + utils.formatAngka(stat.ppg, 1) + '</div></div>' +
                '<div class="stat-card"><div class="text-caption-semibold text-muted">RPG</div><div class="text-h3 tabular-nums">' + utils.formatAngka(stat.rpg, 1) + '</div></div>' +
                '<div class="stat-card"><div class="text-caption-semibold text-muted">APG</div><div class="text-h3 tabular-nums">' + utils.formatAngka(stat.apg, 1) + '</div></div>' +
                '<div class="stat-card"><div class="text-caption-semibold text-muted">FG%</div><div class="text-h3 tabular-nums">' + utils.formatPersen(stat.fg, stat.fga, 1) + '</div></div>' +
                '<div class="stat-card"><div class="text-caption-semibold text-muted">3P%</div><div class="text-h3 tabular-nums">' + utils.formatPersen(stat.p3, stat.p3a, 1) + '</div></div>' +
                '<div class="stat-card"><div class="text-caption-semibold text-muted">FT%</div><div class="text-h3 tabular-nums">' + utils.formatPersen(stat.ft, stat.fta, 1) + '</div></div>' +
              '</div>'
            : '<div class="text-body-small text-muted">Belum ada statistik pertandingan yang dicatat.</div>')
      }) +

      ui.Card({
        content:
          '<div class="flex-between">' +
            '<div class="flex-row-wrap">' +
              '<h2 class="card-title text-h4">Foto atau Video</h2>' +
              ui.Chip({ label: cek.mediaOk ? calon.media.length + ' file' : 'Belum diisi', variant: cek.mediaOk ? 'accent' : 'error' }) +
            '</div>' +
            ui.Button({ label: 'Perbaiki', variant: 'secondary', size: 'S', attrs: { 'data-perbaiki': 'media' } }) +
          '</div>' +
          (cek.mediaOk
            ? '<div class="flex-row-wrap">' + calon.media.map(function (m) {
                return ui.Chip({ label: m.jenis + ': ' + m.nama, variant: 'default' });
              }).join('') + '</div>'
            : '<div class="text-body-small text-muted">Belum ada foto atau video yang diunggah.</div>')
      }) +

      '<div class="flex-end">' +
        ui.Button({ label: 'Kembali', variant: 'secondary', size: 'M', id: 'sc01-periksa-batal' }) +
        ui.Button({ label: 'Kirim Laporan', variant: 'primary', size: 'L', id: 'sc01-kirim', disabled: !cek.semuaOk, track: 'SC01 Kirim Laporan' }) +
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
      ui.Toast.show('Laporan untuk ' + calon.nama + ' berhasil dikirim.');
      window.Spiritz.navigate('sc01-terkirim', { calonId: calon.id });
    });
  }

  // SC01 — Laporan Terkirim
  function renderTerkirim(container) {
    var ui = window.Spiritz.ui;
    var calon = window.Spiritz.data.calonPemain.find(function (c) { return c.id === state.calonId; }) || window.Spiritz.data.calonPemain[0];
    container.innerHTML = ui.Card({
      className: 'empty-state success-card',
      content:
        '<div class="success-icon text-h2">✓</div>' +
        '<h3 class="text-h4">Laporan berhasil dikirim</h3>' +
        '<p class="text-body-small text-muted">Laporan pemantauan untuk <strong>' + calon.nama + '</strong> (' + calon.timTerakhir + ') sudah terkirim ke pelatih dan siap dibandingkan atau diberi rekomendasi.</p>' +
        '<div class="flex-center">' +
          ui.Button({ label: 'Bandingkan Calon Pemain', variant: 'primary', size: 'M', id: 'sc01-ke-sc03' }) +
          ui.Button({ label: 'Beri Rekomendasi', variant: 'secondary', size: 'M', id: 'sc01-ke-sc04' }) +
          ui.Button({ label: 'Kembali ke Daftar Tugas', variant: 'secondary', size: 'M', id: 'sc01-ke-sc02' }) +
        '</div>'
    });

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
