/* =========================================================
   HALAMAN PL04 — PERBANDINGAN PEMAIN TIM (2–4 PEMAIN)
   Mengacu pada board Skeleton & Hi-Fi PL04 (6 layar):
   Pilih Pemain (1/4 & 4/4 batas), Hasil 4 Pemain, Keluarkan + Toast Urungkan,
   Pemain Belum Ada Data, dan Data Gagal Dimuat (Coba lagi).
   Juga menyediakan komponen tabel perbandingan bersama untuk PL06 & SC03.
   ========================================================= */

window.Spiritz = window.Spiritz || {};
window.Spiritz.pages = window.Spiritz.pages || {};

(function () {
  var state = {
    baseId: 'p1',
    pilihanIds: [],
    cari: '',
    urut: 'nama-asc',
    halaman: 1,
    perHalaman: 12
  };

  // Komponen bersama tabel perbandingan (dipakai PL04, PL06, SC03)
  function buatTabelPerbandingan(daftarKolom, opsi) {
    var utils = window.Spiritz.utils;
    var ui = window.Spiritz.ui;
    var tampilkanTimTerakhir = Boolean(opsi && opsi.tampilkanTimTerakhir);
    var modeSc03 = Boolean(opsi && opsi.mode === 'sc03');

    var kolomData = daftarKolom.map(function (item) {
      var stat = utils.hitungStatUmum(item.riwayatLaga);
      return { item: item, stat: stat };
    });

    function selKosong() {
      return modeSc03
        ? '<span class="sc03-empty-stat text-body-small">Belum ada data</span>'
        : '<span class="text-body-small text-subtle">Belum ada data</span>';
    }

    function barisKelompok(kelompok, daftarBaris) {
      return daftarBaris.map(function (b, idxBaris) {
        var selKolom = kolomData.map(function (kd) {
          var isi = b.render(kd.item, kd.stat);
          var calonCls = (!modeSc03 && kd.item.adalahCalon) ? ' pl04-col-calon' : '';
          var alignCls = modeSc03 ? ' sc03-compare-val' : ' pl04-compare-val';
          return '<td class="' + alignCls.trim() + calonCls + ' text-body-small">' + isi + '</td>';
        }).join('');

        return (
          '<tr' + (idxBaris === 0 ? ' class="pl04-group-start"' : '') + '>' +
            (idxBaris === 0
              ? '<td rowspan="' + daftarBaris.length + '" class="pl04-compare-group text-caption-semibold">' + kelompok + '</td>'
              : '') +
            '<td class="pl04-compare-label text-caption-semibold">' + b.label + '</td>' +
            selKolom +
          '</tr>'
        );
      }).join('');
    }

    var headerKolom = kolomData.map(function (kd) {
      var it = kd.item;
      var tombolKeluarkan = it.bisaDikeluarkan
        ? '<div class="pl04-remove-wrap">' +
            ui.Button({
              label: '✕ Keluarkan',
              variant: 'secondary',
              size: 'S',
              testId: 'btn-keluarkan-' + it.id,
              attrs: { 'data-keluarkan': it.id },
              track: 'Keluarkan ' + it.nama
            }) +
          '</div>'
        : '';

      if (modeSc03) {
        return (
          '<th class="pl04-th-player sc03-th-player">' +
            '<div class="sc03-th-player-inner">' +
              '<div class="text-overline text-muted">' + (it.adalahCalon ? 'CALON PEMAIN' : 'PEMAIN TIM') + '</div>' +
              '<div class="text-body-small-semibold">' + it.nama + '</div>' +
              tombolKeluarkan +
            '</div>' +
          '</th>'
        );
      }

      var labelCalon = it.adalahCalon
        ? '<div class="pl04-calon-tag text-caption-semibold">Calon Pemain</div>'
        : '';

      return (
        '<th class="pl04-th-player' + (it.adalahCalon ? ' pl04-col-calon' : '') + '">' +
          '<div class="pl04-th-player-inner">' +
            '<div class="text-body-small-semibold">' + it.nama + '</div>' +
            '<div class="text-caption text-muted">' + (it.posisi || '-') + '</div>' +
            labelCalon +
            tombolKeluarkan +
          '</div>' +
        '</th>'
      );
    }).join('');

    var barisIdentitas = [
      {
        label: 'Foto',
        render: function (p) {
          return '<div class="' + (modeSc03 ? 'sc03-photo-cell' : 'pl04-photo-cell') + '">' + ui.PlayerAvatar(p, { size: 'square' }) + '</div>';
        }
      },
      { label: 'Posisi', render: function (p) { return '<strong>' + (p.posisi || '-') + '</strong>'; } }
    ];
    if (!modeSc03) {
      barisIdentitas.push({ label: 'Nama', render: function (p) { return '<strong>' + p.nama + '</strong>'; } });
    }
    if (tampilkanTimTerakhir) {
      barisIdentitas.push({
        label: 'Tim Terakhir',
        render: function (p) { return p.timTerakhir ? '<strong>' + p.timTerakhir + '</strong>' : '-'; }
      });
    }
    barisIdentitas.push({
      label: 'Jenis Kelamin',
      render: function (p) { return modeSc03 ? '<strong>' + (p.jenisKelamin || '-') + '</strong>' : (p.jenisKelamin || '-'); }
    });

    var pemainKosong = kolomData.filter(function (kd) {
      return kd.stat.jumlahLaga === 0;
    }).map(function (kd) { return kd.item.nama; });

    var catatanKosongHtml = (modeSc03 && pemainKosong.length > 0)
      ? '<div class="sc03-table-note text-caption text-muted">' +
          pemainKosong.join(', ') + ' belum pernah bermain, jadi statistik umumnya diberi keterangan "Belum ada data".' +
        '</div>'
      : '';

    return (
      '<div class="pl04-table-card' + (modeSc03 ? ' sc03-table-card' : '') + '">' +
        catatanKosongHtml +
        '<div class="pl04-table-scroll">' +
          '<table class="pl04-compare-table' + (modeSc03 ? ' sc03-compare-table' : '') + '">' +
            '<thead>' +
              '<tr>' +
                '<th class="text-caption-semibold">Kelompok</th>' +
                '<th class="text-caption-semibold">Label</th>' +
                headerKolom +
              '</tr>' +
            '</thead>' +
            '<tbody>' +
              barisKelompok('Identitas', barisIdentitas) +
              barisKelompok('Data Fisik', [
                { label: 'Tinggi Badan', render: function (p) { return p.tinggi ? p.tinggi + ' cm' : '-'; } },
                { label: 'Berat Badan', render: function (p) { return p.berat ? p.berat + ' kg' : '-'; } },
                { label: 'Wingspan', render: function (p) { return p.wingspan ? p.wingspan + ' cm' : '-'; } }
              ]) +
              barisKelompok('Kemampuan Atletik', [
                { label: 'Kecepatan Lari', render: function (p) { return p.kecepatanLari ? utils.formatAngka(p.kecepatanLari, 1) + ' detik' : '-'; } },
                { label: 'Tinggi Loncatan Maksimal', render: function (p) { return p.loncatanMaks ? p.loncatanMaks + ' cm' : '-'; } }
              ]) +
              barisKelompok('Ringkasan Bermain', [
                {
                  label: 'Jumlah Pertandingan Dimainkan',
                  render: function (p, s) {
                    if (modeSc03) return '<strong>' + s.jumlahLaga + '</strong>';
                    return s.jumlahLaga > 0 ? '<strong>' + s.jumlahLaga + '</strong>' : selKosong();
                  }
                }
              ]) +
              barisKelompok('Statistik Utama', [
                { label: 'PPG - Poin per pertandingan', render: function (p, s) { return s.jumlahLaga > 0 ? '<strong>' + utils.formatAngka(s.ppg, 1) + '</strong>' : selKosong(); } },
                { label: 'RPG - Rebound per pertandingan', render: function (p, s) { return s.jumlahLaga > 0 ? (modeSc03 ? '<strong>' + utils.formatAngka(s.rpg, 1) + '</strong>' : utils.formatAngka(s.rpg, 1)) : selKosong(); } },
                { label: 'APG - Assist per pertandingan', render: function (p, s) { return s.jumlahLaga > 0 ? (modeSc03 ? '<strong>' + utils.formatAngka(s.apg, 1) + '</strong>' : utils.formatAngka(s.apg, 1)) : selKosong(); } },
                { label: 'BPG - Block per pertandingan', render: function (p, s) { return s.jumlahLaga > 0 ? (modeSc03 ? '<strong>' + utils.formatAngka(s.bpg, 1) + '</strong>' : utils.formatAngka(s.bpg, 1)) : selKosong(); } },
                { label: 'SPG - Steal per pertandingan', render: function (p, s) { return s.jumlahLaga > 0 ? (modeSc03 ? '<strong>' + utils.formatAngka(s.spg, 1) + '</strong>' : utils.formatAngka(s.spg, 1)) : selKosong(); } },
                { label: 'TPG - Turnover per pertandingan', render: function (p, s) { return s.jumlahLaga > 0 ? (modeSc03 ? '<strong>' + utils.formatAngka(s.tpg, 1) + '</strong>' : utils.formatAngka(s.tpg, 1)) : selKosong(); } }
              ]) +
              barisKelompok('Tembakan Lapangan (FG)', [
                { label: 'FG%', render: function (p, s) { return s.jumlahLaga > 0 ? '<strong>' + utils.formatPersen(s.fg, s.fga, 2) + '</strong>' : selKosong(); } },
                { label: 'FG', render: function (p, s) { return s.jumlahLaga > 0 ? s.fg : selKosong(); } },
                { label: 'FGA', render: function (p, s) { return s.jumlahLaga > 0 ? s.fga : selKosong(); } }
              ]) +
              barisKelompok('Tembakan 3 Poin (3P)', [
                { label: '3P%', render: function (p, s) { return s.jumlahLaga > 0 ? '<strong>' + utils.formatPersen(s.p3, s.p3a, 2) + '</strong>' : selKosong(); } },
                { label: '3P', render: function (p, s) { return s.jumlahLaga > 0 ? s.p3 : selKosong(); } },
                { label: '3PA', render: function (p, s) { return s.jumlahLaga > 0 ? s.p3a : selKosong(); } }
              ]) +
              barisKelompok('Lemparan Bebas (FT)', [
                { label: 'FT%', render: function (p, s) { return s.jumlahLaga > 0 ? '<strong>' + utils.formatPersen(s.ft, s.fta, 2) + '</strong>' : selKosong(); } },
                { label: 'FT', render: function (p, s) { return s.jumlahLaga > 0 ? s.ft : selKosong(); } },
                { label: 'FTA', render: function (p, s) { return s.jumlahLaga > 0 ? s.fta : selKosong(); } }
              ]) +
            '</tbody>' +
          '</table>' +
        '</div>' +
      '</div>'
    );
  }

  // Layar 6: State Data Gagal Dimuat (#pelatih/pl04-hasil?basePlayerId=p1&error=1)
  function renderGagalDimuat(container, base, targetRoute) {
    var ui = window.Spiritz.ui;
    container.innerHTML =
      '<button type="button" class="page-back text-body-small" id="pl04-err-kembali" data-testid="btn-kembali-pilih">‹ Pilih Pemain</button>' +
      ui.Card({
        className: 'error-state-card',
        content:
          '<div class="error-icon-circle">' + ui.icon('warning', 20) + '</div>' +
          '<h1 class="card-title text-h3">Data gagal dimuat</h1>' +
          '<p class="card-subtitle text-body-small">Profil dan statistik pemain belum bisa ditampilkan.<br/>Periksa koneksi, lalu coba lagi.</p>' +
          ui.Button({
            label: 'Coba lagi',
            variant: 'primary',
            size: 'M',
            id: 'pl04-coba-lagi',
            testId: 'btn-coba-lagi',
            track: 'PL04 Coba Lagi'
          })
      });

    document.getElementById('pl04-err-kembali').addEventListener('click', function () {
      window.Spiritz.navigate('pl04-pilih', { basePlayerId: base.id });
    });

    document.getElementById('pl04-coba-lagi').addEventListener('click', function () {
      window.Spiritz.navigate(targetRoute, { basePlayerId: base.id }, { replace: true });
    });
  }

  // PL04 — Layar 1 & 2: Pilih Pemain Pembanding (1 sampai 3 pemain lain, total maks 4)
  function renderPilih(container, params) {
    var ui = window.Spiritz.ui;
    if (params && params.basePlayerId && params.basePlayerId !== state.baseId) {
      state.baseId = params.basePlayerId;
      state.pilihanIds = [];
      state.halaman = 1;
    }

    var base = window.Spiritz.data.pemainTim.find(function (p) { return p.id === state.baseId; }) || window.Spiritz.data.pemainTim[0];

    var gagalDimuat = Boolean(params && (params.error === '1' || params.error === 1 || params.error === true)) || Boolean(window.Spiritz.net && window.Spiritz.net.isOffline());
    if (gagalDimuat) {
      renderGagalDimuat(container, base, 'pl04-pilih');
      return;
    }

    var totalTerpilih = 1 + state.pilihanIds.length;
    var batasPenuh = totalTerpilih >= 4;

    var daftar = window.Spiritz.data.pemainTim.slice();
    var kata = state.cari.trim().toLowerCase();
    if (kata) {
      daftar = daftar.filter(function (p) { return p.nama.toLowerCase().indexOf(kata) !== -1; });
    }
    daftar.sort(function (a, b) {
      return state.urut === 'nama-desc' ? b.nama.localeCompare(a.nama, 'id') : a.nama.localeCompare(b.nama, 'id');
    });

    var total = daftar.length;
    var totalHal = Math.max(1, Math.ceil(total / state.perHalaman));
    if (state.halaman > totalHal) state.halaman = totalHal;
    var mulai = (state.halaman - 1) * state.perHalaman;
    var potong = daftar.slice(mulai, mulai + state.perHalaman);

    var kartuHtml = potong.length === 0
      ? '<div class="empty-state">' +
          '<h3 class="text-h4">Pemain tidak ditemukan</h3>' +
          '<p class="text-body-small text-muted">Tidak ada pemain dengan nama "' + state.cari.trim() + '".</p>' +
          ui.Button({ label: 'Reset Pencarian', variant: 'primary', size: 'M', id: 'pl04-reset-cari', testId: 'btn-reset-pencarian' }) +
        '</div>'
      : '<div class="flex-grid-4-cards">' + potong.map(function (p) {
          var adalahBase = p.id === base.id;
          var terpilih = state.pilihanIds.indexOf(p.id) !== -1;
          var aktif = adalahBase || terpilih;
          var terkunci = !aktif && batasPenuh;

          var cardCls = 'pl04-pick-card' + (aktif ? ' is-active' : '') + (terkunci ? ' is-dimmed' : '');

          var tombolHtml = '';
          if (adalahBase) {
            tombolHtml = '<div class="pl04-pill-status text-caption-semibold">Dari profil</div>';
          } else if (terpilih) {
            tombolHtml =
              '<button type="button" class="pl04-pill-status pl04-pill-btn text-caption-semibold" data-toggle-pemain="' + p.id + '" data-testid="btn-pilih-' + p.id + '" data-track="PL04 Batal Pilih ' + p.nama + '">Dipilih</button>';
          } else {
            tombolHtml = ui.Button({
              label: 'Pilih untuk dibandingkan',
              variant: 'secondary',
              size: 'S',
              fullWidth: true,
              disabled: terkunci,
              testId: 'btn-pilih-' + p.id,
              attrs: { 'data-toggle-pemain': p.id },
              track: 'PL04 Pilih ' + p.nama
            });
          }

          return (
            '<article class="' + cardCls + '"' + (!adalahBase && !terkunci ? ' data-card-toggle="' + p.id + '"' : '') + '>' +
              '<div class="pl04-banner-wrap">' +
                ui.PlayerAvatar(p, { size: 'banner' }) +
                '<span class="pl04-check-badge text-caption-semibold' + (aktif ? ' is-checked' : '') + '" aria-hidden="true">' + (aktif ? '✓' : '') + '</span>' +
              '</div>' +
              '<div class="pl04-card-body">' +
                '<div class="flex-col-sm">' +
                  '<div class="text-body-small-semibold">' + p.nama + '</div>' +
                  '<div class="text-caption text-muted">Posisi: ' + p.posisi + '</div>' +
                '</div>' +
                tombolHtml +
              '</div>' +
            '</article>'
          );
        }).join('') + '</div>';

    var teksInfo = total === 0
      ? 'Menampilkan 0 pemain'
      : 'Menampilkan ' + (mulai + 1) + '–' + (mulai + potong.length) + ' dari ' + total + ' pemain';

    container.innerHTML =
      '<div class="pl03-top-block">' +
        ui.Button({
          label: '‹ Kembali ke Profil Pemain',
          variant: 'secondary',
          size: 'M',
          id: 'pl04-kembali-profil',
          testId: 'btn-kembali-profil',
          track: 'PL04 Kembali ke Profil Pemain'
        }) +
      '</div>' +

      '<div class="page-header">' +
        '<div class="page-header-copy">' +
          '<h1 class="page-title text-h3">Bandingkan Pemain</h1>' +
          '<p class="page-subtitle text-body-small">Pilih 1 sampai 3 pemain lain untuk dibandingkan dengan ' + base.nama + '.</p>' +
        '</div>' +
        '<div class="page-actions">' +
          '<span class="text-body-small-semibold tabular-nums">' + totalTerpilih + ' dari 4 pemain dipilih</span>' +
          ui.Button({
            label: 'Bandingkan',
            variant: 'primary',
            size: 'M',
            id: 'pl04-mulai-banding',
            testId: 'btn-bandingkan',
            disabled: state.pilihanIds.length < 1,
            track: 'PL04 Klik Bandingkan'
          }) +
        '</div>' +
      '</div>' +

      ui.Card({
        content:
          '<div class="text-caption-semibold text-muted">Daftar Pemain Tim</div>' +
          '<div class="flex-between">' +
            ui.Input({
              id: 'pl04-cari',
              type: 'search',
              icon: 'search',
              placeholder: 'Cari nama pemain',
              value: state.cari,
              className: 'search-box-fixed',
              testId: 'input-cari-pemain'
            }) +
            ui.Input({
              id: 'pl04-urut',
              label: 'Urutkan',
              inline: true,
              as: 'select',
              options: [
                { value: 'nama-asc', label: 'Nama A–Z' },
                { value: 'nama-desc', label: 'Nama Z–A' }
              ],
              value: state.urut,
              testId: 'select-urutkan'
            }) +
          '</div>' +
          kartuHtml +
          (total > 0 ? ui.Pagination({
            page: state.halaman,
            totalPages: totalHal,
            infoText: teksInfo,
            prevId: 'pl04-prev',
            nextId: 'pl04-next'
          }) : '')
      });

    document.getElementById('pl04-kembali-profil').addEventListener('click', function () {
      window.Spiritz.navigate('pl01-profil', { playerId: base.id });
    });

    document.getElementById('pl04-mulai-banding').addEventListener('click', function () {
      window.Spiritz.navigate('pl04-hasil', { basePlayerId: base.id });
    });

    document.getElementById('pl04-cari').addEventListener('input', function (e) {
      state.cari = e.target.value;
      state.halaman = 1;
      renderPilih(container);
      var f = document.getElementById('pl04-cari');
      if (f) { f.focus(); f.setSelectionRange(f.value.length, f.value.length); }
    });

    document.getElementById('pl04-urut').addEventListener('change', function (e) {
      state.urut = e.target.value;
      renderPilih(container);
    });

    var btnResetCari = document.getElementById('pl04-reset-cari');
    if (btnResetCari) {
      btnResetCari.addEventListener('click', function () {
        state.cari = '';
        state.halaman = 1;
        renderPilih(container);
      });
    }

    function togglePemain(pid) {
      var idx = state.pilihanIds.indexOf(pid);
      if (idx !== -1) {
        state.pilihanIds.splice(idx, 1);
      } else if (state.pilihanIds.length < 3) {
        state.pilihanIds.push(pid);
      }
      renderPilih(container);
    }

    container.querySelectorAll('[data-toggle-pemain]').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        togglePemain(btn.getAttribute('data-toggle-pemain'));
      });
    });

    container.querySelectorAll('[data-card-toggle]').forEach(function (card) {
      card.addEventListener('click', function () {
        togglePemain(card.getAttribute('data-card-toggle'));
      });
    });

    container.querySelectorAll('[data-page]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.halaman = parseInt(btn.getAttribute('data-page'), 10);
        renderPilih(container);
      });
    });

    var prevBtn = document.getElementById('pl04-prev');
    if (prevBtn) {
      prevBtn.addEventListener('click', function () {
        if (state.halaman > 1) { state.halaman -= 1; renderPilih(container); }
      });
    }
    var nextBtn = document.getElementById('pl04-next');
    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        if (state.halaman < totalHal) { state.halaman += 1; renderPilih(container); }
      });
    }
  }

  // PL04 — Layar 3, 4, 5, 6: Hasil Perbandingan Pemain Tim
  function renderHasil(container, params) {
    var ui = window.Spiritz.ui;
    if (params && params.basePlayerId) {
      state.baseId = params.basePlayerId;
    }

    var semua = window.Spiritz.data.pemainTim;
    var base = semua.find(function (p) { return p.id === state.baseId; }) || semua[0];

    var gagalDimuat = Boolean(params && (params.error === '1' || params.error === 1 || params.error === true)) || Boolean(window.Spiritz.net && window.Spiritz.net.isOffline());
    if (gagalDimuat) {
      renderGagalDimuat(container, base, 'pl04-hasil');
      return;
    }

    var pembanding = state.pilihanIds.map(function (id) {
      return semua.find(function (p) { return p.id === id; });
    }).filter(Boolean);

    if (pembanding.length === 0) {
      window.Spiritz.navigate('pl04-pilih', { basePlayerId: base.id });
      return;
    }

    var daftarKolom = [Object.assign({}, base, { terkunci: true, bisaDikeluarkan: false })].concat(
      pembanding.map(function (p) {
        return Object.assign({}, p, { bisaDikeluarkan: true });
      })
    );

    container.innerHTML =
      '<div class="pl03-top-block">' +
        ui.Button({
          label: '‹ Kembali ke Profil Pemain',
          variant: 'secondary',
          size: 'M',
          id: 'pl04-hasil-kembali',
          testId: 'btn-kembali-profil',
          track: 'PL04 Kembali ke Profil Pemain'
        }) +
        '<div class="page-header-copy">' +
          '<h1 class="page-title text-h3">Perbandingan Pemain</h1>' +
          '<p class="page-subtitle text-caption">Profil dan statistik umum pemain yang dipilih.</p>' +
        '</div>' +
      '</div>' +

      '<div class="pl04-action-row">' +
        ui.Button({
          label: 'Ubah Pemain',
          variant: 'primary',
          size: 'M',
          id: 'pl04-ubah-pemain',
          testId: 'btn-ubah-pemain',
          track: 'PL04 Ubah Pemain'
        }) +
      '</div>' +

      buatTabelPerbandingan(daftarKolom, { tampilkanTimTerakhir: false });

    document.getElementById('pl04-hasil-kembali').addEventListener('click', function () {
      window.Spiritz.navigate('pl01-profil', { playerId: base.id });
    });

    document.getElementById('pl04-ubah-pemain').addEventListener('click', function () {
      window.Spiritz.navigate('pl04-pilih', { basePlayerId: base.id });
    });

    container.querySelectorAll('[data-keluarkan]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var pid = btn.getAttribute('data-keluarkan');
        var idxLama = state.pilihanIds.indexOf(pid);
        var target = semua.find(function (p) { return p.id === pid; });
        var namaKeluar = target ? target.nama : 'Pemain';

        state.pilihanIds = state.pilihanIds.filter(function (id) { return id !== pid; });

        if (state.pilihanIds.length === 0) {
          ui.Toast.show(namaKeluar + ' dikeluarkan dari perbandingan.', { variant: 'neutral', centered: true });
          window.Spiritz.navigate('pl04-pilih', { basePlayerId: base.id });
        } else {
          renderHasil(container, params);
          ui.Toast.show(namaKeluar + ' dikeluarkan dari perbandingan.', {
            variant: 'neutral',
            centered: true,
            durationMs: 6000,
            actionLabel: 'Urungkan',
            onAction: function () {
              if (state.pilihanIds.indexOf(pid) === -1 && state.pilihanIds.length < 3) {
                var pos = Math.min(Math.max(0, idxLama), state.pilihanIds.length);
                state.pilihanIds.splice(pos, 0, pid);
                renderHasil(container, params);
              }
            }
          });
        }
      });
    });
  }

  window.Spiritz.renderTabelPerbandingan = buatTabelPerbandingan;
  window.Spiritz.pages.pl04 = {
    renderPilih: renderPilih,
    renderHasil: renderHasil
  };
})();
