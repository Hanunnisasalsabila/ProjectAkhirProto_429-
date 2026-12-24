/* =========================================================
   HALAMAN PL06 — PERBANDINGAN PEMAIN TIM DENGAN CALON PEMAIN
   Aturan Skeleton PL06: pilih 1 sampai 3 pemain tim
   (maksimal 4 kolom termasuk 1 calon pemain).
   ========================================================= */

window.Spiritz = window.Spiritz || {};
window.Spiritz.pages = window.Spiritz.pages || {};

(function () {
  var state = {
    calonId: 'c1',
    pilihanIds: [], // Maksimal 3 pemain tim!
    cari: '',
    posisi: 'Semua',
    halaman: 1,
    perHalaman: 12,
    modeUbah: false
  };

  var POSISI_LIST = ['Semua', 'Point Guard', 'Shooting Guard', 'Small Forward', 'Power Forward', 'Center'];

  // PL06 — Pilih Pemain Pembanding (1–3 pemain tim)
  function renderPilih(container, params) {
    var utils = window.Spiritz.utils;
    if (params && params.calonId && params.calonId !== state.calonId) {
      state.calonId = params.calonId;
      state.pilihanIds = [];
      state.halaman = 1;
      state.modeUbah = false;
    }
    if (params && params.modeUbah !== undefined) {
      state.modeUbah = Boolean(params.modeUbah);
    }

    var calon = window.Spiritz.data.calonPemain.find(function (c) { return c.id === state.calonId; }) || window.Spiritz.data.calonPemain[0];
    var batasPenuh = state.pilihanIds.length >= 3;

    var daftar = window.Spiritz.data.pemainTim.slice();
    var kata = state.cari.trim().toLowerCase();
    if (kata) {
      daftar = daftar.filter(function (p) { return p.nama.toLowerCase().indexOf(kata) !== -1; });
    }
    if (state.posisi !== 'Semua') {
      daftar = daftar.filter(function (p) { return p.posisi === state.posisi; });
    }

    var total = daftar.length;
    var totalHal = Math.max(1, Math.ceil(total / state.perHalaman));
    if (state.halaman > totalHal) state.halaman = totalHal;
    var mulai = (state.halaman - 1) * state.perHalaman;
    var potong = daftar.slice(mulai, mulai + state.perHalaman);

    var opsiPosisi = POSISI_LIST.map(function (pos) {
      return '<option value="' + pos + '" ' + (state.posisi === pos ? 'selected' : '') + '>' + (pos === 'Semua' ? 'Semua Posisi' : pos) + '</option>';
    }).join('');

    var kartuHtml = potong.map(function (p) {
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
            ? '<button type="button" class="btn btn-primary btn-sm" data-toggle-pl06="' + p.id + '" data-track="PL06 Batal Pilih ' + p.nama + '">✓ Dipilih</button>'
            : '<button type="button" class="btn btn-secondary btn-sm" data-toggle-pl06="' + p.id + '" ' + (batasPenuh ? 'disabled' : '') + ' data-track="PL06 Pilih ' + p.nama + '">Pilih untuk dibandingkan</button>') +
        '</article>'
      );
    }).join('');

    var tombolHal = '';
    for (var i = 1; i <= totalHal; i++) {
      tombolHal += '<button type="button" class="page-btn ' + (i === state.halaman ? 'active' : '') + '" data-page="' + i + '">' + i + '</button>';
    }

    container.innerHTML =
      '<button type="button" class="page-back" id="pl06-kembali-laporan">‹ Kembali ke Laporan Scout</button>' +

      '<div class="page-header">' +
        '<div>' +
          '<h1 class="page-title">' + (state.modeUbah ? 'Ubah Pemain Pembanding' : 'Pilih Pemain Pembanding') + '</h1>' +
          '<p class="page-subtitle">Pilih 1 sampai 3 pemain tim untuk dibandingkan dengan calon pemain (maksimal 4 kolom termasuk calon).</p>' +
        '</div>' +
        '<div class="page-actions">' +
          '<span class="badge badge-primary" style="font-size:13px;padding:8px 14px">' + state.pilihanIds.length + ' dari 3 pemain dipilih</span>' +
          '<button type="button" class="btn btn-primary" id="pl06-mulai-banding" ' + (state.pilihanIds.length < 1 ? 'disabled' : '') + ' data-track="PL06 Bandingkan">Bandingkan</button>' +
        '</div>' +
      '</div>' +

      '<div class="card" style="margin-bottom:20px;background:var(--primary-soft);border-color:var(--primary-border);padding:16px 20px">' +
        '<div class="player-card-head">' +
          '<div class="avatar">' + utils.buatInisial(calon.nama) + '</div>' +
          '<div>' +
            '<span class="badge badge-primary" style="margin-bottom:4px">Calon Pemain</span>' +
            '<div class="player-name">' + calon.nama + '</div>' +
            '<div class="player-meta">' + calon.timTerakhir + ' · Posisi: ' + (calon.posisi || '-') + '</div>' +
          '</div>' +
        '</div>' +
      '</div>' +

      (batasPenuh ? '<div class="alert alert-warning"><span>Batas maksimal 3 pemain tim tercapai (4 kolom termasuk calon). Hapus pilihan satu pemain untuk menggantinya.</span></div>' : '') +

      '<div class="filter-bar">' +
        '<div class="form-group grow">' +
          '<label class="form-label" for="pl06-cari">Pemain Tim</label>' +
          '<input id="pl06-cari" class="input" type="search" placeholder="Cari nama pemain tim" value="' + state.cari.replace(/"/g, '&quot;') + '" />' +
        '</div>' +
        '<div class="form-group" style="min-width:190px">' +
          '<label class="form-label" for="pl06-posisi">Posisi</label>' +
          '<select id="pl06-posisi" class="select">' + opsiPosisi + '</select>' +
        '</div>' +
      '</div>' +

      '<div class="player-grid">' + kartuHtml + '</div>' +

      '<div class="pagination-bar">' +
        '<div class="pagination-info">Menampilkan ' + (total === 0 ? 0 : mulai + 1) + '–' + (mulai + potong.length) + ' dari ' + total + ' pemain</div>' +
        '<div class="pagination-controls">' +
          '<button type="button" class="page-btn" id="pl06-prev" ' + (state.halaman <= 1 ? 'disabled' : '') + '>‹ Sebelumnya</button>' +
          tombolHal +
          '<button type="button" class="page-btn" id="pl06-next" ' + (state.halaman >= totalHal ? 'disabled' : '') + '>Berikutnya ›</button>' +
        '</div>' +
      '</div>';

    document.getElementById('pl06-kembali-laporan').addEventListener('click', function () {
      window.Spiritz.navigate('pl05-detail', { calonId: calon.id });
    });

    document.getElementById('pl06-mulai-banding').addEventListener('click', function () {
      window.Spiritz.navigate('pl06-hasil', { calonId: calon.id });
    });

    document.getElementById('pl06-cari').addEventListener('input', function (e) {
      state.cari = e.target.value;
      state.halaman = 1;
      renderPilih(container);
      var f = document.getElementById('pl06-cari');
      if (f) { f.focus(); f.setSelectionRange(f.value.length, f.value.length); }
    });

    document.getElementById('pl06-posisi').addEventListener('change', function (e) {
      state.posisi = e.target.value;
      state.halaman = 1;
      renderPilih(container);
    });

    container.querySelectorAll('[data-toggle-pl06]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var pid = btn.getAttribute('data-toggle-pl06');
        var idx = state.pilihanIds.indexOf(pid);
        if (idx !== -1) {
          state.pilihanIds.splice(idx, 1);
        } else if (state.pilihanIds.length < 3) {
          state.pilihanIds.push(pid);
        }
        renderPilih(container);
      });
    });

    container.querySelectorAll('[data-page]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.halaman = parseInt(btn.getAttribute('data-page'), 10);
        renderPilih(container);
      });
    });

    document.getElementById('pl06-prev').addEventListener('click', function () {
      if (state.halaman > 1) { state.halaman -= 1; renderPilih(container); }
    });
    document.getElementById('pl06-next').addEventListener('click', function () {
      if (state.halaman < totalHal) { state.halaman += 1; renderPilih(container); }
    });
  }

  // PL06 — Hasil Perbandingan Pemain dengan Calon Pemain
  function renderHasil(container) {
    var calon = window.Spiritz.data.calonPemain.find(function (c) { return c.id === state.calonId; }) || window.Spiritz.data.calonPemain[0];
    var pembanding = state.pilihanIds.map(function (id) {
      return window.Spiritz.data.pemainTim.find(function (p) { return p.id === id; });
    }).filter(Boolean);

    if (pembanding.length === 0) {
      window.Spiritz.navigate('pl06-pilih', { calonId: calon.id });
      return;
    }

    var daftarKolom = [Object.assign({}, calon, { adalahCalon: true, bisaDikeluarkan: false })].concat(
      pembanding.map(function (p) {
        return Object.assign({}, p, { bisaDikeluarkan: true });
      })
    );

    var adaKosong = daftarKolom.some(function (k) { return !k.riwayatLaga || k.riwayatLaga.length === 0; });

    container.innerHTML =
      '<button type="button" class="page-back" id="pl06-hasil-kembali">‹ Kembali ke Laporan Scout</button>' +

      '<div class="page-header">' +
        '<div>' +
          '<h1 class="page-title">Perbandingan Pemain dengan Calon Pemain</h1>' +
          '<p class="page-subtitle">Profil dan statistik umum 1 calon pemain dan ' + pembanding.length + ' pemain tim yang dipilih.</p>' +
        '</div>' +
        '<div class="page-actions">' +
          '<button type="button" class="btn btn-secondary" id="pl06-ubah-pembanding" data-track="PL06 Ubah Pemain Pembanding">Ubah Pemain Pembanding</button>' +
        '</div>' +
      '</div>' +

      (adaKosong ? '<div class="alert alert-warning"><span>Sebagian pemain belum memiliki data pertandingan, sehingga kolom statistiknya tampil "-".</span></div>' : '') +

      window.Spiritz.renderTabelPerbandingan(daftarKolom, { tampilkanTimTerakhir: true });

    document.getElementById('pl06-hasil-kembali').addEventListener('click', function () {
      window.Spiritz.navigate('pl05-detail', { calonId: calon.id });
    });

    document.getElementById('pl06-ubah-pembanding').addEventListener('click', function () {
      window.Spiritz.navigate('pl06-pilih', { calonId: calon.id, modeUbah: true });
    });

    container.querySelectorAll('[data-keluarkan]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var pid = btn.getAttribute('data-keluarkan');
        state.pilihanIds = state.pilihanIds.filter(function (id) { return id !== pid; });
        if (state.pilihanIds.length === 0) {
          window.Spiritz.navigate('pl06-pilih', { calonId: calon.id, modeUbah: true });
        } else {
          renderHasil(container);
        }
      });
    });
  }

  window.Spiritz.pages.pl06 = {
    renderPilih: renderPilih,
    renderHasil: renderHasil
  };
})();
