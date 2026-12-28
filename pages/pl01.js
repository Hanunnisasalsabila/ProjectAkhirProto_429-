/* =========================================================
   HALAMAN PL01 — DAFTAR PEMAIN & PROFIL STATISTIK UMUM
   Mengacu pada board Skeleton & Hi-Fi PL01 (6 layar):
   Daftar 4 kolom (Hal 1 & Hal 2), Pencarian Kosong, Profil Lengkap,
   Profil Belum Ada Data, dan Profil Gagal Dimuat (Coba lagi).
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
        var sa = window.Spiritz.utils.hitungStatUmum(a.riwayatLaga).ppg;
        var sb = window.Spiritz.utils.hitungStatUmum(b.riwayatLaga).ppg;
        return (sb === null ? -1 : sb) - (sa === null ? -1 : sa);
      }
      return a.nama.localeCompare(b.nama, 'id');
    });

    return daftar;
  }

  // Render PL01 - Daftar Pemain (4 kolom, 12 per halaman)
  function renderDaftar(container) {
    var ui = window.Spiritz.ui;
    var hasil = ambilPemainTersaring();
    var total = hasil.length;
    var totalHal = Math.max(1, Math.ceil(total / state.perHalaman));
    if (state.halaman > totalHal) state.halaman = totalHal;

    var mulai = (state.halaman - 1) * state.perHalaman;
    var potong = hasil.slice(mulai, mulai + state.perHalaman);

    var opsiPosisi = POSISI_LIST.map(function (pos) {
      return { value: pos, label: pos === 'Semua' ? 'Semua Posisi' : pos };
    });

    var kartuHtml = '';
    if (potong.length === 0) {
      var kataTeks = state.cari.trim();
      var pesanKosong = '';
      if (kataTeks && state.posisi !== 'Semua') {
        pesanKosong = 'Tidak ada pemain dengan nama "' + kataTeks + '" pada posisi ' + state.posisi + '.';
      } else if (kataTeks) {
        pesanKosong = 'Tidak ada pemain dengan nama "' + kataTeks + '".';
      } else {
        pesanKosong = 'Tidak ada pemain pada posisi ' + state.posisi + '.';
      }

      kartuHtml =
        '<div class="empty-state empty-state-tall">' +
          '<div class="empty-icon-circle">' + ui.icon('search', 20) + '</div>' +
          '<h3 class="text-h4">Pemain tidak ditemukan</h3>' +
          '<p class="text-body-small text-muted">' + pesanKosong + '<br/>Coba ubah kata kunci atau filter posisi.</p>' +
          ui.Button({ label: 'Reset Pencarian', variant: 'primary', size: 'M', id: 'pl01-reset-filter', testId: 'btn-reset-pencarian' }) +
        '</div>';
    } else {
      kartuHtml = '<div class="flex-grid-4-cards">' + potong.map(function (p) {
        return ui.Card({
          tag: 'article',
          clickable: true,
          className: 'player-card player-card-pl01',
          content:
            ui.PlayerAvatar(p, { size: 'banner' }) +
            '<div class="player-card-body">' +
              '<div class="flex-col-sm">' +
                '<div class="text-body-semibold">' + p.nama + '</div>' +
                '<div class="text-caption text-muted">Posisi: ' + p.posisi + '</div>' +
              '</div>' +
              ui.Button({
                variant: 'secondary',
                size: 'M',
                fullWidth: true,
                className: 'btn-between',
                testId: 'btn-lihat-profil-' + p.id,
                attrs: { 'data-lihat-profil': p.id },
                track: 'PL01 Lihat Profil ' + p.nama,
                html: '<span>Lihat Profil</span><span>→</span>'
              }) +
            '</div>'
        });
      }).join('') + '</div>';
    }

    var teksInfo = total === 0
      ? 'Menampilkan 0 pemain'
      : 'Menampilkan ' + (mulai + 1) + '–' + (mulai + potong.length) + ' dari ' + total + ' pemain';

    container.innerHTML =
      '<div class="page-header">' +
        '<div class="page-header-copy">' +
          '<h1 class="page-title text-h3">Pemain</h1>' +
          '<p class="page-subtitle text-body-small">Pilih satu pemain untuk melihat profil dan statistik umumnya.</p>' +
        '</div>' +
      '</div>' +

      '<div class="flex-between">' +
        ui.Input({
          id: 'pl01-cari',
          type: 'search',
          icon: 'search',
          placeholder: 'Cari nama pemain',
          value: state.cari,
          className: 'search-box-fixed'
        }) +
        '<div class="flex-row-wrap">' +
          ui.Input({
            id: 'pl01-posisi',
            label: 'Posisi',
            inline: true,
            as: 'select',
            options: opsiPosisi,
            value: state.posisi
          }) +
          ui.Input({
            id: 'pl01-urut',
            label: 'Urutkan',
            inline: true,
            as: 'select',
            options: [
              { value: 'nama-asc', label: 'Nama (A–Z)' },
              { value: 'nama-desc', label: 'Nama (Z–A)' },
              { value: 'ppg-desc', label: 'PPG Tertinggi' }
            ],
            value: state.urutkan
          }) +
        '</div>' +
      '</div>' +

      kartuHtml +

      (total > 0 ? (
        '<div class="pagination-bottom">' +
          ui.Pagination({
            page: state.halaman,
            totalPages: totalHal,
            infoText: teksInfo,
            prevId: 'pl01-prev',
            nextId: 'pl01-next'
          }) +
        '</div>'
      ) : '');

    // Pasang event filter & pencarian
    var inpCari = document.getElementById('pl01-cari');
    inpCari.addEventListener('input', function (e) {
      state.cari = e.target.value;
      state.halaman = 1;
      renderDaftar(container);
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
    var ui = window.Spiritz.ui;
    var pemain = window.Spiritz.data.pemainTim.find(function (p) {
      return p.id === (params && params.playerId);
    }) || window.Spiritz.data.pemainTim[0];

    // State Gagal Dimuat (Layar 5: #pelatih/pl01-profil?playerId=p1&error=1)
    var gagalDimuat = Boolean(params && (params.error === '1' || params.error === 1 || params.error === true));
    if (gagalDimuat) {
      container.innerHTML =
        '<button type="button" class="page-back text-body-small" id="pl01-kembali" data-testid="btn-kembali-daftar-pemain">‹ Daftar Pemain</button>' +
        ui.Card({
          className: 'error-state-card',
          content:
            '<div class="error-icon-circle">' + ui.icon('warning', 20) + '</div>' +
            '<h2 class="card-title text-h4">Data ' + pemain.nama + ' gagal dimuat</h2>' +
            '<p class="card-subtitle text-body-small">Profil dan statistik pemain belum bisa ditampilkan.<br/>Periksa koneksi, lalu coba lagi.</p>' +
            ui.Button({ label: 'Coba lagi', variant: 'primary', size: 'M', id: 'pl01-coba-lagi', testId: 'btn-coba-lagi' })
        });

      document.getElementById('pl01-kembali').addEventListener('click', function () {
        window.Spiritz.navigate('pl01-daftar');
      });
      document.getElementById('pl01-coba-lagi').addEventListener('click', function () {
        window.Spiritz.navigate('pl01-profil', { playerId: pemain.id }, { replace: true });
      });
      return;
    }

    var stat = utils.hitungStatUmum(pemain.riwayatLaga);
    var adaData = stat.jumlahLaga > 0;

    var tombolHero = adaData
      ? ui.Button({ label: 'Lihat Perkembangan Statistik', variant: 'secondary', size: 'M', id: 'btn-ke-pl03', testId: 'btn-lihat-perkembangan', track: 'PL01 Lihat Perkembangan Statistik' }) +
        ui.Button({ label: 'Bandingkan Pemain', variant: 'primary', size: 'M', id: 'btn-ke-pl04', testId: 'btn-bandingkan-pemain', track: 'PL01 Bandingkan Pemain' })
      : ui.Button({ label: 'Bandingkan Pemain', variant: 'primary', size: 'M', id: 'btn-ke-pl04', testId: 'btn-bandingkan-pemain', track: 'PL01 Bandingkan Pemain' });

    var kolomKananHtml = '';
    if (!adaData) {
      kolomKananHtml =
        '<div class="empty-state empty-state-profile">' +
          '<div class="empty-icon-circle">' + ui.icon('logo', 20) + '</div>' +
          '<h3 class="text-h4">Belum ada data</h3>' +
          '<p class="text-body-small text-muted">Pemain ini belum pernah turun bermain, jadi statistik umumnya belum tersedia.</p>' +
        '</div>';
    } else {
      kolomKananHtml =
        '<div class="profile-main">' +
          ui.Card({
            title: 'Ringkasan Bermain',
            content:
              '<div class="ringkasan-row">' +
                '<span class="text-h2 tabular-nums">' + stat.jumlahLaga + '</span>' +
                '<span class="text-body-small text-muted">Jumlah Pertandingan Dimainkan</span>' +
              '</div>'
          }) +
          ui.Card({
            title: 'Statistik Umum',
            content:
              '<div class="flex-col">' +
                '<div class="text-caption text-muted">Statistik Utama</div>' +
                '<div class="flex-grid-3">' +
                  '<div class="stat-card"><div class="text-caption-semibold text-muted">PPG</div><div class="text-h2 tabular-nums">' + utils.formatAngka(stat.ppg, 1) + '</div><div class="text-caption text-muted">Poin per pertandingan</div></div>' +
                  '<div class="stat-card"><div class="text-caption-semibold text-muted">RPG</div><div class="text-h2 tabular-nums">' + utils.formatAngka(stat.rpg, 1) + '</div><div class="text-caption text-muted">Rebound per pertandingan</div></div>' +
                  '<div class="stat-card"><div class="text-caption-semibold text-muted">APG</div><div class="text-h2 tabular-nums">' + utils.formatAngka(stat.apg, 1) + '</div><div class="text-caption text-muted">Assist per pertandingan</div></div>' +
                  '<div class="stat-card"><div class="text-caption-semibold text-muted">BPG</div><div class="text-h2 tabular-nums">' + utils.formatAngka(stat.bpg, 1) + '</div><div class="text-caption text-muted">Block per pertandingan</div></div>' +
                  '<div class="stat-card"><div class="text-caption-semibold text-muted">SPG</div><div class="text-h2 tabular-nums">' + utils.formatAngka(stat.spg, 1) + '</div><div class="text-caption text-muted">Steal per pertandingan</div></div>' +
                  '<div class="stat-card"><div class="text-caption-semibold text-muted">TPG</div><div class="text-h2 tabular-nums">' + utils.formatAngka(stat.tpg, 1) + '</div><div class="text-caption text-muted">Turnover per pertandingan</div></div>' +
                '</div>' +
              '</div>' +

              '<div class="flex-col">' +
                '<div class="text-caption text-muted">Tembakan</div>' +
                '<div class="flex-grid-3">' +
                  '<div class="stat-card">' +
                    '<div class="text-body-small-semibold">Tembakan Lapangan (FG)</div>' +
                    '<div class="text-caption text-muted">FG%</div>' +
                    '<div class="text-h2 tabular-nums">' + utils.formatPersen(stat.fg, stat.fga, 1) + '</div>' +
                    '<div class="shooting-rows">' +
                      '<div class="shooting-row text-body-small text-muted"><span>FG</span><strong class="tabular-nums">' + stat.fg + '</strong></div>' +
                      '<div class="shooting-row text-body-small text-muted"><span>FGA</span><strong class="tabular-nums">' + stat.fga + '</strong></div>' +
                    '</div>' +
                  '</div>' +
                  '<div class="stat-card">' +
                    '<div class="text-body-small-semibold">Tembakan 3 Poin (3P)</div>' +
                    '<div class="text-caption text-muted">3P%</div>' +
                    '<div class="text-h2 tabular-nums">' + utils.formatPersen(stat.p3, stat.p3a, 1) + '</div>' +
                    '<div class="shooting-rows">' +
                      '<div class="shooting-row text-body-small text-muted"><span>3P</span><strong class="tabular-nums">' + stat.p3 + '</strong></div>' +
                      '<div class="shooting-row text-body-small text-muted"><span>3PA</span><strong class="tabular-nums">' + stat.p3a + '</strong></div>' +
                    '</div>' +
                  '</div>' +
                  '<div class="stat-card">' +
                    '<div class="text-body-small-semibold">Lemparan Bebas (FT)</div>' +
                    '<div class="text-caption text-muted">FT%</div>' +
                    '<div class="text-h2 tabular-nums">' + utils.formatPersen(stat.ft, stat.fta, 1) + '</div>' +
                    '<div class="shooting-rows">' +
                      '<div class="shooting-row text-body-small text-muted"><span>FT</span><strong class="tabular-nums">' + stat.ft + '</strong></div>' +
                      '<div class="shooting-row text-body-small text-muted"><span>FTA</span><strong class="tabular-nums">' + stat.fta + '</strong></div>' +
                    '</div>' +
                  '</div>' +
                '</div>' +
              '</div>'
          }) +
        '</div>';
    }

    container.innerHTML =
      '<button type="button" class="page-back text-body-small" id="pl01-kembali" data-testid="btn-kembali-daftar-pemain">‹ Daftar Pemain</button>' +

      ui.Card({
        content:
          '<div class="flex-between">' +
            '<div class="player-card-head">' +
              ui.PlayerAvatar(pemain, { size: 'lg' }) +
              '<div class="flex-col-sm">' +
                '<h1 class="page-title text-h3">' + pemain.nama + '</h1>' +
                '<div class="text-body-small-semibold">Posisi: ' + pemain.posisi + '</div>' +
                '<p class="page-subtitle text-caption">Jenis Kelamin: ' + pemain.jenisKelamin + '</p>' +
              '</div>' +
            '</div>' +
            '<div class="page-actions">' + tombolHero + '</div>' +
          '</div>'
      }) +

      '<div class="profile-layout">' +
        ui.Card({
          className: 'profile-sidebar-card',
          content:
            '<div class="flex-col-sm">' +
              '<div class="text-caption-semibold text-muted">Data Fisik</div>' +
              '<div class="profile-kv-row text-body-small"><span>Tinggi Badan</span><strong class="tabular-nums">' + pemain.tinggi + ' cm</strong></div>' +
              '<div class="profile-kv-row text-body-small"><span>Berat Badan</span><strong class="tabular-nums">' + pemain.berat + ' kg</strong></div>' +
              '<div class="profile-kv-row text-body-small"><span>Wingspan</span><strong class="tabular-nums">' + pemain.wingspan + ' cm</strong></div>' +
            '</div>' +
            '<div class="profile-divider"></div>' +
            '<div class="flex-col-sm">' +
              '<div class="text-caption-semibold text-muted">Kemampuan Atletik</div>' +
              '<div class="profile-kv-row text-body-small"><span>Kecepatan Lari</span><strong class="tabular-nums">' + utils.formatAngka(pemain.kecepatanLari, 1) + ' detik</strong></div>' +
              '<div class="profile-kv-row text-body-small"><span>Tinggi Loncatan Maksimal</span><strong class="tabular-nums">' + pemain.loncatanMaks + ' cm</strong></div>' +
            '</div>'
        }) +

        kolomKananHtml +
      '</div>';

    document.getElementById('pl01-kembali').addEventListener('click', function () {
      window.Spiritz.navigate('pl01-daftar');
    });

    var btnPl03 = document.getElementById('btn-ke-pl03');
    if (btnPl03) {
      btnPl03.addEventListener('click', function () {
        window.Spiritz.navigate('pl03', { playerId: pemain.id });
      });
    }

    document.getElementById('btn-ke-pl04').addEventListener('click', function () {
      window.Spiritz.navigate('pl04-pilih', { basePlayerId: pemain.id });
    });
  }

  window.Spiritz.pages.pl01 = {
    renderDaftar: renderDaftar,
    renderProfil: renderProfil
  };
})();
