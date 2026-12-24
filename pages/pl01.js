/* =========================================================
   HALAMAN PL01 — DAFTAR PEMAIN & PROFIL STATISTIK UMUM
   Mengacu pada board Skeleton PL01 (Daftar, Paginasi, Cari, Profil)
   ========================================================= */

window.Spiritz = window.Spiritz || {};
window.Spiritz.pages = window.Spiritz.pages || {};

(function () {
  var state = {
    cari: '',
    posisi: 'Semua',
    urutkan: 'nama-asc',
    halaman: 1,
    perHalaman: 12
  };

  var POSISI_LIST = ['Semua', 'Point Guard', 'Shooting Guard', 'Small Forward', 'Power Forward', 'Center'];

  // Filter dan urutkan daftar pemain tim
  function ambilPemainTersaring() {
    var daftar = window.Spiritz.data.pemainTim.slice();
    var kata = state.cari.trim().toLowerCase();

    if (kata) {
      daftar = daftar.filter(function (p) {
        return p.nama.toLowerCase().indexOf(kata) !== -1;
      });
    }
    if (state.posisi !== 'Semua') {
      daftar = daftar.filter(function (p) {
        return p.posisi === state.posisi;
      });
    }

    daftar.sort(function (a, b) {
      if (state.urutkan === 'nama-desc') return b.nama.localeCompare(a.nama, 'id');
      if (state.urutkan === 'ppg-desc') {
        var sa = window.Spiritz.utils.hitungStatUmum(a.riwayatLaga).ppg || -1;
        var sb = window.Spiritz.utils.hitungStatUmum(b.riwayatLaga).ppg || -1;
        return sb - sa;
      }
      return a.nama.localeCompare(b.nama, 'id');
    });

    return daftar;
  }

  // Render PL01 - Daftar Pemain
  function renderDaftar(container) {
    var utils = window.Spiritz.utils;
    var hasil = ambilPemainTersaring();
    var total = hasil.length;
    var totalHal = Math.max(1, Math.ceil(total / state.perHalaman));
    if (state.halaman > totalHal) state.halaman = totalHal;

    var mulai = (state.halaman - 1) * state.perHalaman;
    var potong = hasil.slice(mulai, mulai + state.perHalaman);

    var opsiPosisi = POSISI_LIST.map(function (pos) {
      var label = pos === 'Semua' ? 'Semua Posisi' : pos;
      return '<option value="' + pos + '" ' + (state.posisi === pos ? 'selected' : '') + '>' + label + '</option>';
    }).join('');

    var kartuHtml = '';
    if (potong.length === 0) {
      kartuHtml =
        '<div class="empty-state">' +
          '<h3>Pemain tidak ditemukan</h3>' +
          '<p>Tidak ada pemain yang cocok dengan pencarian "' + (state.cari || state.posisi) + '".</p>' +
          '<button type="button" class="btn btn-secondary" id="pl01-reset-filter">Atur Ulang Filter</button>' +
        '</div>';
    } else {
      kartuHtml = '<div class="player-grid">' + potong.map(function (p) {
        var stat = utils.hitungStatUmum(p.riwayatLaga);
        var ringkasPpg = stat.jumlahLaga > 0 ? utils.formatAngka(stat.ppg, 1) + ' PPG · ' + stat.jumlahLaga + ' laga' : 'Belum ada pertandingan';
        return (
          '<article class="player-card">' +
            '<div class="player-card-head">' +
              '<div class="avatar">' + utils.buatInisial(p.nama) + '</div>' +
              '<div>' +
                '<div class="player-name">' + p.nama + '</div>' +
                '<div class="player-meta">Posisi: ' + p.posisi + '</div>' +
                '<div class="player-meta" style="margin-top:2px;font-size:12px">' + ringkasPpg + '</div>' +
              '</div>' +
            '</div>' +
            '<button type="button" class="btn btn-secondary btn-sm" data-lihat-profil="' + p.id + '" data-track="PL01 Lihat Profil ' + p.nama + '">Lihat Profil</button>' +
          '</article>'
        );
      }).join('') + '</div>';
    }

    // Paginasi
    var tombolHal = '';
    for (var i = 1; i <= totalHal; i++) {
      tombolHal += '<button type="button" class="page-btn ' + (i === state.halaman ? 'active' : '') + '" data-page="' + i + '">' + i + '</button>';
    }

    var teksInfo = total === 0
      ? 'Menampilkan 0 pemain'
      : 'Menampilkan ' + (mulai + 1) + '–' + (mulai + potong.length) + ' dari ' + total + ' pemain';

    container.innerHTML =
      '<div class="page-header">' +
        '<div>' +
          '<h1 class="page-title">Pemain</h1>' +
          '<p class="page-subtitle">Pilih satu pemain untuk melihat profil dan statistik umumnya.</p>' +
        '</div>' +
      '</div>' +

      '<div class="filter-bar">' +
        '<div class="form-group grow">' +
          '<label class="form-label" for="pl01-cari">Cari nama pemain</label>' +
          '<input id="pl01-cari" class="input" type="search" placeholder="Cari nama pemain" value="' + state.cari.replace(/"/g, '&quot;') + '" />' +
        '</div>' +
        '<div class="form-group" style="min-width:190px">' +
          '<label class="form-label" for="pl01-posisi">Posisi</label>' +
          '<select id="pl01-posisi" class="select">' + opsiPosisi + '</select>' +
        '</div>' +
        '<div class="form-group" style="min-width:190px">' +
          '<label class="form-label" for="pl01-urut">Urutkan</label>' +
          '<select id="pl01-urut" class="select">' +
            '<option value="nama-asc" ' + (state.urutkan === 'nama-asc' ? 'selected' : '') + '>Nama (A–Z)</option>' +
            '<option value="nama-desc" ' + (state.urutkan === 'nama-desc' ? 'selected' : '') + '>Nama (Z–A)</option>' +
            '<option value="ppg-desc" ' + (state.urutkan === 'ppg-desc' ? 'selected' : '') + '>PPG Tertinggi</option>' +
          '</select>' +
        '</div>' +
      '</div>' +

      kartuHtml +

      (total > 0 ? (
        '<div class="pagination-bar">' +
          '<div class="pagination-info">' + teksInfo + '</div>' +
          '<div class="pagination-controls">' +
            '<button type="button" class="page-btn" id="pl01-prev" ' + (state.halaman <= 1 ? 'disabled' : '') + '>‹ Sebelumnya</button>' +
            tombolHal +
            '<button type="button" class="page-btn" id="pl01-next" ' + (state.halaman >= totalHal ? 'disabled' : '') + '>Berikutnya ›</button>' +
          '</div>' +
        '</div>'
      ) : '');

    // Pasang event filter & pencarian
    var inpCari = document.getElementById('pl01-cari');
    inpCari.addEventListener('input', function (e) {
      state.cari = e.target.value;
      state.halaman = 1;
      renderDaftar(container);
      // Pertahankan fokus input setelah render
      var baru = document.getElementById('pl01-cari');
      if (baru) {
        baru.focus();
        baru.setSelectionRange(baru.value.length, baru.value.length);
      }
    });

    document.getElementById('pl01-posisi').addEventListener('change', function (e) {
      state.posisi = e.target.value;
      state.halaman = 1;
      renderDaftar(container);
    });

    document.getElementById('pl01-urut').addEventListener('change', function (e) {
      state.urutkan = e.target.value;
      state.halaman = 1;
      renderDaftar(container);
    });

    var btnReset = document.getElementById('pl01-reset-filter');
    if (btnReset) {
      btnReset.addEventListener('click', function () {
        state.cari = '';
        state.posisi = 'Semua';
        state.halaman = 1;
        renderDaftar(container);
      });
    }

    container.querySelectorAll('[data-lihat-profil]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        window.Spiritz.navigate('pl01-profil', { playerId: btn.getAttribute('data-lihat-profil') });
      });
    });

    container.querySelectorAll('[data-page]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.halaman = parseInt(btn.getAttribute('data-page'), 10);
        renderDaftar(container);
      });
    });

    var prevBtn = document.getElementById('pl01-prev');
    if (prevBtn) {
      prevBtn.addEventListener('click', function () {
        if (state.halaman > 1) {
          state.halaman -= 1;
          renderDaftar(container);
        }
      });
    }

    var nextBtn = document.getElementById('pl01-next');
    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        if (state.halaman < totalHal) {
          state.halaman += 1;
          renderDaftar(container);
        }
      });
    }
  }

  // Render PL01 - Profil dan Statistik Umum Pemain
  function renderProfil(container, params) {
    var utils = window.Spiritz.utils;
    var pemain = window.Spiritz.data.pemainTim.find(function (p) {
      return p.id === (params && params.playerId);
    }) || window.Spiritz.data.pemainTim[0];

    var stat = utils.hitungStatUmum(pemain.riwayatLaga);
    var adaData = stat.jumlahLaga > 0;

    var blokStatistik = '';
    if (!adaData) {
      blokStatistik =
        '<div class="empty-state">' +
          '<h3>Belum ada data statistik</h3>' +
          '<p>' + pemain.nama + ' belum memiliki catatan pertandingan yang dimainkan.</p>' +
        '</div>';
    } else {
      blokStatistik =
        '<div class="card" style="margin-bottom:20px">' +
          '<h2 class="card-title">Statistik Umum</h2>' +
          '<p class="card-subtitle">Dihitung otomatis dari ' + stat.jumlahLaga + ' pertandingan yang dimainkan.</p>' +
          '<div class="section-heading">Statistik Utama</div>' +
          '<div class="stat-grid-6" style="margin-bottom:24px">' +
            '<div class="stat-card highlight"><div class="stat-label">PPG</div><div class="stat-value accent">' + utils.formatAngka(stat.ppg, 1) + '</div><div class="stat-desc">Poin per pertandingan</div></div>' +
            '<div class="stat-card"><div class="stat-label">RPG</div><div class="stat-value">' + utils.formatAngka(stat.rpg, 1) + '</div><div class="stat-desc">Rebound per pertandingan</div></div>' +
            '<div class="stat-card"><div class="stat-label">APG</div><div class="stat-value">' + utils.formatAngka(stat.apg, 1) + '</div><div class="stat-desc">Assist per pertandingan</div></div>' +
            '<div class="stat-card"><div class="stat-label">BPG</div><div class="stat-value">' + utils.formatAngka(stat.bpg, 1) + '</div><div class="stat-desc">Block per pertandingan</div></div>' +
            '<div class="stat-card"><div class="stat-label">SPG</div><div class="stat-value">' + utils.formatAngka(stat.spg, 1) + '</div><div class="stat-desc">Steal per pertandingan</div></div>' +
            '<div class="stat-card"><div class="stat-label">TPG</div><div class="stat-value">' + utils.formatAngka(stat.tpg, 1) + '</div><div class="stat-desc">Turnover per pertandingan</div></div>' +
          '</div>' +

          '<div class="section-heading">Tembakan</div>' +
          '<div class="stat-grid-3">' +
            '<div class="stat-card">' +
              '<div class="stat-label">Tembakan Lapangan (FG)</div>' +
              '<div class="stat-value">' + utils.formatPersen(stat.fg, stat.fga, 1) + '</div>' +
              '<div class="stat-desc">FG <strong>' + stat.fg + '</strong> / FGA <strong>' + stat.fga + '</strong></div>' +
            '</div>' +
            '<div class="stat-card">' +
              '<div class="stat-label">Tembakan 3 Poin (3P)</div>' +
              '<div class="stat-value">' + utils.formatPersen(stat.p3, stat.p3a, 1) + '</div>' +
              '<div class="stat-desc">3P <strong>' + stat.p3 + '</strong> / 3PA <strong>' + stat.p3a + '</strong></div>' +
            '</div>' +
            '<div class="stat-card">' +
              '<div class="stat-label">Lemparan Bebas (FT)</div>' +
              '<div class="stat-value">' + utils.formatPersen(stat.ft, stat.fta, 1) + '</div>' +
              '<div class="stat-desc">FT <strong>' + stat.ft + '</strong> / FTA <strong>' + stat.fta + '</strong></div>' +
            '</div>' +
          '</div>' +
        '</div>';
    }

    container.innerHTML =
      '<button type="button" class="page-back" id="pl01-kembali">‹ Daftar Pemain</button>' +

      '<div class="card" style="margin-bottom:20px">' +
        '<div class="page-header" style="margin-bottom:0">' +
          '<div class="player-card-head">' +
            '<div class="avatar avatar-lg">' + utils.buatInisial(pemain.nama) + '</div>' +
            '<div>' +
              '<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">' +
                '<h1 class="page-title" style="font-size:24px">' + pemain.nama + '</h1>' +
                '<span class="badge badge-primary">#' + pemain.nomor + ' · ' + pemain.posisi + '</span>' +
              '</div>' +
              '<p class="page-subtitle">Jenis Kelamin: ' + pemain.jenisKelamin + '</p>' +
            '</div>' +
          '</div>' +
          '<div class="page-actions">' +
            '<button type="button" class="btn btn-primary" id="btn-ke-pl03" data-track="PL01 Lihat Perkembangan Statistik">Lihat Perkembangan Statistik</button>' +
            '<button type="button" class="btn btn-secondary" id="btn-ke-pl04" data-track="PL01 Bandingkan Pemain">Bandingkan Pemain</button>' +
          '</div>' +
        '</div>' +
      '</div>' +

      '<div class="info-grid-3">' +
        '<div class="card">' +
          '<div class="section-heading">Data Fisik</div>' +
          '<div class="kv-row"><span class="kv-key">Tinggi Badan</span><span class="kv-val">' + pemain.tinggi + ' cm</span></div>' +
          '<div class="kv-row"><span class="kv-key">Berat Badan</span><span class="kv-val">' + pemain.berat + ' kg</span></div>' +
          '<div class="kv-row"><span class="kv-key">Wingspan</span><span class="kv-val">' + pemain.wingspan + ' cm</span></div>' +
        '</div>' +
        '<div class="card">' +
          '<div class="section-heading">Kemampuan Atletik</div>' +
          '<div class="kv-row"><span class="kv-key">Kecepatan Lari</span><span class="kv-val">' + utils.formatAngka(pemain.kecepatanLari, 1) + ' detik</span></div>' +
          '<div class="kv-row"><span class="kv-key">Tinggi Loncatan Maksimal</span><span class="kv-val">' + pemain.loncatanMaks + ' cm</span></div>' +
        '</div>' +
        '<div class="card" style="display:flex;flex-direction:column;justify-content:center">' +
          '<div class="section-heading">Ringkasan Bermain</div>' +
          '<div class="stat-value accent" style="font-size:36px">' + stat.jumlahLaga + '</div>' +
          '<div class="stat-desc">Jumlah Pertandingan Dimainkan</div>' +
        '</div>' +
      '</div>' +

      blokStatistik;

    document.getElementById('pl01-kembali').addEventListener('click', function () {
      window.Spiritz.navigate('pl01-daftar');
    });

    document.getElementById('btn-ke-pl03').addEventListener('click', function () {
      window.Spiritz.navigate('pl03', { playerId: pemain.id });
    });

    document.getElementById('btn-ke-pl04').addEventListener('click', function () {
      window.Spiritz.navigate('pl04-pilih', { basePlayerId: pemain.id });
    });
  }

  window.Spiritz.pages.pl01 = {
    renderDaftar: renderDaftar,
    renderProfil: renderProfil
  };
})();
