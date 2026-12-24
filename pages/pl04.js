/* =========================================================
   HALAMAN PL04 — PERBANDINGAN PEMAIN TIM (2–4 PEMAIN)
   Juga menyediakan komponen tabel perbandingan bersama untuk PL06 & SC03.
   ========================================================= */

window.Spiritz = window.Spiritz || {};
window.Spiritz.pages = window.Spiritz.pages || {};

(function () {
  var state = {
    baseId: 'p1',
    pilihanIds: [], // Maksimal 3 pemain pembanding (total 4 termasuk base)
    cari: '',
    urut: 'nama-asc',
    halaman: 1,
    perHalaman: 12
  };

  // Komponen bersama untuk merender tabel perbandingan (dipakai PL04, PL06, SC03)
  function buatTabelPerbandingan(daftarKolom, opsi) {
    var utils = window.Spiritz.utils;
    var tampilkanTimTerakhir = Boolean(opsi && opsi.tampilkanTimTerakhir);

    // Hitung stat umum dinamis untuk setiap kolom
    var kolomData = daftarKolom.map(function (item) {
      var stat = utils.hitungStatUmum(item.riwayatLaga);
      return { item: item, stat: stat };
    });

    // Helper cari nilai terbaik untuk sorotan halus (null jika semua sama / < 2 angka)
    function cariIndeksTerbaik(ambilNilai, lebihRendahBaik) {
      var nilai = kolomData.map(ambilNilai);
      var valid = nilai.filter(function (v) { return v !== null && v !== undefined && !isNaN(v); });
      if (valid.length < 2) return [];
      var target = lebihRendahBaik ? Math.min.apply(null, valid) : Math.max.apply(null, valid);
      var semuaSama = valid.every(function (v) { return Math.abs(v - target) < 0.0001; });
      if (semuaSama) return [];
      var hasil = [];
      nilai.forEach(function (v, idx) {
        if (v !== null && v !== undefined && Math.abs(v - target) < 0.0001) hasil.push(idx);
      });
      return hasil;
    }

    function barisKelompok(kelompok, daftarBaris) {
      return daftarBaris.map(function (b, idxBaris) {
        var terbaik = b.nilaiNumerik ? cariIndeksTerbaik(b.nilaiNumerik, Boolean(b.lebihRendahBaik)) : [];
        var selKolom = kolomData.map(function (kd, i) {
          var isi = b.render(kd.item, kd.stat);
          var isBest = terbaik.indexOf(i) !== -1;
          var gaya = isBest ? 'background:var(--primary-soft);color:var(--primary-hover);font-weight:700' : '';
          return '<td class="num" style="' + gaya + '">' + isi + '</td>';
        }).join('');

        return (
          '<tr>' +
            (idxBaris === 0
              ? '<td rowspan="' + daftarBaris.length + '" style="font-weight:700;background:var(--bg-subtle);color:var(--text-secondary);vertical-align:top;min-width:130px">' + kelompok + '</td>'
              : '') +
            '<td style="font-weight:500;color:var(--text-secondary);min-width:190px">' + b.label + '</td>' +
            selKolom +
          '</tr>'
        );
      }).join('');
    }

    var headerKolom = kolomData.map(function (kd) {
      var it = kd.item;
      var badgePeran = it.adalahCalon
        ? '<span class="badge badge-primary" style="margin-top:4px">Calon Pemain</span>'
        : (it.terkunci ? '<span class="badge badge-neutral" style="margin-top:4px">Pemain Utama</span>' : '');
      var tombolKeluarkan = it.bisaDikeluarkan
        ? '<div style="margin-top:8px"><button type="button" class="btn btn-danger-soft btn-sm" data-keluarkan="' + it.id + '" data-track="Keluarkan ' + it.nama + '">✕ Keluarkan</button></div>'
        : '';

      return (
        '<th class="num" style="min-width:165px;vertical-align:top;background:' + (it.adalahCalon ? 'var(--primary-soft)' : 'var(--bg-subtle)') + '">' +
          '<div style="display:flex;flex-direction:column;align-items:center;gap:4px">' +
            '<div class="avatar ' + (it.adalahCalon ? '' : 'avatar-dark') + '" style="width:40px;height:40px;font-size:14px">' + utils.buatInisial(it.nama) + '</div>' +
            '<div style="font-size:14px;font-weight:700;color:var(--text-primary)">' + it.nama + '</div>' +
            '<div style="font-size:12px;color:var(--text-secondary);font-weight:500">' + (it.posisi || '-') + '</div>' +
            badgePeran +
            tombolKeluarkan +
          '</div>' +
        '</th>'
      );
    }).join('');

    var barisIdentitas = [
      { label: 'Posisi', render: function (p) { return p.posisi || '-'; } },
      { label: 'Nama', render: function (p) { return '<strong>' + p.nama + '</strong>'; } }
    ];
    if (tampilkanTimTerakhir) {
      barisIdentitas.push({ label: 'Tim Terakhir', render: function (p) { return p.timTerakhir || '-'; } });
    }
    barisIdentitas.push({ label: 'Jenis Kelamin', render: function (p) { return p.jenisKelamin || '-'; } });

    var html =
      '<div class="table-wrap">' +
        '<table class="data-table">' +
          '<thead>' +
            '<tr>' +
              '<th>Kelompok</th>' +
              '<th>Label</th>' +
              headerKolom +
            '</tr>' +
          '</thead>' +
          '<tbody>' +
            barisKelompok('Identitas', barisIdentitas) +
            barisKelompok('Data Fisik', [
              { label: 'Tinggi Badan', nilaiNumerik: function (k) { return k.item.tinggi; }, render: function (p) { return p.tinggi ? p.tinggi + ' cm' : '-'; } },
              { label: 'Berat Badan', render: function (p) { return p.berat ? p.berat + ' kg' : '-'; } },
              { label: 'Wingspan', nilaiNumerik: function (k) { return k.item.wingspan; }, render: function (p) { return p.wingspan ? p.wingspan + ' cm' : '-'; } }
            ]) +
            barisKelompok('Kemampuan Atletik', [
              { label: 'Kecepatan Lari', lebihRendahBaik: true, nilaiNumerik: function (k) { return k.item.kecepatanLari; }, render: function (p) { return p.kecepatanLari ? utils.formatAngka(p.kecepatanLari, 1) + ' detik' : '-'; } },
              { label: 'Tinggi Loncatan Maksimal', nilaiNumerik: function (k) { return k.item.loncatanMaks; }, render: function (p) { return p.loncatanMaks ? p.loncatanMaks + ' cm' : '-'; } }
            ]) +
            barisKelompok('Ringkasan Bermain', [
              { label: 'Jumlah Pertandingan Dimainkan', render: function (p, s) { return s.jumlahLaga > 0 ? s.jumlahLaga : '<span style="color:var(--text-muted)">Belum ada data</span>'; } }
            ]) +
            barisKelompok('Statistik Utama', [
              { label: 'PPG - Poin per pertandingan', nilaiNumerik: function (k) { return k.stat.ppg; }, render: function (p, s) { return utils.formatAngka(s.ppg, 1); } },
              { label: 'RPG - Rebound per pertandingan', nilaiNumerik: function (k) { return k.stat.rpg; }, render: function (p, s) { return utils.formatAngka(s.rpg, 1); } },
              { label: 'APG - Assist per pertandingan', nilaiNumerik: function (k) { return k.stat.apg; }, render: function (p, s) { return utils.formatAngka(s.apg, 1); } },
              { label: 'BPG - Block per pertandingan', nilaiNumerik: function (k) { return k.stat.bpg; }, render: function (p, s) { return utils.formatAngka(s.bpg, 1); } },
              { label: 'SPG - Steal per pertandingan', nilaiNumerik: function (k) { return k.stat.spg; }, render: function (p, s) { return utils.formatAngka(s.spg, 1); } },
              { label: 'TPG - Turnover per pertandingan', lebihRendahBaik: true, nilaiNumerik: function (k) { return k.stat.tpg; }, render: function (p, s) { return utils.formatAngka(s.tpg, 1); } }
            ]) +
            barisKelompok('Tembakan Lapangan (FG)', [
              { label: 'FG%', nilaiNumerik: function (k) { return k.stat.fgPct; }, render: function (p, s) { return utils.formatPersen(s.fg, s.fga, 2); } },
              { label: 'FG', render: function (p, s) { return s.jumlahLaga > 0 ? s.fg : '-'; } },
              { label: 'FGA', render: function (p, s) { return s.jumlahLaga > 0 ? s.fga : '-'; } }
            ]) +
            barisKelompok('Tembakan 3 Poin (3P)', [
              { label: '3P%', nilaiNumerik: function (k) { return k.stat.p3Pct; }, render: function (p, s) { return utils.formatPersen(s.p3, s.p3a, 2); } },
              { label: '3P', render: function (p, s) { return s.jumlahLaga > 0 ? s.p3 : '-'; } },
              { label: '3PA', render: function (p, s) { return s.jumlahLaga > 0 ? s.p3a : '-'; } }
            ]) +
            barisKelompok('Lemparan Bebas (FT)', [
              { label: 'FT%', nilaiNumerik: function (k) { return k.stat.ftPct; }, render: function (p, s) { return utils.formatPersen(s.ft, s.fta, 2); } },
              { label: 'FT', render: function (p, s) { return s.jumlahLaga > 0 ? s.ft : '-'; } },
              { label: 'FTA', render: function (p, s) { return s.jumlahLaga > 0 ? s.fta : '-'; } }
            ]) +
          '</tbody>' +
        '</table>' +
      '</div>';

    return html;
  }

  // PL04 — Pilih Pemain Pembanding (1 sampai 3 pemain lain, total maks 4)
  function renderPilih(container, params) {
    var utils = window.Spiritz.utils;
    if (params && params.basePlayerId && params.basePlayerId !== state.baseId) {
      state.baseId = params.basePlayerId;
      state.pilihanIds = [];
      state.halaman = 1;
    }

    var base = window.Spiritz.data.pemainTim.find(function (p) { return p.id === state.baseId; }) || window.Spiritz.data.pemainTim[0];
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

    var kartuHtml = potong.map(function (p) {
      var adalahBase = p.id === base.id;
      var terpilih = state.pilihanIds.indexOf(p.id) !== -1;
      var kelas = 'player-card' + (adalahBase ? ' is-locked' : (terpilih ? ' is-selected' : ''));

      var tombolHtml = '';
      if (adalahBase) {
        tombolHtml = '<span class="badge badge-neutral" style="justify-content:center;padding:8px 12px">Dari profil</span>';
      } else if (terpilih) {
        tombolHtml = '<button type="button" class="btn btn-primary btn-sm" data-toggle-pemain="' + p.id + '" data-track="PL04 Batal Pilih ' + p.nama + '">✓ Dipilih</button>';
      } else {
        tombolHtml = '<button type="button" class="btn btn-secondary btn-sm" data-toggle-pemain="' + p.id + '" ' + (batasPenuh ? 'disabled' : '') + ' data-track="PL04 Pilih ' + p.nama + '">Pilih untuk dibandingkan</button>';
      }

      return (
        '<article class="' + kelas + '">' +
          '<div class="player-card-head">' +
            '<div class="avatar">' + utils.buatInisial(p.nama) + '</div>' +
            '<div>' +
              '<div class="player-name">' + p.nama + '</div>' +
              '<div class="player-meta">Posisi: ' + p.posisi + '</div>' +
            '</div>' +
          '</div>' +
          tombolHtml +
        '</article>'
      );
    }).join('');

    var tombolHal = '';
    for (var i = 1; i <= totalHal; i++) {
      tombolHal += '<button type="button" class="page-btn ' + (i === state.halaman ? 'active' : '') + '" data-page="' + i + '">' + i + '</button>';
    }

    container.innerHTML =
      '<button type="button" class="page-back" id="pl04-kembali-profil">‹ Kembali ke Profil Pemain</button>' +

      '<div class="page-header">' +
        '<div>' +
          '<h1 class="page-title">Bandingkan Pemain</h1>' +
          '<p class="page-subtitle">Pilih 1 sampai 3 pemain lain untuk dibandingkan dengan <strong>' + base.nama + '</strong>.</p>' +
        '</div>' +
        '<div class="page-actions">' +
          '<span class="badge badge-primary" style="font-size:13px;padding:8px 14px">' + totalTerpilih + ' dari 4 pemain dipilih</span>' +
          '<button type="button" class="btn btn-primary" id="pl04-mulai-banding" ' + (state.pilihanIds.length < 1 ? 'disabled' : '') + ' data-track="PL04 Klik Bandingkan">Bandingkan</button>' +
        '</div>' +
      '</div>' +

      (batasPenuh ? '<div class="alert alert-info"><span>Batas maksimal 4 pemain tercapai. Batalkan pilihan salah satu pemain untuk memilih pemain lain.</span></div>' : '') +

      '<div class="filter-bar">' +
        '<div class="form-group grow">' +
          '<label class="form-label" for="pl04-cari">Daftar Pemain Tim</label>' +
          '<input id="pl04-cari" class="input" type="search" placeholder="Cari nama pemain" value="' + state.cari.replace(/"/g, '&quot;') + '" />' +
        '</div>' +
        '<div class="form-group" style="min-width:190px">' +
          '<label class="form-label" for="pl04-urut">Urutkan</label>' +
          '<select id="pl04-urut" class="select">' +
            '<option value="nama-asc" ' + (state.urut === 'nama-asc' ? 'selected' : '') + '>Nama A–Z</option>' +
            '<option value="nama-desc" ' + (state.urut === 'nama-desc' ? 'selected' : '') + '>Nama Z–A</option>' +
          '</select>' +
        '</div>' +
      '</div>' +

      '<div class="player-grid">' + kartuHtml + '</div>' +

      '<div class="pagination-bar">' +
        '<div class="pagination-info">Menampilkan ' + (total === 0 ? 0 : mulai + 1) + '–' + (mulai + potong.length) + ' dari ' + total + ' pemain</div>' +
        '<div class="pagination-controls">' +
          '<button type="button" class="page-btn" id="pl04-prev" ' + (state.halaman <= 1 ? 'disabled' : '') + '>‹ Sebelumnya</button>' +
          tombolHal +
          '<button type="button" class="page-btn" id="pl04-next" ' + (state.halaman >= totalHal ? 'disabled' : '') + '>Berikutnya ›</button>' +
        '</div>' +
      '</div>';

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

    container.querySelectorAll('[data-toggle-pemain]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var pid = btn.getAttribute('data-toggle-pemain');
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

    document.getElementById('pl04-prev').addEventListener('click', function () {
      if (state.halaman > 1) { state.halaman -= 1; renderPilih(container); }
    });
    document.getElementById('pl04-next').addEventListener('click', function () {
      if (state.halaman < totalHal) { state.halaman += 1; renderPilih(container); }
    });
  }

  // PL04 — Hasil Perbandingan Pemain Tim
  function renderHasil(container) {
    var semua = window.Spiritz.data.pemainTim;
    var base = semua.find(function (p) { return p.id === state.baseId; }) || semua[0];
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

    var adaKosong = daftarKolom.some(function (k) { return !k.riwayatLaga || k.riwayatLaga.length === 0; });

    container.innerHTML =
      '<button type="button" class="page-back" id="pl04-hasil-kembali">‹ Kembali ke Profil Pemain</button>' +
      '<div class="page-header">' +
        '<div>' +
          '<h1 class="page-title">Perbandingan Pemain</h1>' +
          '<p class="page-subtitle">Profil dan statistik umum ' + daftarKolom.length + ' pemain yang dipilih. Nilai tertinggi tiap metrik disorot oranye lembut.</p>' +
        '</div>' +
        '<div class="page-actions">' +
          '<button type="button" class="btn btn-secondary" id="pl04-ubah-pemain" data-track="PL04 Ubah Pemain">Ubah Pemain</button>' +
        '</div>' +
      '</div>' +

      (adaKosong ? '<div class="alert alert-warning"><span>Sebagian pemain belum memiliki data pertandingan, sehingga kolom statistiknya ditampilkan sebagai "-".</span></div>' : '') +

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
        state.pilihanIds = state.pilihanIds.filter(function (id) { return id !== pid; });
        if (state.pilihanIds.length === 0) {
          window.Spiritz.navigate('pl04-pilih', { basePlayerId: base.id });
        } else {
          renderHasil(container);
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
