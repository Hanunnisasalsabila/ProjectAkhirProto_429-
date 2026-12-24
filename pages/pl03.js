/* =========================================================
   HALAMAN PL03 — PERKEMBANGAN STATISTIK PEMAIN
   Mengacu pada board Skeleton PL03 (Rentang Waktu, Pilih Tanggal,
   Ringkasan Tren Periode Sebelumnya, Tabel Pertandingan)
   ========================================================= */

window.Spiritz = window.Spiritz || {};
window.Spiritz.pages = window.Spiritz.pages || {};

(function () {
  var state = {
    rentang: '5',        // '5', '10', '1m', '3m', '6m', '1y', 'all', 'custom'
    pilihTanggalBuka: false,
    tglMulai: '',
    tglAkhir: ''
  };

  var LABEL_RENTANG = {
    '5': '5 Pertandingan Terakhir',
    '10': '10 Pertandingan Terakhir',
    '1m': '1 Bulan Terakhir',
    '3m': '3 Bulan Terakhir',
    '6m': '6 Bulan Terakhir',
    '1y': 'Setahun Terakhir',
    'all': 'Semua Pertandingan',
    'custom': 'Rentang Tanggal Pilihan'
  };

  // Hitung tanggal mundur dari acuan terbaru (2026-11-15)
  var ACUAN_MS = new Date('2026-11-15T23:59:59').getTime();

  function ambilPeriode(semuaLaga) {
    var urut = (semuaLaga || []).slice().sort(function (a, b) {
      return b.tanggal.localeCompare(a.tanggal);
    });

    if (state.rentang === '5' || state.rentang === '10') {
      var n = parseInt(state.rentang, 10);
      return {
        sekarang: urut.slice(0, n),
        sebelumnya: urut.slice(n, n * 2)
      };
    }

    if (state.rentang === 'all') {
      return { sekarang: urut, sebelumnya: [] };
    }

    if (state.rentang === 'custom') {
      var hasil = urut.filter(function (g) {
        if (state.tglMulai && g.tanggal < state.tglMulai) return false;
        if (state.tglAkhir && g.tanggal > state.tglAkhir) return false;
        return true;
      });
      return { sekarang: hasil, sebelumnya: [] };
    }

    // Filter berbasis hari (1m=30, 3m=90, 6m=180, 1y=365)
    var hariMap = { '1m': 30, '3m': 90, '6m': 180, '1y': 365 };
    var durasiMs = (hariMap[state.rentang] || 30) * 86400000;
    var batasAwal = ACUAN_MS - durasiMs;
    var batasPrev = batasAwal - durasiMs;

    return {
      sekarang: urut.filter(function (g) {
        var t = new Date(g.tanggal + 'T12:00:00').getTime();
        return t >= batasAwal && t <= ACUAN_MS;
      }),
      sebelumnya: urut.filter(function (g) {
        var t = new Date(g.tanggal + 'T12:00:00').getTime();
        return t >= batasPrev && t < batasAwal;
      })
    };
  }

  // Render badge perbandingan nilai sekarang vs periode sebelumnya
  function renderDelta(nilaiNow, nilaiPrev, adalahPersen, lebihRendahBaik) {
    var utils = window.Spiritz.utils;
    if (nilaiPrev === null || nilaiPrev === undefined || nilaiNow === null || nilaiNow === undefined) {
      return '<div class="stat-desc" style="margin-top:4px;color:var(--text-muted)">Belum ada pembanding</div>';
    }
    var diff = Number((nilaiNow - nilaiPrev).toFixed(1));
    var satuan = adalahPersen ? ' poin' : '';
    var teksPrev = adalahPersen ? utils.formatAngka(nilaiPrev, 1) + '%' : utils.formatAngka(nilaiPrev, 1);

    if (Math.abs(diff) < 0.05) {
      return '<div class="stat-desc" style="margin-top:4px"><strong>= sama</strong> · dari ' + teksPrev + '</div>';
    }

    var naik = diff > 0;
    var membaik = lebihRendahBaik ? !naik : naik;
    var warna = membaik ? 'var(--success)' : 'var(--danger)';
    var panah = naik ? '▲ +' : '▼ −';
    var tambahan = (lebihRendahBaik && !naik) ? ' · membaik' : '';

    return (
      '<div class="stat-desc" style="margin-top:4px">' +
        '<strong style="color:' + warna + '">' + panah + utils.formatAngka(Math.abs(diff), 1) + satuan + '</strong>' +
        ' <span style="color:var(--text-secondary)">dari ' + teksPrev + tambahan + '</span>' +
      '</div>'
    );
  }

  function render(container, params) {
    var utils = window.Spiritz.utils;
    var pemain = window.Spiritz.data.pemainTim.find(function (p) {
      return p.id === (params && params.playerId);
    }) || window.Spiritz.data.pemainTim[0];

    var periode = ambilPeriode(pemain.riwayatLaga);
    var lagaSekarang = periode.sekarang;
    var lagaSebelumnya = periode.sebelumnya;

    var statNow = utils.hitungStatUmum(lagaSekarang);
    var statPrev = utils.hitungStatUmum(lagaSebelumnya);
    var adaPrev = statPrev.jumlahLaga > 0;

    var opsiRentang = ['5', '10', '1m', '3m', '6m', '1y', 'all'].map(function (k) {
      return '<option value="' + k + '" ' + (state.rentang === k ? 'selected' : '') + '>' + LABEL_RENTANG[k] + '</option>';
    }).join('');

    // Form Pilih Tanggal (muncul saat tombol Pilih Tanggal dibuka)
    var panelTanggalHtml = state.pilihTanggalBuka
      ? '<div class="card" style="margin-bottom:16px;padding:16px">' +
          '<div class="filter-bar" style="margin-bottom:0">' +
            '<div class="form-group">' +
              '<label class="form-label" for="pl03-mulai">Tanggal Mulai</label>' +
              '<input id="pl03-mulai" type="date" class="input" value="' + state.tglMulai + '" />' +
            '</div>' +
            '<div class="form-group">' +
              '<label class="form-label" for="pl03-akhir">Tanggal Akhir</label>' +
              '<input id="pl03-akhir" type="date" class="input" value="' + state.tglAkhir + '" />' +
            '</div>' +
            '<button type="button" class="btn btn-primary" id="pl03-terapkan-tgl">Terapkan Tanggal</button>' +
            '<button type="button" class="btn btn-secondary" id="pl03-reset-tgl">Reset</button>' +
          '</div>' +
        '</div>'
      : '';

    // Blok ringkasan dan tabel
    var isiUtamaHtml = '';
    if (lagaSekarang.length === 0) {
      isiUtamaHtml =
        '<div class="empty-state">' +
          '<h3>Tidak ada pertandingan pada rentang ini</h3>' +
          '<p>Belum ada catatan pertandingan untuk ' + pemain.nama + ' pada filter waktu yang dipilih.</p>' +
          '<button type="button" class="btn btn-secondary" id="pl03-lihat-semua">Tampilkan Semua Pertandingan</button>' +
        '</div>';
    } else {
      var ringkasanHtml =
        '<div class="card" style="margin-bottom:20px">' +
          '<h2 class="card-title">Ringkasan ' + LABEL_RENTANG[state.rentang] + '</h2>' +
          '<p class="card-subtitle">Rata-rata per pertandingan dari <strong>' + statNow.jumlahLaga + '</strong> pertandingan yang dimainkan' +
            (adaPrev ? ', dibanding ' + lagaSebelumnya.length + ' pertandingan sebelumnya.' : '.') +
          '</p>' +

          '<div class="section-heading">Serangan</div>' +
          '<div class="stat-grid-6" style="grid-template-columns:repeat(5,minmax(0,1fr));margin-bottom:18px">' +
            '<div class="stat-card highlight"><div class="stat-label">Point</div><div class="stat-value accent">' + utils.formatAngka(statNow.ppg, 1) + '</div>' + renderDelta(statNow.ppg, adaPrev ? statPrev.ppg : null, false, false) + '</div>' +
            '<div class="stat-card"><div class="stat-label">Assist</div><div class="stat-value">' + utils.formatAngka(statNow.apg, 1) + '</div>' + renderDelta(statNow.apg, adaPrev ? statPrev.apg : null, false, false) + '</div>' +
            '<div class="stat-card"><div class="stat-label">FG%</div><div class="stat-value">' + utils.formatPersen(statNow.fg, statNow.fga, 1) + '</div>' + renderDelta(statNow.fgPct, adaPrev ? statPrev.fgPct : null, true, false) + '</div>' +
            '<div class="stat-card"><div class="stat-label">3P%</div><div class="stat-value">' + utils.formatPersen(statNow.p3, statNow.p3a, 1) + '</div>' + renderDelta(statNow.p3Pct, adaPrev ? statPrev.p3Pct : null, true, false) + '</div>' +
            '<div class="stat-card"><div class="stat-label">FT%</div><div class="stat-value">' + utils.formatPersen(statNow.ft, statNow.fta, 1) + '</div>' + renderDelta(statNow.ftPct, adaPrev ? statPrev.ftPct : null, true, false) + '</div>' +
          '</div>' +

          '<div class="info-grid-2" style="margin-bottom:12px">' +
            '<div>' +
              '<div class="section-heading">Pertahanan</div>' +
              '<div class="stat-grid-3">' +
                '<div class="stat-card"><div class="stat-label">Rebound</div><div class="stat-value">' + utils.formatAngka(statNow.rpg, 1) + '</div>' + renderDelta(statNow.rpg, adaPrev ? statPrev.rpg : null, false, false) + '</div>' +
                '<div class="stat-card"><div class="stat-label">Steal</div><div class="stat-value">' + utils.formatAngka(statNow.spg, 1) + '</div>' + renderDelta(statNow.spg, adaPrev ? statPrev.spg : null, false, false) + '</div>' +
                '<div class="stat-card"><div class="stat-label">Block</div><div class="stat-value">' + utils.formatAngka(statNow.bpg, 1) + '</div>' + renderDelta(statNow.bpg, adaPrev ? statPrev.bpg : null, false, false) + '</div>' +
              '</div>' +
            '</div>' +
            '<div>' +
              '<div class="section-heading">Kesalahan</div>' +
              '<div class="stat-card"><div class="stat-label">Turnover</div><div class="stat-value">' + utils.formatAngka(statNow.tpg, 1) + '</div>' + renderDelta(statNow.tpg, adaPrev ? statPrev.tpg : null, false, true) + '</div>' +
            '</div>' +
          '</div>' +
          '<div class="helper-text">▲ naik · ▼ turun · = sama, dibanding periode sebelumnya yang sama panjang. Turnover turun berarti membaik.</div>' +
        '</div>';

      // Baris tabel pertandingan
      var barisHtml = lagaSekarang.map(function (g) {
        var infoCell =
          '<td>' +
            '<div style="font-weight:700;color:var(--text-primary)">' + utils.formatTanggal(g.tanggal, false) + '</div>' +
            '<div style="font-weight:600;color:var(--primary-hover)">' + g.lawan + '</div>' +
            '<div style="font-size:12px;color:var(--text-secondary)">' + g.tempat + ' · ' + g.jenis + '</div>' +
          '</td>' +
          '<td><span class="badge ' + (g.lineup === 'Starter' ? 'badge-primary' : 'badge-neutral') + '">' + g.lineup + '</span></td>' +
          '<td><span class="badge ' + (g.bermain ? 'badge-success' : 'badge-neutral') + '">' + (g.bermain ? 'Bermain' : 'Tidak bermain') + '</span></td>';

        var aksiCell =
          '<td class="num"><button type="button" class="btn btn-secondary btn-sm" data-detail-laga="' + g.matchId + '" data-track="PL03 Detail Laga ' + g.lawan + '">Detail</button></td>';

        if (!g.bermain) {
          return '<tr>' + infoCell + '<td colspan="15" class="empty-cell">Tidak ada statistik</td>' + aksiCell + '</tr>';
        }

        return (
          '<tr>' +
            infoCell +
            '<td class="num"><strong>' + utils.hitungPoin(g) + '</strong></td>' +
            '<td class="num">' + g.ast + '</td>' +
            '<td class="num">' + g.fg + '</td>' +
            '<td class="num">' + g.fga + '</td>' +
            '<td class="num pct-col">' + utils.formatPersen(g.fg, g.fga, 1) + '</td>' +
            '<td class="num">' + g.p3 + '</td>' +
            '<td class="num">' + g.p3a + '</td>' +
            '<td class="num pct-col">' + utils.formatPersen(g.p3, g.p3a, 1) + '</td>' +
            '<td class="num">' + g.ft + '</td>' +
            '<td class="num">' + g.fta + '</td>' +
            '<td class="num pct-col">' + utils.formatPersen(g.ft, g.fta, 1) + '</td>' +
            '<td class="num">' + g.reb + '</td>' +
            '<td class="num">' + g.stl + '</td>' +
            '<td class="num">' + g.blk + '</td>' +
            '<td class="num">' + g.to + '</td>' +
            aksiCell +
          '</tr>'
        );
      }).join('');

      isiUtamaHtml =
        ringkasanHtml +
        '<div class="table-wrap">' +
          '<table class="data-table">' +
            '<thead>' +
              '<tr>' +
                '<th rowspan="2">Informasi Pertandingan</th>' +
                '<th colspan="2" class="num">Peran di Pertandingan</th>' +
                '<th colspan="11" class="num">Serangan</th>' +
                '<th colspan="3" class="num">Pertahanan</th>' +
                '<th class="num">Kesalahan</th>' +
                '<th rowspan="2" class="num">Aksi</th>' +
              '</tr>' +
              '<tr>' +
                '<th>Status Lineup</th><th>Status Bermain</th>' +
                '<th class="num">Point</th><th class="num">Assist</th>' +
                '<th class="num">FG</th><th class="num">FGA</th><th class="num pct-col">FG%</th>' +
                '<th class="num">3P</th><th class="num">3PA</th><th class="num pct-col">3P%</th>' +
                '<th class="num">FT</th><th class="num">FTA</th><th class="num pct-col">FT%</th>' +
                '<th class="num">Rebound</th><th class="num">Steal</th><th class="num">Block</th>' +
                '<th class="num">Turnover</th>' +
              '</tr>' +
            '</thead>' +
            '<tbody>' + barisHtml + '</tbody>' +
          '</table>' +
        '</div>' +
        '<div class="helper-text" style="margin-top:10px">Menampilkan ' + lagaSekarang.length + ' pertandingan (terbaru di atas). Kolom abu-abu = persentase: FG% = FG ÷ FGA, 3P% = 3P ÷ 3PA, FT% = FT ÷ FTA. "-" berarti belum ada percobaan.</div>';
    }

    container.innerHTML =
      '<button type="button" class="page-back" id="pl03-kembali">‹ Kembali ke Profil Pemain</button>' +
      '<div class="page-header">' +
        '<div>' +
          '<h1 class="page-title">Perkembangan Statistik</h1>' +
          '<p class="page-subtitle">' + pemain.nama + ' · ' + pemain.posisi + '</p>' +
        '</div>' +
        '<div class="page-actions">' +
          '<div class="form-group" style="min-width:220px">' +
            '<label class="form-label" for="pl03-rentang">Rentang Waktu</label>' +
            '<select id="pl03-rentang" class="select" data-track="PL03 Ubah Rentang Waktu">' +
              opsiRentang +
              (state.rentang === 'custom' ? '<option value="custom" selected>Rentang Tanggal Pilihan</option>' : '') +
            '</select>' +
          '</div>' +
          '<button type="button" class="btn ' + (state.pilihTanggalBuka ? 'btn-primary' : 'btn-secondary') + '" id="pl03-toggle-tgl" style="align-self:flex-end" data-track="PL03 Pilih Tanggal">Pilih Tanggal</button>' +
        '</div>' +
      '</div>' +
      panelTanggalHtml +
      isiUtamaHtml;

    // Pasang aksi tombol & filter
    document.getElementById('pl03-kembali').addEventListener('click', function () {
      window.Spiritz.navigate('pl01-profil', { playerId: pemain.id });
    });

    document.getElementById('pl03-rentang').addEventListener('change', function (e) {
      state.rentang = e.target.value;
      if (state.rentang !== 'custom') state.pilihTanggalBuka = false;
      render(container, params);
    });

    document.getElementById('pl03-toggle-tgl').addEventListener('click', function () {
      state.pilihTanggalBuka = !state.pilihTanggalBuka;
      render(container, params);
    });

    var btnTerapkan = document.getElementById('pl03-terapkan-tgl');
    if (btnTerapkan) {
      btnTerapkan.addEventListener('click', function () {
        state.tglMulai = document.getElementById('pl03-mulai').value;
        state.tglAkhir = document.getElementById('pl03-akhir').value;
        state.rentang = 'custom';
        render(container, params);
      });
    }

    var btnResetTgl = document.getElementById('pl03-reset-tgl');
    if (btnResetTgl) {
      btnResetTgl.addEventListener('click', function () {
        state.tglMulai = '';
        state.tglAkhir = '';
        state.rentang = '5';
        state.pilihTanggalBuka = false;
        render(container, params);
      });
    }

    var btnLihatSemua = document.getElementById('pl03-lihat-semua');
    if (btnLihatSemua) {
      btnLihatSemua.addEventListener('click', function () {
        state.rentang = 'all';
        state.pilihTanggalBuka = false;
        render(container, params);
      });
    }

    container.querySelectorAll('[data-detail-laga]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        window.Spiritz.navigate('pl02', {
          playerId: pemain.id,
          matchId: btn.getAttribute('data-detail-laga')
        });
      });
    });
  }

  window.Spiritz.pages.pl03 = { render: render };
})();
