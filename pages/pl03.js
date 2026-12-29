/* =========================================================
   HALAMAN PL03 — PERKEMBANGAN STATISTIK PEMAIN
   Mengacu pada board Skeleton & Hi-Fi PL03 (6 layar):
   5 Pertandingan Terakhir, Dropdown Rentang Waktu, Popover Pilih Tanggal,
   Semua Pertandingan (paginasi 10/hal), Rentang Kosong, dan Data Gagal Dimuat.
   ========================================================= */

window.Spiritz = window.Spiritz || {};
window.Spiritz.pages = window.Spiritz.pages || {};

(function () {
  var state = {
    playerId: '',
    rentang: '5',
    dropdownBuka: false,
    pilihTanggalBuka: false,
    tglMulai: '',
    tglAkhir: '',
    draftMulai: '2026-10-01',
    draftAkhir: '2026-10-31',
    errorTanggal: '',
    halaman: 1,
    perHalaman: 10
  };

  var OPSI_RENTANG = [
    { value: '5', label: '5 Pertandingan Terakhir' },
    { value: '10', label: '10 Pertandingan Terakhir' },
    { value: '1m', label: '1 Bulan Terakhir' },
    { value: '3m', label: '3 Bulan Terakhir' },
    { value: '6m', label: '6 Bulan Terakhir' },
    { value: '1y', label: 'Setahun Terakhir' },
    { value: 'all', label: 'Semua Pertandingan' }
  ];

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

  function labelRentangAktif(utils) {
    if (state.rentang === 'custom') {
      if (state.tglMulai && state.tglAkhir) {
        return utils.formatTanggal(state.tglMulai, true) + ' – ' + utils.formatTanggal(state.tglAkhir, true);
      }
      if (state.tglMulai) return 'Mulai ' + utils.formatTanggal(state.tglMulai, true);
      if (state.tglAkhir) return 'Sampai ' + utils.formatTanggal(state.tglAkhir, true);
      return LABEL_RENTANG.custom;
    }
    return LABEL_RENTANG[state.rentang] || LABEL_RENTANG['5'];
  }

  function ambilPeriode(semuaLaga) {
    var urut = (semuaLaga || []).slice().sort(function (a, b) {
      return String(b.tanggal || '').localeCompare(String(a.tanggal || ''));
    });

    if (state.rentang === '5' || state.rentang === '10') {
      var n = parseInt(state.rentang, 10);
      return {
        sekarang: urut.slice(0, n),
        sebelumnya: urut.slice(n, n * 2),
        labelPembanding: n + ' pertandingan sebelumnya'
      };
    }

    if (state.rentang === 'all') {
      return { sekarang: urut, sebelumnya: [], labelPembanding: '' };
    }

    if (state.rentang === 'custom') {
      var hasil = urut.filter(function (g) {
        if (state.tglMulai && g.tanggal < state.tglMulai) return false;
        if (state.tglAkhir && g.tanggal > state.tglAkhir) return false;
        return true;
      });
      return { sekarang: hasil, sebelumnya: [], labelPembanding: '' };
    }

    var tglAcuan = (urut.length > 0 && urut[0].tanggal) ? urut[0].tanggal : '2026-11-14';
    var acuanMs = new Date(tglAcuan + 'T23:59:59').getTime();
    var hariMap = { '1m': 30, '3m': 90, '6m': 180, '1y': 365 };
    var durasiMs = (hariMap[state.rentang] || 30) * 86400000;
    var batasAwal = acuanMs - durasiMs;
    var batasPrev = batasAwal - durasiMs;

    return {
      sekarang: urut.filter(function (g) {
        var t = new Date(g.tanggal + 'T12:00:00').getTime();
        return t >= batasAwal && t <= acuanMs;
      }),
      sebelumnya: urut.filter(function (g) {
        var t = new Date(g.tanggal + 'T12:00:00').getTime();
        return t >= batasPrev && t < batasAwal;
      }),
      labelPembanding: 'periode sebelumnya'
    };
  }

  // Render perbandingan nilai sekarang vs periode sebelumnya (sesuai Hi-Fi PL03)
  function renderDelta(nilaiNow, nilaiPrev, adalahPersen, lebihRendahBaik) {
    var utils = window.Spiritz.utils;
    if (nilaiPrev === null || nilaiPrev === undefined || nilaiNow === null || nilaiNow === undefined) {
      return '<div class="pl03-delta-wrap"><span class="text-caption text-subtle">Belum ada pembanding</span></div>';
    }
    var diff = Number((nilaiNow - nilaiPrev).toFixed(1));
    var satuan = adalahPersen ? ' poin' : '';
    var teksPrev = adalahPersen ? utils.formatAngka(nilaiPrev, 1) + '%' : utils.formatAngka(nilaiPrev, 1);

    if (Math.abs(diff) < 0.05) {
      return (
        '<div class="pl03-delta-wrap">' +
          '<span class="text-caption-semibold">= sama</span>' +
          '<span class="text-caption text-muted">dari ' + teksPrev + '</span>' +
        '</div>'
      );
    }

    var naik = diff > 0;
    var panah = naik ? '▲ +' : '▼ -';
    var tambahan = (lebihRendahBaik && !naik) ? ' · membaik' : '';

    return (
      '<div class="pl03-delta-wrap">' +
        '<span class="text-caption-semibold tabular-nums">' + panah + utils.formatAngka(Math.abs(diff), 1) + satuan + '</span>' +
        '<span class="text-caption text-muted">dari ' + teksPrev + tambahan + '</span>' +
      '</div>'
    );
  }

  function renderTile(label, nilaiTeks, deltaHtml, tampilkanDelta) {
    return (
      '<div class="pl03-stat-tile">' +
        '<div class="text-caption text-muted">' + label + '</div>' +
        '<div class="text-h3 tabular-nums">' + nilaiTeks + '</div>' +
        (tampilkanDelta ? deltaHtml : '') +
      '</div>'
    );
  }

  function render(container, params) {
    var utils = window.Spiritz.utils;
    var ui = window.Spiritz.ui;
    var pemain = window.Spiritz.data.pemainTim.find(function (p) {
      return p.id === (params && params.playerId);
    }) || window.Spiritz.data.pemainTim[0];

    if (state.playerId !== pemain.id) {
      state.playerId = pemain.id;
      state.halaman = 1;
      state.dropdownBuka = false;
      state.pilihTanggalBuka = false;
      state.errorTanggal = '';
    }

    var gagalDimuat = Boolean(params && (params.error === '1' || params.error === 1 || params.error === true)) || Boolean(window.Spiritz.net && window.Spiritz.net.isOffline());
    var riwayatLengkap = utils.ambilRiwayatLengkap(pemain);
    var periode = ambilPeriode(riwayatLengkap);
    var lagaSekarang = periode.sekarang;
    var lagaSebelumnya = periode.sebelumnya;

    var statNow = utils.hitungStatUmum(lagaSekarang);
    var statPrev = utils.hitungStatUmum(lagaSebelumnya);
    var adaPrev = statPrev.jumlahLaga > 0;
    var adalahSemua = state.rentang === 'all';
    var tidakMainCount = lagaSekarang.length - statNow.jumlahLaga;

    // Dropdown kustom Rentang Waktu (Layar 2)
    var dropdownMenuHtml = state.dropdownBuka
      ? '<div class="pl03-dropdown-menu" role="listbox" id="pl03-rentang-menu">' +
          OPSI_RENTANG.map(function (op) {
            var aktif = state.rentang === op.value;
            return (
              '<button type="button" role="option" aria-selected="' + (aktif ? 'true' : 'false') + '" class="pl03-dropdown-item text-body-small' + (aktif ? ' text-body-small-semibold is-active' : '') + '" data-rentang-opsi="' + op.value + '" data-testid="opt-rentang-' + op.value + '">' +
                '<span>' + op.label + '</span>' +
                (aktif ? '<span>✓</span>' : '') +
              '</button>'
            );
          }).join('') +
        '</div>'
      : '';

    // Popover Pilih Rentang Tanggal (Layar 3)
    var popoverTanggalHtml = state.pilihTanggalBuka
      ? '<div class="pl03-date-popover" id="pl03-date-popover">' +
          '<div class="text-body-semibold">Pilih Rentang Tanggal</div>' +
          '<div class="pl03-date-inputs">' +
            ui.Input({
              id: 'pl03-mulai',
              label: 'Dari tanggal',
              type: 'date',
              value: state.draftMulai,
              testId: 'input-dari-tanggal'
            }) +
            ui.Input({
              id: 'pl03-akhir',
              label: 'Sampai tanggal',
              type: 'date',
              value: state.draftAkhir,
              testId: 'input-sampai-tanggal'
            }) +
          '</div>' +
          (state.errorTanggal
            ? '<div class="error-text text-caption">' + state.errorTanggal + '</div>'
            : '<div class="text-caption text-muted">Menampilkan pertandingan yang dimainkan pada rentang ini.</div>') +
          '<div class="pl03-date-actions">' +
            ui.Button({ label: 'Tutup', variant: 'secondary', size: 'M', id: 'pl03-tutup-tgl', testId: 'btn-tutup-tanggal' }) +
            ui.Button({ label: 'Terapkan', variant: 'primary', size: 'M', id: 'pl03-terapkan-tgl', testId: 'btn-terapkan-tanggal', track: 'PL03 Terapkan Tanggal' }) +
          '</div>' +
        '</div>'
      : '';

    var isiUtamaHtml = '';

    // Layar 6: State Data Gagal Dimuat (#pelatih/pl03?playerId=p1&error=1)
    if (gagalDimuat) {
      isiUtamaHtml = ui.Card({
        className: 'error-state-card',
        content:
          '<div class="error-icon-circle">' + ui.icon('warning', 20) + '</div>' +
          '<h2 class="card-title text-h3">Data gagal dimuat</h2>' +
          '<p class="card-subtitle text-body-small">Daftar pertandingan belum bisa ditampilkan. Periksa<br/>koneksi, lalu coba lagi.</p>' +
          ui.Button({
            label: 'Coba lagi',
            variant: 'primary',
            size: 'M',
            id: 'pl03-coba-lagi',
            testId: 'btn-coba-lagi',
            track: 'PL03 Coba Lagi'
          })
      });
    } else if (lagaSekarang.length === 0) {
      // Layar 5: Rentang Kosong
      isiUtamaHtml =
        '<div class="empty-state pl03-empty-box">' +
          '<h2 class="text-h4">Tidak ada pertandingan di rentang waktu ini</h2>' +
          '<p class="text-body-small text-muted">Coba pilih rentang waktu yang lebih panjang.</p>' +
        '</div>';
    } else {
      // Layar 1 & 4: Ringkasan + Tabel 3 baris header + Paginasi (jika > 10)
      var subjudulRingkasan = '';
      if (adalahSemua) {
        subjudulRingkasan = 'Rata-rata per pertandingan dari ' + statNow.jumlahLaga + ' pertandingan yang dimainkan' +
          (tidakMainCount > 0 ? ' (' + tidakMainCount + ' pertandingan tidak bermain tidak dihitung).' : '.');
      } else if (adaPrev && periode.labelPembanding) {
        subjudulRingkasan = 'Rata-rata per pertandingan dari ' + statNow.jumlahLaga + ' pertandingan yang dimainkan, dibanding ' + periode.labelPembanding + '.';
      } else {
        subjudulRingkasan = 'Rata-rata per pertandingan dari ' + statNow.jumlahLaga + ' pertandingan yang dimainkan.';
      }

      var tampilDelta = !adalahSemua;
      var judulRingkasan = 'Ringkasan ' + (state.rentang === 'custom' ? labelRentangAktif(utils) : LABEL_RENTANG[state.rentang]);

      var ringkasanHtml = ui.Card({
        title: judulRingkasan,
        subtitle: subjudulRingkasan,
        content:
          '<div class="pl03-summary-groups">' +
            '<div class="pl03-group pl03-group-attack">' +
              '<div class="text-caption text-muted">Serangan</div>' +
              '<div class="pl03-tiles-row">' +
                renderTile('Point', utils.formatAngka(statNow.ppg, 1), renderDelta(statNow.ppg, adaPrev ? statPrev.ppg : null, false, false), tampilDelta) +
                renderTile('Assist', utils.formatAngka(statNow.apg, 1), renderDelta(statNow.apg, adaPrev ? statPrev.apg : null, false, false), tampilDelta) +
                renderTile('FG%', utils.formatPersen(statNow.fg, statNow.fga, 1), renderDelta(statNow.fgPct, adaPrev ? statPrev.fgPct : null, true, false), tampilDelta) +
                renderTile('3P%', utils.formatPersen(statNow.p3, statNow.p3a, 1), renderDelta(statNow.p3Pct, adaPrev ? statPrev.p3Pct : null, true, false), tampilDelta) +
                renderTile('FT%', utils.formatPersen(statNow.ft, statNow.fta, 1), renderDelta(statNow.ftPct, adaPrev ? statPrev.ftPct : null, true, false), tampilDelta) +
              '</div>' +
            '</div>' +

            '<div class="pl03-group-vdiv"></div>' +

            '<div class="pl03-group pl03-group-defense">' +
              '<div class="text-caption text-muted">Pertahanan</div>' +
              '<div class="pl03-tiles-row">' +
                renderTile('Rebound', utils.formatAngka(statNow.rpg, 1), renderDelta(statNow.rpg, adaPrev ? statPrev.rpg : null, false, false), tampilDelta) +
                renderTile('Steal', utils.formatAngka(statNow.spg, 1), renderDelta(statNow.spg, adaPrev ? statPrev.spg : null, false, false), tampilDelta) +
                renderTile('Block', utils.formatAngka(statNow.bpg, 1), renderDelta(statNow.bpg, adaPrev ? statPrev.bpg : null, false, false), tampilDelta) +
              '</div>' +
            '</div>' +

            '<div class="pl03-group-vdiv"></div>' +

            '<div class="pl03-group pl03-group-error">' +
              '<div class="text-caption text-muted">Kesalahan</div>' +
              '<div class="pl03-tiles-row">' +
                renderTile('Turnover', utils.formatAngka(statNow.tpg, 1), renderDelta(statNow.tpg, adaPrev ? statPrev.tpg : null, false, true), tampilDelta) +
              '</div>' +
            '</div>' +
          '</div>' +

          (adalahSemua
            ? '<div class="pl03-summary-legend text-caption text-muted">Ringkasan semua pertandingan tidak dibandingkan dengan periode sebelumnya.</div>'
            : '<div class="pl03-summary-legend text-caption text-muted">' +
                '<div>▲ naik · ▼ turun · = sama, dibanding periode sebelumnya yang sama panjang. &nbsp;&nbsp; Turnover turun berarti membaik.</div>' +
                '<div>Tanpa data pembanding tertulis "Belum ada pembanding".</div>' +
              '</div>')
      });

      var totalBaris = lagaSekarang.length;
      var totalHal = Math.max(1, Math.ceil(totalBaris / state.perHalaman));
      if (state.halaman > totalHal) state.halaman = totalHal;
      var mulaiBaris = (state.halaman - 1) * state.perHalaman;
      var lagaHalaman = totalBaris > state.perHalaman
        ? lagaSekarang.slice(mulaiBaris, mulaiBaris + state.perHalaman)
        : lagaSekarang;

      var barisHtml = lagaHalaman.map(function (g) {
        var infoCell =
          '<td class="pl03-td-info">' +
            '<div class="text-caption-semibold">' + utils.formatTanggal(g.tanggal, false) + '</div>' +
            '<button type="button" class="pl03-lawan-link text-body-small-semibold" data-detail-laga="' + g.idPertandingan + '" data-testid="link-lawan-' + g.idPertandingan + '" data-track="PL03 Lawan ' + g.lawan + '">' +
              '<span>' + g.lawan + '</span><span aria-hidden="true">›</span>' +
            '</button>' +
            '<div class="text-caption text-muted">' + g.tempat + ' · ' + g.jenis + '</div>' +
          '</td>' +
          '<td class="pl03-td-role text-body-small">' + g.peran + '</td>' +
          '<td class="pl03-td-role-end text-body-small' + (g.bermain ? '' : ' text-muted') + '">' + (g.bermain ? 'Bermain' : 'Tidak bermain') + '</td>';

        var aksiCell =
          '<td class="pl03-td-aksi">' +
            ui.Button({
              label: 'Detail',
              variant: 'link',
              testId: 'btn-detail-' + g.idPertandingan,
              attrs: { 'data-detail-laga': g.idPertandingan },
              track: 'PL03 Detail Laga ' + g.lawan
            }) +
          '</td>';

        var rowAttrs = ' class="pl03-row-clickable" data-row-laga="' + g.idPertandingan + '" data-testid="row-laga-' + g.idPertandingan + '"';

        if (!g.bermain) {
          return '<tr' + rowAttrs + '>' + infoCell + '<td colspan="15" class="pl03-empty-row-cell text-body-small">Tidak ada statistik</td>' + aksiCell + '</tr>';
        }

        return (
          '<tr' + rowAttrs + '>' +
            infoCell +
            '<td class="pl03-td-num text-body-small">' + utils.hitungPoin(g) + '</td>' +
            '<td class="pl03-td-num text-body-small">' + g.ast + '</td>' +
            '<td class="pl03-td-num text-body-small">' + g.fg + '</td>' +
            '<td class="pl03-td-num text-body-small">' + g.fga + '</td>' +
            '<td class="pl03-pct-col text-body-small">' + utils.formatPersen(g.fg, g.fga, 1) + '</td>' +
            '<td class="pl03-td-num text-body-small">' + g.p3 + '</td>' +
            '<td class="pl03-td-num text-body-small">' + g.p3a + '</td>' +
            '<td class="pl03-pct-col text-body-small">' + utils.formatPersen(g.p3, g.p3a, 1) + '</td>' +
            '<td class="pl03-td-num text-body-small">' + g.ft + '</td>' +
            '<td class="pl03-td-num text-body-small">' + g.fta + '</td>' +
            '<td class="pl03-pct-col text-body-small">' + utils.formatPersen(g.ft, g.fta, 1) + '</td>' +
            '<td class="pl03-td-num text-body-small">' + g.reb + '</td>' +
            '<td class="pl03-td-num text-body-small">' + g.stl + '</td>' +
            '<td class="pl03-td-num text-body-small">' + g.blk + '</td>' +
            '<td class="pl03-td-num text-body-small">' + g.to + '</td>' +
            aksiCell +
          '</tr>'
        );
      }).join('');

      var footerTabelHtml = totalBaris > state.perHalaman
        ? '<div class="pl03-table-footer">' +
            ui.Pagination({
              page: state.halaman,
              totalPages: totalHal,
              infoText: 'Menampilkan ' + (mulaiBaris + 1) + '–' + (mulaiBaris + lagaHalaman.length) + ' dari ' + totalBaris + ' pertandingan',
              prevId: 'pl03-prev',
              nextId: 'pl03-next'
            }) +
            '<div class="pl03-legend-row text-caption text-muted">' +
              '<span class="pl03-legend-item"><span class="pl03-legend-swatch"></span><span>Kolom abu-abu = persentase: FG% = FG ÷ FGA, 3P% = 3P ÷ 3PA, FT% = FT ÷ FTA.</span></span>' +
              '<span>"-" pada persentase = belum ada percobaan.</span>' +
              '<span>Terbaru di atas.</span>' +
            '</div>' +
          '</div>'
        : '<div class="pl03-table-footer">' +
            '<div class="pl03-legend-row text-caption text-muted">' +
              '<span class="text-caption-semibold">Menampilkan ' + totalBaris + ' dari ' + totalBaris + ' pertandingan</span>' +
              '<span class="pl03-legend-item"><span class="pl03-legend-swatch"></span><span>Kolom abu-abu = persentase: FG% = FG ÷ FGA, 3P% = 3P ÷ 3PA, FT% = FT ÷ FTA.</span></span>' +
            '</div>' +
            '<div class="pl03-legend-row text-caption text-muted">' +
              '<span>"-" pada persentase = belum ada percobaan.</span>' +
              '<span>Terbaru di atas.</span>' +
            '</div>' +
          '</div>';

      var tabelHtml =
        '<div class="pl03-table-section">' +
          '<div class="text-body-small text-muted">Pilih pertandingan untuk melihat statistik lengkapnya.</div>' +
          '<div class="pl03-table-card">' +
            '<div class="pl03-table-scroll">' +
              '<table class="pl03-table">' +
                '<thead>' +
                  '<tr class="text-caption">' +
                    '<th rowspan="3" class="pl03-th-left">Informasi Pertandingan</th>' +
                    '<th colspan="2">Peran di Pertandingan</th>' +
                    '<th colspan="11">Serangan</th>' +
                    '<th colspan="3">Pertahanan</th>' +
                    '<th>Kesalahan</th>' +
                    '<th rowspan="3" class="pl03-th-aksi">Aksi</th>' +
                  '</tr>' +
                  '<tr class="text-caption">' +
                    '<th colspan="2"></th>' +
                    '<th colspan="2" class="pl03-th-wrap">Point dan Assist</th>' +
                    '<th colspan="3" class="pl03-th-wrap">Tembakan Lapangan (FG)</th>' +
                    '<th colspan="3" class="pl03-th-wrap">Tembakan 3 Poin (3P)</th>' +
                    '<th colspan="3" class="pl03-th-wrap">Lemparan Bebas (FT)</th>' +
                    '<th colspan="3"></th>' +
                    '<th></th>' +
                  '</tr>' +
                  '<tr class="text-caption">' +
                    '<th class="pl03-th-wrap">Status Lineup</th><th class="pl03-th-wrap">Status Bermain</th>' +
                    '<th>Point</th><th>Assist</th>' +
                    '<th>FG</th><th>FGA</th><th>FG%</th>' +
                    '<th>3P</th><th>3PA</th><th>3P%</th>' +
                    '<th>FT</th><th>FTA</th><th>FT%</th>' +
                    '<th>Rebound</th><th>Steal</th><th>Block</th>' +
                    '<th>Turnover</th>' +
                  '</tr>' +
                '</thead>' +
                '<tbody>' + barisHtml + '</tbody>' +
              '</table>' +
            '</div>' +
            footerTabelHtml +
          '</div>' +
        '</div>';

      isiUtamaHtml = ringkasanHtml + tabelHtml;
    }

    container.innerHTML =
      '<div class="pl03-top-block">' +
        ui.Button({
          label: '‹ Kembali ke Profil Pemain',
          variant: 'secondary',
          size: 'M',
          id: 'pl03-kembali',
          testId: 'btn-kembali-profil',
          track: 'PL03 Kembali ke Profil Pemain'
        }) +
        '<div class="page-header-copy">' +
          '<h1 class="page-title text-h3">Perkembangan Statistik</h1>' +
          '<p class="page-subtitle text-body-small">' + pemain.nama + '</p>' +
        '</div>' +
        '<div class="pl03-filter-wrap">' +
          '<div class="text-caption-semibold">Rentang Waktu</div>' +
          '<div class="pl03-filter-row">' +
            '<div class="pl03-dropdown-wrap">' +
              '<button type="button" class="pl03-dropdown-trigger text-body-small-semibold' + (state.dropdownBuka ? ' is-open' : '') + '" id="pl03-rentang-btn" data-testid="dropdown-rentang-waktu" aria-haspopup="listbox" aria-expanded="' + (state.dropdownBuka ? 'true' : 'false') + '">' +
                '<span>' + labelRentangAktif(utils) + '</span>' +
                ui.icon(state.dropdownBuka ? 'chevronUp' : 'chevronDown', 16) +
              '</button>' +
              dropdownMenuHtml +
            '</div>' +
            '<div class="pl03-date-wrap">' +
              ui.Button({
                variant: 'secondary',
                size: 'M',
                id: 'pl03-toggle-tgl',
                testId: 'btn-pilih-tanggal',
                className: state.pilihTanggalBuka ? 'pl03-date-btn-open' : '',
                track: 'PL03 Pilih Tanggal',
                html: ui.icon('calendar', 16) + '<span>Pilih Tanggal</span>'
              }) +
              popoverTanggalHtml +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>' +
      isiUtamaHtml;

    // Navigasi kembali ke profil pemain
    document.getElementById('pl03-kembali').addEventListener('click', function () {
      state.dropdownBuka = false;
      state.pilihTanggalBuka = false;
      window.Spiritz.navigate('pl01-profil', { playerId: pemain.id });
    });

    // Toggle dropdown Rentang Waktu
    document.getElementById('pl03-rentang-btn').addEventListener('click', function () {
      state.dropdownBuka = !state.dropdownBuka;
      if (state.dropdownBuka) state.pilihTanggalBuka = false;
      render(container, params);
    });

    // Pilih opsi Rentang Waktu
    container.querySelectorAll('[data-rentang-opsi]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.rentang = btn.getAttribute('data-rentang-opsi');
        state.dropdownBuka = false;
        state.pilihTanggalBuka = false;
        state.errorTanggal = '';
        state.halaman = 1;
        render(container, params);
      });
    });

    // Toggle popover Pilih Tanggal
    document.getElementById('pl03-toggle-tgl').addEventListener('click', function () {
      state.pilihTanggalBuka = !state.pilihTanggalBuka;
      if (state.pilihTanggalBuka) {
        state.dropdownBuka = false;
        state.errorTanggal = '';
        if (state.tglMulai) state.draftMulai = state.tglMulai;
        if (state.tglAkhir) state.draftAkhir = state.tglAkhir;
      }
      render(container, params);
    });

    var inpMulai = document.getElementById('pl03-mulai');
    if (inpMulai) {
      inpMulai.addEventListener('input', function (e) {
        state.draftMulai = e.target.value;
        if (state.errorTanggal) {
          state.errorTanggal = '';
          render(container, params);
        }
      });
    }

    var inpAkhir = document.getElementById('pl03-akhir');
    if (inpAkhir) {
      inpAkhir.addEventListener('input', function (e) {
        state.draftAkhir = e.target.value;
        if (state.errorTanggal) {
          state.errorTanggal = '';
          render(container, params);
        }
      });
    }

    var btnTutupTgl = document.getElementById('pl03-tutup-tgl');
    if (btnTutupTgl) {
      btnTutupTgl.addEventListener('click', function () {
        state.pilihTanggalBuka = false;
        state.errorTanggal = '';
        render(container, params);
      });
    }

    var btnTerapkan = document.getElementById('pl03-terapkan-tgl');
    if (btnTerapkan) {
      btnTerapkan.addEventListener('click', function () {
        var mulai = document.getElementById('pl03-mulai').value;
        var akhir = document.getElementById('pl03-akhir').value;
        state.draftMulai = mulai;
        state.draftAkhir = akhir;
        if (!mulai && !akhir) {
          state.errorTanggal = 'Pilih minimal satu tanggal (Dari tanggal atau Sampai tanggal).';
          render(container, params);
          return;
        }
        if (mulai && akhir && mulai > akhir) {
          state.errorTanggal = 'Tanggal mulai tidak boleh lebih besar dari tanggal akhir.';
          render(container, params);
          return;
        }
        state.tglMulai = mulai;
        state.tglAkhir = akhir;
        state.rentang = 'custom';
        state.pilihTanggalBuka = false;
        state.errorTanggal = '';
        state.halaman = 1;
        render(container, params);
      });
    }

    // Coba lagi pada state error (Layar 6)
    var btnCobaLagi = document.getElementById('pl03-coba-lagi');
    if (btnCobaLagi) {
      btnCobaLagi.addEventListener('click', function () {
        window.Spiritz.navigate('pl03', { playerId: pemain.id }, { replace: true });
      });
    }

    // Paginasi tabel
    container.querySelectorAll('[data-page]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.halaman = parseInt(btn.getAttribute('data-page'), 10);
        render(container, params);
      });
    });

    var prevBtn = document.getElementById('pl03-prev');
    if (prevBtn) {
      prevBtn.addEventListener('click', function () {
        if (state.halaman > 1) {
          state.halaman -= 1;
          render(container, params);
        }
      });
    }

    var nextBtn = document.getElementById('pl03-next');
    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        var maxHal = Math.max(1, Math.ceil(lagaSekarang.length / state.perHalaman));
        if (state.halaman < maxHal) {
          state.halaman += 1;
          render(container, params);
        }
      });
    }

    // Klik baris atau link Detail -> PL02
    container.querySelectorAll('[data-row-laga]').forEach(function (row) {
      row.addEventListener('click', function () {
        window.Spiritz.navigate('pl02', {
          playerId: pemain.id,
          matchId: row.getAttribute('data-row-laga')
        });
      });
    });

    container.querySelectorAll('[data-detail-laga]').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        window.Spiritz.navigate('pl02', {
          playerId: pemain.id,
          matchId: btn.getAttribute('data-detail-laga')
        });
      });
    });
  }

  window.Spiritz.pages.pl03 = { render: render };
})();
