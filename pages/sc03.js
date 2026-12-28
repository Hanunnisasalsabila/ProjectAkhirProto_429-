/* =========================================================
   HALAMAN SC03 — BANDINGKAN CALON PEMAIN (SCOUT)
   Aturan Skeleton SC03: pilih 1 sampai 4 pemain tim
   (maksimal 5 kolom termasuk 1 calon pemain).
   ========================================================= */

window.Spiritz = window.Spiritz || {};
window.Spiritz.pages = window.Spiritz.pages || {};

(function () {
  var state = {
    calonId: 'c1',
    pilihanIds: [],
    halCalon: 1,
    perHalCalon: 6,
    cariTim: '',
    posisiTim: 'Semua'
  };

  var POSISI_LIST = ['Semua', 'Point Guard', 'Shooting Guard', 'Small Forward', 'Power Forward', 'Center'];

  // SC03 — Langkah 1: Pilih Calon Pemain (hanya yang laporannya sudah dikirim)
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
      ? '<div class="empty-state"><h3 class="text-h4">Belum ada calon pemain yang laporannya dikirim</h3><p class="text-body-small text-muted">Selesaikan dan kirim laporan calon pemain di menu Daftar Tugas Pantauan terlebih dahulu.</p></div>'
      : '<div class="flex-col">' + potong.map(function (c) {
          return ui.Card({
            tag: 'article',
            clickable: true,
            content:
              '<div class="flex-between">' +
                '<div class="player-card-head">' +
                  ui.PlayerAvatar(c, { size: 'md' }) +
                  '<div class="flex-col-sm">' +
                    '<div class="text-body-semibold">' + c.nama + '</div>' +
                    '<div class="text-body-small text-muted">' + c.timTerakhir + ' · Posisi: ' + (c.posisi || '-') + '</div>' +
                  '</div>' +
                '</div>' +
                ui.Button({
                  label: 'Bandingkan',
                  variant: 'primary',
                  size: 'S',
                  attrs: { 'data-sc03-calon': c.id },
                  track: 'SC03 Pilih Calon ' + c.nama
                }) +
              '</div>'
          });
        }).join('') + '</div>';

    container.innerHTML =
      '<div class="page-header">' +
        '<div class="page-header-copy">' +
          '<h1 class="page-title text-h2">Bandingkan Calon Pemain</h1>' +
          '<p class="page-subtitle text-body-small">Pilih calon pemain yang akan dibandingkan dengan pemain tim. Hanya calon yang laporannya sudah dikirim yang bisa dipilih.</p>' +
        '</div>' +
      '</div>' +

      '<div class="section-heading text-overline">Calon Pemain</div>' +
      listHtml +

      (total > 0 ? ui.Pagination({
        page: state.halCalon,
        totalPages: totalHal,
        infoText: 'Menampilkan ' + (mulai + 1) + '–' + (mulai + potong.length) + ' dari ' + total + ' calon pemain yang laporannya sudah dikirim',
        prevId: 'sc03-prev',
        nextId: 'sc03-next'
      }) : '');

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
        renderPilihCalon(container);
      });
    });
    var prevBtn = document.getElementById('sc03-prev');
    if (prevBtn) prevBtn.addEventListener('click', function () {
      if (state.halCalon > 1) { state.halCalon -= 1; renderPilihCalon(container); }
    });
    var nextBtn = document.getElementById('sc03-next');
    if (nextBtn) nextBtn.addEventListener('click', function () {
      if (state.halCalon < totalHal) { state.halCalon += 1; renderPilihCalon(container); }
    });
  }

  // SC03 — Langkah 2: Pilih 1 sampai 4 Pemain Tim (maksimal 5 kolom)
  function renderPilihTim(container, params) {
    var utils = window.Spiritz.utils;
    var ui = window.Spiritz.ui;
    if (params && params.calonId && params.calonId !== state.calonId) {
      state.calonId = params.calonId;
      state.pilihanIds = [];
    }

    var calon = window.Spiritz.data.calonPemain.find(function (c) { return c.id === state.calonId; }) || window.Spiritz.data.calonPemain[0];
    var batasPenuh = state.pilihanIds.length >= 4;

    var daftar = window.Spiritz.data.pemainTim.slice();
    var kata = state.cariTim.trim().toLowerCase();
    if (kata) {
      daftar = daftar.filter(function (p) { return p.nama.toLowerCase().indexOf(kata) !== -1; });
    }
    if (state.posisiTim !== 'Semua') {
      daftar = daftar.filter(function (p) { return p.posisi === state.posisiTim; });
    }

    var opsiPos = POSISI_LIST.map(function (pos) {
      return { value: pos, label: pos === 'Semua' ? 'Semua Posisi' : pos };
    });

    var kartuHtml = daftar.map(function (p) {
      var terpilih = state.pilihanIds.indexOf(p.id) !== -1;
      return ui.Card({
        tag: 'article',
        clickable: true,
        className: 'player-card' + (terpilih ? ' is-selected' : ''),
        content:
          '<div class="player-card-head">' +
            ui.PlayerAvatar(p, { size: 'md' }) +
            '<div class="flex-col-sm">' +
              '<div class="text-body-semibold">' + p.nama + '</div>' +
              '<div class="text-body-small text-muted">Posisi: ' + p.posisi + '</div>' +
            '</div>' +
          '</div>' +
          (terpilih
            ? ui.Button({ label: '✓ Dipilih', variant: 'primary', size: 'S', fullWidth: true, attrs: { 'data-toggle-sc03': p.id }, track: 'SC03 Batal Pilih ' + p.nama })
            : ui.Button({ label: 'Pilih untuk dibandingkan', variant: 'secondary', size: 'S', fullWidth: true, disabled: batasPenuh, attrs: { 'data-toggle-sc03': p.id }, track: 'SC03 Pilih ' + p.nama }))
      });
    }).join('');

    var labelTombol = state.pilihanIds.length > 0
      ? 'Bandingkan ' + state.pilihanIds.length + ' Pemain'
      : 'Bandingkan';

    container.innerHTML =
      '<button type="button" class="page-back text-body-small-semibold" id="sc03-ke-calon">‹ Pilih Calon Pemain</button>' +

      '<div class="page-header">' +
        '<div class="page-header-copy">' +
          '<h1 class="page-title text-h2">Pilih Pemain Tim</h1>' +
          '<p class="page-subtitle text-body-small">Pilih 1 sampai 4 pemain tim. Maksimal 5 pemain dibandingkan sekaligus (1 calon dan 4 pemain tim) supaya tabel tetap mudah dibaca.</p>' +
        '</div>' +
        '<div class="page-actions">' +
          ui.Chip({ label: state.pilihanIds.length + ' dari 4 dipilih', variant: 'accent' }) +
          ui.Button({ label: labelTombol, variant: 'primary', size: 'M', id: 'sc03-mulai-banding', disabled: state.pilihanIds.length < 1, track: 'SC03 Bandingkan' }) +
        '</div>' +
      '</div>' +

      ui.Card({
        accent: true,
        content:
          '<div class="player-card-head">' +
            ui.PlayerAvatar(calon, { size: 'md' }) +
            '<div class="flex-col-sm">' +
              '<div>' + ui.Chip({ label: 'Calon pemain yang dibandingkan', variant: 'accent' }) + '</div>' +
              '<div class="text-body-semibold">' + calon.nama + '</div>' +
              '<div class="text-body-small text-muted">' + calon.timTerakhir + ' · Posisi: ' + (calon.posisi || '-') + '</div>' +
            '</div>' +
          '</div>'
      }) +

      (batasPenuh
        ? ui.Banner({ message: 'Batas 4 pemain tim tercapai. Lepas satu pemain untuk memilih pemain lain.', variant: 'accent' })
        : '') +

      '<div class="filter-bar">' +
        ui.Input({ id: 'sc03-cari-tim', label: 'Cari nama pemain tim', type: 'search', placeholder: 'Cari nama pemain tim', value: state.cariTim, grow: true }) +
        ui.Input({ id: 'sc03-pos-tim', label: 'Posisi', as: 'select', options: opsiPos, value: state.posisiTim, fixedWidth: true }) +
      '</div>' +

      '<div class="flex-grid-3">' + kartuHtml + '</div>';

    document.getElementById('sc03-ke-calon').addEventListener('click', function () {
      window.Spiritz.navigate('sc03-pilih-calon');
    });

    document.getElementById('sc03-mulai-banding').addEventListener('click', function () {
      window.Spiritz.navigate('sc03-hasil', { calonId: calon.id });
    });

    document.getElementById('sc03-cari-tim').addEventListener('input', function (e) {
      state.cariTim = e.target.value;
      renderPilihTim(container);
      var f = document.getElementById('sc03-cari-tim');
      if (f) { f.focus(); f.setSelectionRange(f.value.length, f.value.length); }
    });

    document.getElementById('sc03-pos-tim').addEventListener('change', function (e) {
      state.posisiTim = e.target.value;
      renderPilihTim(container);
    });

    container.querySelectorAll('[data-toggle-sc03]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var pid = btn.getAttribute('data-toggle-sc03');
        var idx = state.pilihanIds.indexOf(pid);
        if (idx !== -1) {
          state.pilihanIds.splice(idx, 1);
        } else if (state.pilihanIds.length < 4) {
          state.pilihanIds.push(pid);
        }
        renderPilihTim(container);
      });
    });
  }

  // SC03 — Langkah 3: Hasil Perbandingan (1 Calon + 1–4 Pemain Tim)
  function renderHasil(container) {
    var ui = window.Spiritz.ui;
    var calon = window.Spiritz.data.calonPemain.find(function (c) { return c.id === state.calonId; }) || window.Spiritz.data.calonPemain[0];
    var pembanding = state.pilihanIds.map(function (id) {
      return window.Spiritz.data.pemainTim.find(function (p) { return p.id === id; });
    }).filter(Boolean);

    if (pembanding.length === 0) {
      window.Spiritz.navigate('sc03-pilih-tim', { calonId: calon.id });
      return;
    }

    var daftarKolom = [Object.assign({}, calon, { adalahCalon: true, bisaDikeluarkan: false })].concat(
      pembanding.map(function (p) {
        return Object.assign({}, p, { bisaDikeluarkan: true });
      })
    );

    var adaKosong = daftarKolom.some(function (k) {
      return window.Spiritz.utils.hitungStatUmum(k.riwayatLaga).jumlahLaga === 0;
    });

    container.innerHTML =
      '<button type="button" class="page-back text-body-small-semibold" id="sc03-hasil-kembali">‹ Pilih Pemain Tim</button>' +

      '<div class="page-header">' +
        '<div class="page-header-copy">' +
          '<h1 class="page-title text-h2">Hasil Perbandingan</h1>' +
          '<p class="page-subtitle text-body-small">Profil dan statistik umum 1 calon pemain dan ' + pembanding.length + ' pemain tim yang dipilih.</p>' +
        '</div>' +
        '<div class="page-actions">' +
          ui.Button({ label: 'Lanjut ke Rekomendasi', variant: 'primary', size: 'M', id: 'sc03-ke-rekom', track: 'SC03 Lanjut ke Rekomendasi' }) +
          ui.Button({ label: 'Ubah Pemain Tim', variant: 'secondary', size: 'M', id: 'sc03-ubah-tim' }) +
          ui.Button({ label: 'Kembali ke Bandingkan Calon Pemain', variant: 'secondary', size: 'M', id: 'sc03-ke-awal' }) +
        '</div>' +
      '</div>' +

      (adaKosong ? ui.Banner({ message: 'Sebagian pemain belum memiliki data pertandingan, sehingga kolom statistiknya tampil "-".', variant: 'accent' }) : '') +

      window.Spiritz.renderTabelPerbandingan(daftarKolom, { tampilkanTimTerakhir: true });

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
        state.pilihanIds = state.pilihanIds.filter(function (id) { return id !== pid; });
        if (state.pilihanIds.length === 0) {
          window.Spiritz.navigate('sc03-pilih-tim', { calonId: calon.id });
        } else {
          renderHasil(container);
        }
      });
    });
  }

  window.Spiritz.pages.sc03 = {
    render: function (container, route, params) {
      if (route === 'sc03-pilih-tim') renderPilihTim(container, params);
      else if (route === 'sc03-hasil') renderHasil(container);
      else renderPilihCalon(container);
    }
  };
})();
