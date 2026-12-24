/* =========================================================
   HALAMAN PL02 — DETAIL PERTANDINGAN PEMAIN
   Mengacu pada board Skeleton PL02 (Detail, Tidak Bermain,
   dan Persentase Tanpa Percobaan "-")
   ========================================================= */

window.Spiritz = window.Spiritz || {};
window.Spiritz.pages = window.Spiritz.pages || {};

(function () {
  function render(container, params) {
    var utils = window.Spiritz.utils;
    var pemain = window.Spiritz.data.pemainTim.find(function (p) {
      return p.id === (params && params.playerId);
    }) || window.Spiritz.data.pemainTim[0];

    var laga = (pemain.riwayatLaga || []).find(function (g) {
      return g.matchId === (params && params.matchId);
    }) || (pemain.riwayatLaga || [])[0];

    if (!laga) {
      container.innerHTML =
        '<button type="button" class="page-back" id="pl02-ke-pl03">← Perkembangan Statistik ' + pemain.nama + '</button>' +
        '<div class="empty-state"><h3>Data pertandingan tidak tersedia</h3><p>Tidak ditemukan catatan pertandingan untuk pemain ini.</p></div>';
      document.getElementById('pl02-ke-pl03').addEventListener('click', function () {
        window.Spiritz.navigate('pl03', { playerId: pemain.id });
      });
      return;
    }

    var poin = utils.hitungPoin(laga);
    var isiStatHtml = '';

    if (!laga.bermain) {
      isiStatHtml =
        '<div class="empty-state">' +
          '<h3>Pemain tidak turun bermain</h3>' +
          '<p>' + pemain.nama + ' tercatat sebagai ' + laga.lineup + ' dan tidak turun bermain pada pertandingan melawan ' + laga.lawan + ', sehingga tidak ada statistik pertandingan.</p>' +
        '</div>';
    } else {
      isiStatHtml =
        '<div class="card">' +
          '<h2 class="card-title">Statistik per Pertandingan</h2>' +
          '<p class="card-subtitle">Nilai poin dan persentase dihitung otomatis dari percobaan yang tercatat.</p>' +

          '<div class="section-heading">Serangan</div>' +
          '<div class="info-grid-2" style="margin-bottom:16px">' +
            '<div class="stat-card highlight">' +
              '<div class="stat-label">Point</div>' +
              '<div class="stat-value accent">' + poin + '</div>' +
              '<div class="stat-desc">Total poin dicetak</div>' +
            '</div>' +
            '<div class="stat-card">' +
              '<div class="stat-label">Assist</div>' +
              '<div class="stat-value">' + laga.ast + '</div>' +
              '<div class="stat-desc">Umpan berbuah poin</div>' +
            '</div>' +
          '</div>' +

          '<div class="stat-grid-3" style="margin-bottom:24px">' +
            '<div class="stat-card">' +
              '<div class="stat-label">Tembakan Lapangan (FG)</div>' +
              '<div class="stat-value">' + utils.formatPersen(laga.fg, laga.fga, 1) + '</div>' +
              '<div class="stat-desc">FG / FGA: <strong>' + laga.fg + ' / ' + laga.fga + '</strong>' + (laga.fga === 0 ? ' (belum ada percobaan)' : '') + '</div>' +
            '</div>' +
            '<div class="stat-card">' +
              '<div class="stat-label">Tembakan 3 Poin (3P)</div>' +
              '<div class="stat-value">' + utils.formatPersen(laga.p3, laga.p3a, 1) + '</div>' +
              '<div class="stat-desc">3P / 3PA: <strong>' + laga.p3 + ' / ' + laga.p3a + '</strong>' + (laga.p3a === 0 ? ' (belum ada percobaan)' : '') + '</div>' +
            '</div>' +
            '<div class="stat-card">' +
              '<div class="stat-label">Lemparan Bebas (FT)</div>' +
              '<div class="stat-value">' + utils.formatPersen(laga.ft, laga.fta, 1) + '</div>' +
              '<div class="stat-desc">FT / FTA: <strong>' + laga.ft + ' / ' + laga.fta + '</strong>' + (laga.fta === 0 ? ' (belum ada percobaan)' : '') + '</div>' +
            '</div>' +
          '</div>' +

          '<div class="info-grid-2" style="margin-bottom:0">' +
            '<div>' +
              '<div class="section-heading">Pertahanan</div>' +
              '<div class="stat-grid-3">' +
                '<div class="stat-card"><div class="stat-label">Rebound</div><div class="stat-value">' + laga.reb + '</div></div>' +
                '<div class="stat-card"><div class="stat-label">Steal</div><div class="stat-value">' + laga.stl + '</div></div>' +
                '<div class="stat-card"><div class="stat-label">Block</div><div class="stat-value">' + laga.blk + '</div></div>' +
              '</div>' +
            '</div>' +
            '<div>' +
              '<div class="section-heading">Kesalahan</div>' +
              '<div class="stat-card"><div class="stat-label">Turnover</div><div class="stat-value">' + laga.to + '</div></div>' +
            '</div>' +
          '</div>' +
        '</div>';
    }

    container.innerHTML =
      '<div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;margin-bottom:12px">' +
        '<button type="button" class="page-back" style="margin:0" id="pl02-ke-pl03">← Perkembangan Statistik ' + pemain.nama + '</button>' +
        '<button type="button" class="btn btn-secondary btn-sm" id="pl02-ke-profil">Kembali ke Profil Pemain</button>' +
      '</div>' +

      '<div class="page-header">' +
        '<div>' +
          '<h1 class="page-title">Detail Pertandingan</h1>' +
          '<p class="page-subtitle">' + pemain.nama + ' · Melawan ' + laga.lawan + '</p>' +
        '</div>' +
      '</div>' +

      '<div class="info-grid-2">' +
        '<div class="card">' +
          '<div class="section-heading">Informasi Pertandingan</div>' +
          '<div class="kv-row"><span class="kv-key">Lawan</span><span class="kv-val">' + laga.lawan + '</span></div>' +
          '<div class="kv-row"><span class="kv-key">Tanggal</span><span class="kv-val">' + utils.formatTanggal(laga.tanggal, false) + '</span></div>' +
          '<div class="kv-row"><span class="kv-key">Tempat</span><span class="kv-val">' + laga.tempat + '</span></div>' +
          '<div class="kv-row"><span class="kv-key">Jenis Pertandingan</span><span class="kv-val">' + laga.jenis + '</span></div>' +
        '</div>' +
        '<div class="card">' +
          '<div class="section-heading">Peran di Pertandingan</div>' +
          '<div class="kv-row"><span class="kv-key">Starter atau Cadangan</span><span class="kv-val"><span class="badge ' + (laga.lineup === 'Starter' ? 'badge-primary' : 'badge-neutral') + '">' + laga.lineup + '</span></span></div>' +
          '<div class="kv-row"><span class="kv-key">Status Bermain</span><span class="kv-val"><span class="badge ' + (laga.bermain ? 'badge-success' : 'badge-neutral') + '">' + (laga.bermain ? 'Bermain' : 'Tidak bermain') + '</span></span></div>' +
        '</div>' +
      '</div>' +

      isiStatHtml;

    document.getElementById('pl02-ke-pl03').addEventListener('click', function () {
      window.Spiritz.navigate('pl03', { playerId: pemain.id });
    });

    document.getElementById('pl02-ke-profil').addEventListener('click', function () {
      window.Spiritz.navigate('pl01-profil', { playerId: pemain.id });
    });
  }

  window.Spiritz.pages.pl02 = { render: render };
})();
