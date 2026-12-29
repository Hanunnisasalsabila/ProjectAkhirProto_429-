/* =========================================================
   HALAMAN PL02 — DETAIL PERTANDINGAN PEMAIN
   Mengacu pada board Skeleton & Hi-Fi PL02 (4 layar):
   Detail Lengkap, Persentase Tanpa Percobaan ("-"),
   Tidak Bermain, dan Gagal Dimuat (Coba lagi).
   ========================================================= */

window.Spiritz = window.Spiritz || {};
window.Spiritz.pages = window.Spiritz.pages || {};

(function () {
  function render(container, params) {
    var utils = window.Spiritz.utils;
    var ui = window.Spiritz.ui;
    var pemain = window.Spiritz.data.pemainTim.find(function (p) {
      return p.id === (params && params.playerId);
    }) || window.Spiritz.data.pemainTim[0];

    var riwayatLengkap = utils.ambilRiwayatLengkap(pemain);
    var midParam = params && params.matchId;
    var laga = riwayatLengkap.find(function (g) {
      return g.idPertandingan === midParam || g.matchId === midParam;
    }) || riwayatLengkap[0];

    var teksKembaliPl03 = '← Perkembangan Statistik ' + pemain.nama;

    // Layar 4: State Gagal Dimuat (#pelatih/pl02?playerId=p1&matchId=m1&error=1)
    var gagalDimuat = Boolean(params && (params.error === '1' || params.error === 1 || params.error === true)) || Boolean(window.Spiritz.net && window.Spiritz.net.isOffline());
    if (gagalDimuat) {
      var namaLawan = laga ? laga.lawan : 'lawan';
      container.innerHTML =
        '<button type="button" class="page-back text-body-small" id="pl02-ke-pl03" data-testid="btn-kembali-pl03">' + teksKembaliPl03 + '</button>' +
        ui.Card({
          className: 'error-state-card',
          content:
            '<h1 class="card-title text-h3">Detail pertandingan vs ' + namaLawan + ' gagal dimuat</h1>' +
            '<p class="card-subtitle text-body-small">Informasi dan statistik pertandingan belum bisa ditampilkan.<br/>Periksa koneksi, lalu coba lagi.</p>' +
            ui.Button({
              label: 'Coba lagi',
              variant: 'primary',
              size: 'M',
              id: 'pl02-coba-lagi',
              testId: 'btn-coba-lagi',
              track: 'PL02 Coba Lagi'
            })
        });

      document.getElementById('pl02-ke-pl03').addEventListener('click', function () {
        window.Spiritz.navigate('pl03', { playerId: pemain.id });
      });

      document.getElementById('pl02-coba-lagi').addEventListener('click', function () {
        window.Spiritz.navigate('pl02', {
          playerId: pemain.id,
          matchId: laga ? laga.idPertandingan : (midParam || '')
        }, { replace: true });
      });
      return;
    }

    if (!laga) {
      container.innerHTML =
        '<button type="button" class="page-back text-body-small" id="pl02-ke-pl03" data-testid="btn-kembali-pl03">' + teksKembaliPl03 + '</button>' +
        '<div class="empty-state"><h3 class="text-h4">Data pertandingan tidak tersedia</h3><p class="text-body-small text-muted">Tidak ditemukan catatan pertandingan untuk pemain ini.</p></div>';
      document.getElementById('pl02-ke-pl03').addEventListener('click', function () {
        window.Spiritz.navigate('pl03', { playerId: pemain.id });
      });
      return;
    }

    var poin = utils.hitungPoin(laga);
    var kolomKananHtml = '';

    // Layar 3: Tidak bermain
    if (!laga.bermain) {
      kolomKananHtml =
        '<div class="empty-state pl02-empty">' +
          '<h2 class="text-h4">Tidak bermain</h2>' +
          '<p class="text-body-small text-muted">Pemain ini tidak turun bermain di pertandingan ini, jadi tidak ada statistik untuk ditampilkan.</p>' +
        '</div>';
    } else {
      // Layar 1 & 2: Detail Lengkap & Persentase Tanpa Percobaan ("-")
      kolomKananHtml = ui.Card({
        title: 'Statistik per Pertandingan',
        content:
          '<div class="pl02-section">' +
            '<div class="text-body-small-semibold">Serangan</div>' +
            '<div class="text-caption text-muted">Point dan Assist</div>' +
            '<div class="pl02-metric-row">' +
              '<div class="pl02-metric-item">' +
                '<span class="text-caption text-muted">Point</span>' +
                '<span class="text-h2 tabular-nums">' + poin + '</span>' +
              '</div>' +
              '<div class="pl02-metric-item">' +
                '<span class="text-caption text-muted">Assist</span>' +
                '<span class="text-h2 tabular-nums">' + laga.ast + '</span>' +
              '</div>' +
            '</div>' +
          '</div>' +

          '<div class="pl02-shot-list">' +
            '<div class="pl02-shot-row">' +
              '<div class="pl02-shot-label text-body-small-semibold">Tembakan Lapangan (FG)</div>' +
              '<div class="pl02-shot-ratio">' +
                '<span class="text-caption text-muted">FG / FGA</span>' +
                '<span class="text-h3 tabular-nums">' + laga.fg + ' / ' + laga.fga + '</span>' +
              '</div>' +
              '<div class="pl02-shot-pct">' +
                '<span class="text-caption text-muted">FG%</span>' +
                '<span class="text-body text-muted tabular-nums">' + utils.formatPersen(laga.fg, laga.fga, 1) + '</span>' +
              '</div>' +
            '</div>' +

            '<div class="pl02-shot-row">' +
              '<div class="pl02-shot-label text-body-small-semibold">Tembakan 3 Poin (3P)</div>' +
              '<div class="pl02-shot-ratio">' +
                '<span class="text-caption text-muted">3P / 3PA</span>' +
                '<span class="text-h3 tabular-nums">' + laga.p3 + ' / ' + laga.p3a + '</span>' +
              '</div>' +
              '<div class="pl02-shot-pct">' +
                '<span class="text-caption text-muted">3P%</span>' +
                '<span class="text-body text-muted tabular-nums">' + utils.formatPersen(laga.p3, laga.p3a, 1) + '</span>' +
              '</div>' +
            '</div>' +

            '<div class="pl02-shot-row">' +
              '<div class="pl02-shot-label text-body-small-semibold">Lemparan Bebas (FT)</div>' +
              '<div class="pl02-shot-ratio">' +
                '<span class="text-caption text-muted">FT / FTA</span>' +
                '<span class="text-h3 tabular-nums">' + laga.ft + ' / ' + laga.fta + '</span>' +
              '</div>' +
              '<div class="pl02-shot-pct">' +
                '<span class="text-caption text-muted">FT%</span>' +
                '<span class="text-body text-muted tabular-nums">' + utils.formatPersen(laga.ft, laga.fta, 1) + '</span>' +
              '</div>' +
            '</div>' +
          '</div>' +

          '<div class="pl02-bottom-split">' +
            '<div class="pl02-bottom-col">' +
              '<div class="text-body-small-semibold">Pertahanan</div>' +
              '<div class="pl02-metric-row">' +
                '<div class="pl02-metric-item">' +
                  '<span class="text-caption text-muted">Rebound</span>' +
                  '<span class="text-h2 tabular-nums">' + laga.reb + '</span>' +
                '</div>' +
                '<div class="pl02-metric-item">' +
                  '<span class="text-caption text-muted">Steal</span>' +
                  '<span class="text-h2 tabular-nums">' + laga.stl + '</span>' +
                '</div>' +
                '<div class="pl02-metric-item">' +
                  '<span class="text-caption text-muted">Block</span>' +
                  '<span class="text-h2 tabular-nums">' + laga.blk + '</span>' +
                '</div>' +
              '</div>' +
            '</div>' +
            '<div class="pl02-vdivider"></div>' +
            '<div class="pl02-bottom-col">' +
              '<div class="text-body-small-semibold">Kesalahan</div>' +
              '<div class="pl02-metric-item">' +
                '<span class="text-caption text-muted">Turnover</span>' +
                '<span class="text-h2 tabular-nums">' + laga.to + '</span>' +
              '</div>' +
            '</div>' +
          '</div>'
      });
    }

    container.innerHTML =
      '<div class="flex-between">' +
        '<button type="button" class="page-back text-body-small" id="pl02-ke-pl03" data-testid="btn-kembali-pl03">' + teksKembaliPl03 + '</button>' +
        ui.Button({
          label: 'Kembali ke Profil Pemain',
          variant: 'secondary',
          size: 'L',
          id: 'pl02-ke-profil',
          testId: 'btn-kembali-profil',
          track: 'PL02 Kembali ke Profil Pemain'
        }) +
      '</div>' +

      '<div class="pl02-layout">' +
        '<div class="pl02-side">' +
          ui.Card({
            content:
              '<div class="flex-col-sm">' +
                '<div class="text-caption-semibold text-muted">' + pemain.nama + ' · Informasi Pertandingan</div>' +
                '<div class="text-caption text-muted">Lawan</div>' +
                '<h1 class="page-title text-h2">' + laga.lawan + '</h1>' +
              '</div>' +
              '<div class="pl02-kv-list">' +
                '<div class="pl02-kv-row text-body-small"><span class="text-muted">Tanggal</span><strong>' + utils.formatTanggal(laga.tanggal, false) + '</strong></div>' +
                '<div class="pl02-kv-row text-body-small"><span class="text-muted">Tempat</span><span>' + laga.tempat + '</span></div>' +
                '<div class="pl02-kv-row text-body-small"><span class="text-muted">Jenis Pertandingan</span><span>' + laga.jenis + '</span></div>' +
              '</div>'
          }) +

          ui.Card({
            content:
              '<div class="text-caption-semibold">Peran di Pertandingan</div>' +
              '<div class="pl02-kv-list">' +
                '<div class="pl02-kv-row pl02-kv-row-first text-body-small"><span class="text-muted">Starter atau Cadangan</span><strong>' + laga.peran + '</strong></div>' +
                '<div class="pl02-kv-row text-body-small"><span class="text-muted">Status Bermain</span><strong>' + (laga.bermain ? 'Bermain' : 'Tidak bermain') + '</strong></div>' +
              '</div>'
          }) +
        '</div>' +

        '<div class="pl02-main">' +
          kolomKananHtml +
        '</div>' +
      '</div>';

    document.getElementById('pl02-ke-pl03').addEventListener('click', function () {
      window.Spiritz.navigate('pl03', { playerId: pemain.id });
    });

    document.getElementById('pl02-ke-profil').addEventListener('click', function () {
      window.Spiritz.navigate('pl01-profil', { playerId: pemain.id });
    });
  }

  window.Spiritz.pages.pl02 = { render: render };
})();
