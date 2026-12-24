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
    pilihanIds: [], // Maksimal 4 pemain tim!
    halCalon: 1,
    perHalCalon: 6,
    cariTim: '',
    posisiTim: 'Semua'
  };

  var POSISI_LIST = ['Semua', 'Point Guard', 'Shooting Guard', 'Small Forward', 'Power Forward', 'Center'];

  // SC03 — Langkah 1: Pilih Calon Pemain (hanya yang laporannya sudah dikirim)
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
      ? '<div class="empty-state"><h3>Belum ada calon pemain yang laporannya dikirim</h3><p>Selesaikan dan kirim laporan calon pemain di menu Daftar Tugas Pantauan terlebih dahulu.</p></div>'
      : '<div style="display:flex;flex-direction:column;gap:12px">' + potong.map(function (c) {
          return (
            '<article class="card" style="padding:18px 20px;display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap">' +
              '<div class="player-card-head">' +
                '<div class="avatar">' + utils.buatInisial(c.nama) + '</div>' +
                '<div>' +
                  '<div class="player-name">' + c.nama + '</div>' +
                  '<div class="player-meta">' + c.timTerakhir + ' · Posisi: ' + (c.posisi || '-') + '</div>' +
                '</div>' +
              '</div>' +
              '<button type="button" class="btn btn-primary btn-sm" data-sc03-calon="' + c.id + '" data-track="SC03 Pilih Calon ' + c.nama + '">Bandingkan</button>' +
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
          '<h1 class="page-title">Bandingkan Calon Pemain</h1>' +
          '<p class="page-subtitle">Pilih calon pemain yang akan dibandingkan dengan pemain tim. Hanya calon yang laporannya sudah dikirim yang bisa dipilih.</p>' +
        '</div>' +
      '</div>' +

      '<div class="section-heading">Calon Pemain</div>' +
      listHtml +

      (total > 0 ? (
        '<div class="pagination-bar">' +
          '<div class="pagination-info">Menampilkan ' + (mulai + 1) + '–' + (mulai + potong.length) + ' dari ' + total + ' calon pemain yang laporannya sudah dikirim</div>' +
          '<div class="pagination-controls">' +
            '<button type="button" class="page-btn" id="sc03-prev" ' + (state.halCalon <= 1 ? 'disabled' : '') + '>‹ Sebelumnya</button>' +
            tombolHal +
            '<button type="button" class="page-btn" id="sc03-next" ' + (state.halCalon >= totalHal ? 'disabled' : '') + '>Berikutnya ›</button>' +
          '</div>' +
        '</div>'
      ) : '');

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
      return '<option value="' + pos + '" ' + (state.posisiTim === pos ? 'selected' : '') + '>' + (pos === 'Semua' ? 'Semua Posisi' : pos) + '</option>';
    }).join('');

    var kartuHtml = daftar.map(function (p) {
      var terpilih = state.pilihanIds.indexOf(p.id) !== -1;
      return (
        '<article class="player-card ' + (terpilih ? 'is-selected' : '') + '">' +
          '<div class="player-card-head">' +
            '<div class="avatar">' + utils.buatInisial(p.nama) + '</div>' +
            '<div>' +
              '<div class="player-name">' + p.nama + '</div>' +
              '<div class="player-meta">Posisi: ' + p.posisi + '</div>' +
            '</div>' +
          '</div>' +
          (terpilih
            ? '<button type="button" class="btn btn-primary btn-sm" data-toggle-sc03="' + p.id + '" data-track="SC03 Batal Pilih ' + p.nama + '">✓ Dipilih</button>'
            : '<button type="button" class="btn btn-secondary btn-sm" data-toggle-sc03="' + p.id + '" ' + (batasPenuh ? 'disabled' : '') + ' data-track="SC03 Pilih ' + p.nama + '">Pilih untuk dibandingkan</button>') +
        '</article>'
      );
    }).join('');

    var labelTombol = state.pilihanIds.length > 0
      ? 'Bandingkan ' + state.pilihanIds.length + ' Pemain'
      : 'Bandingkan';

    container.innerHTML =
      '<button type="button" class="page-back" id="sc03-ke-calon">‹ Pilih Calon Pemain</button>' +

      '<div class="page-header">' +
        '<div>' +
          '<h1 class="page-title">Pilih Pemain Tim</h1>' +
          '<p class="page-subtitle">Pilih 1 sampai 4 pemain tim. Maksimal 5 pemain dibandingkan sekaligus (1 calon dan 4 pemain tim) supaya tabel tetap mudah dibaca.</p>' +
        '</div>' +
        '<div class="page-actions">' +
          '<span class="badge badge-primary" style="font-size:13px;padding:8px 14px">' + state.pilihanIds.length + ' dari 4 dipilih</span>' +
          '<button type="button" class="btn btn-primary" id="sc03-mulai-banding" ' + (state.pilihanIds.length < 1 ? 'disabled' : '') + ' data-track="SC03 Bandingkan">' + labelTombol + '</button>' +
        '</div>' +
      '</div>' +

      '<div class="card" style="margin-bottom:16px;background:var(--primary-soft);border-color:var(--primary-border);padding:16px 20px">' +
        '<div class="player-card-head">' +
          '<div class="avatar">' + utils.buatInisial(calon.nama) + '</div>' +
          '<div>' +
            '<span class="badge badge-primary" style="margin-bottom:4px">Calon pemain yang dibandingkan</span>' +
            '<div class="player-name">' + calon.nama + '</div>' +
            '<div class="player-meta">' + calon.timTerakhir + ' · Posisi: ' + (calon.posisi || '-') + '</div>' +
          '</div>' +
        '</div>' +
      '</div>' +

      (batasPenuh
        ? '<div class="alert alert-warning"><span><strong>Batas 4 pemain tim tercapai.</strong> Lepas satu pemain untuk memilih pemain lain.</span></div>'
        : '') +

      '<div class="filter-bar">' +
        '<div class="form-group grow">' +
          '<label class="form-label" for="sc03-cari-tim">Cari nama pemain tim</label>' +
          '<input id="sc03-cari-tim" class="input" type="search" placeholder="Cari nama pemain tim" value="' + state.cariTim.replace(/"/g, '&quot;') + '" />' +
        '</div>' +
        '<div class="form-group" style="min-width:190px">' +
          '<label class="form-label" for="sc03-pos-tim">Posisi</label>' +
          '<select id="sc03-pos-tim" class="select">' + opsiPos + '</select>' +
        '</div>' +
      '</div>' +

      '<div class="player-grid">' + kartuHtml + '</div>';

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

    var adaKosong = daftarKolom.some(function (k) { return !k.riwayatLaga || k.riwayatLaga.length === 0; });

    container.innerHTML =
      '<button type="button" class="page-back" id="sc03-hasil-kembali">‹ Pilih Pemain Tim</button>' +

      '<div class="page-header">' +
        '<div>' +
          '<h1 class="page-title">Hasil Perbandingan</h1>' +
          '<p class="page-subtitle">Profil dan statistik umum 1 calon pemain dan ' + pembanding.length + ' pemain tim yang dipilih.</p>' +
        '</div>' +
        '<div class="page-actions">' +
          '<button type="button" class="btn btn-primary" id="sc03-ke-rekom" data-track="SC03 Lanjut ke Rekomendasi">Lanjut ke Rekomendasi</button>' +
          '<button type="button" class="btn btn-secondary" id="sc03-ubah-tim">Ubah Pemain Tim</button>' +
          '<button type="button" class="btn btn-ghost" id="sc03-ke-awal">Kembali ke Bandingkan Calon Pemain</button>' +
        '</div>' +
      '</div>' +

      (adaKosong ? '<div class="alert alert-warning"><span>Sebagian pemain belum memiliki data pertandingan, sehingga kolom statistiknya tampil "-".</span></div>' : '') +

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
