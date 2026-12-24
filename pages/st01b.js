/* =========================================================
   HALAMAN ST01-B — LIVE PENCATATAN PERTANDINGAN
   Mengacu pada board Skeleton ST01-B (Pencatatan 3 kolom,
   Pergantian Pemain, Ubah/Hapus Catatan inline, Simulasi Koneksi
   Offline, Konfirmasi Akhiri, & Layar Selesai)
   ========================================================= */

window.Spiritz = window.Spiritz || {};
window.Spiritz.pages = window.Spiritz.pages || {};

(function () {
  var KEJADIAN_SERANGAN = ['FG Masuk', 'FG Gagal', '3P Masuk', '3P Gagal', 'FT Masuk', 'FT Gagal', 'Assist'];
  var KEJADIAN_PERTAHANAN = ['Rebound', 'Steal', 'Block'];
  var KEJADIAN_KESALAHAN = ['Turnover'];
  var SEMUA_KEJADIAN = KEJADIAN_SERANGAN.concat(KEJADIAN_PERTAHANAN, KEJADIAN_KESALAHAN);

  var sesi = null;
  var matchSelesaiId = null;

  // Buat objek pemain live beserta flag pernah turun
  function salinPemainLive(p, peranAwal, diLapangan) {
    return {
      id: p.id,
      nomor: p.nomor,
      nama: p.nama,
      peranAwal: peranAwal,
      diLapangan: diLapangan,
      pernahTurun: diLapangan
    };
  }

  // Mulai sesi live dari data Wizard ST01-A
  function mulaiSesi(cfg) {
    sesi = {
      tanggal: cfg.tanggal,
      lawan: cfg.lawan,
      tempat: cfg.tempat,
      jenis: cfg.jenis,
      online: true,
      terpilih: null, // { tim: 'sendiri'|'lawan', id }
      editLogId: null,
      editKejadianTemp: '',
      pesanSimpan: '',
      timSendiri: cfg.starterSendiri.map(function (p) { return salinPemainLive(p, 'Starter', true); })
        .concat(cfg.cadanganSendiri.map(function (p) { return salinPemainLive(p, 'Cadangan', false); })),
      timLawan: cfg.starterLawan.map(function (p) { return salinPemainLive(p, 'Starter', true); })
        .concat(cfg.cadanganLawan.map(function (p) { return salinPemainLive(p, 'Cadangan', false); })),
      riwayat: [
        { id: 'lg_init_1', waktu: '20:38', tim: 'sendiri', playerId: cfg.starterSendiri[0].id, nomor: cfg.starterSendiri[0].nomor, nama: cfg.starterSendiri[0].nama, kejadian: 'Assist', tersimpan: true },
        { id: 'lg_init_2', waktu: '20:41', tim: 'sendiri', playerId: cfg.starterSendiri[3] ? cfg.starterSendiri[3].id : cfg.starterSendiri[0].id, nomor: cfg.starterSendiri[3] ? cfg.starterSendiri[3].nomor : cfg.starterSendiri[0].nomor, nama: cfg.starterSendiri[3] ? cfg.starterSendiri[3].nama : cfg.starterSendiri[0].nama, kejadian: '3P Masuk', tersimpan: true }
      ].reverse()
    };
  }

  // Hitung box score kedua tim secara dinamis dari riwayat kejadian
  function hitungBoxScoreDariRiwayat() {
    function buatPeta(roster) {
      var map = {};
      roster.forEach(function (p) {
        map[p.id] = {
          nomor: p.nomor, nama: p.nama, peran: p.peranAwal, turun: p.pernahTurun,
          fg: 0, fga: 0, p3: 0, p3a: 0, ft: 0, fta: 0, reb: 0, ast: 0, stl: 0, blk: 0, to: 0
        };
      });
      return map;
    }

    var mapSendiri = buatPeta(sesi.timSendiri);
    var mapLawan = buatPeta(sesi.timLawan);

    sesi.riwayat.forEach(function (ev) {
      var target = ev.tim === 'sendiri' ? mapSendiri[ev.playerId] : mapLawan[ev.playerId];
      if (!target) return;
      target.turun = true;
      if (ev.kejadian === 'FG Masuk') { target.fg += 1; target.fga += 1; }
      else if (ev.kejadian === 'FG Gagal') { target.fga += 1; }
      else if (ev.kejadian === '3P Masuk') { target.fg += 1; target.fga += 1; target.p3 += 1; target.p3a += 1; }
      else if (ev.kejadian === '3P Gagal') { target.fga += 1; target.p3a += 1; }
      else if (ev.kejadian === 'FT Masuk') { target.ft += 1; target.fta += 1; }
      else if (ev.kejadian === 'FT Gagal') { target.fta += 1; }
      else if (ev.kejadian === 'Assist') { target.ast += 1; }
      else if (ev.kejadian === 'Rebound') { target.reb += 1; }
      else if (ev.kejadian === 'Steal') { target.stl += 1; }
      else if (ev.kejadian === 'Block') { target.blk += 1; }
      else if (ev.kejadian === 'Turnover') { target.to += 1; }
    });

    var arrSendiri = Object.keys(mapSendiri).map(function (k) { return mapSendiri[k]; });
    var arrLawan = Object.keys(mapLawan).map(function (k) { return mapLawan[k]; });
    var utils = window.Spiritz.utils;

    var skorSendiri = arrSendiri.reduce(function (s, p) { return s + utils.hitungPoin(p); }, 0);
    var skorLawan = arrLawan.reduce(function (s, p) { return s + utils.hitungPoin(p); }, 0);

    return {
      sendiri: arrSendiri,
      lawan: arrLawan,
      skorSendiri: skorSendiri,
      skorLawan: skorLawan
    };
  }

  function waktuSekarang() {
    var d = new Date();
    return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  }

  // Modal Pergantian Pemain (Skeleton Board 106 & 108)
  function bukaModalPergantian(onSelesai) {
    var tabTim = 'sendiri';
    var keluarId = null;
    var masukId = null;

    function gambarModal(box, tutup) {
      var roster = tabTim === 'sendiri' ? sesi.timSendiri : sesi.timLawan;
      var lapangan = roster.filter(function (p) { return p.diLapangan; });
      var bangku = roster.filter(function (p) { return !p.diLapangan; });

      box.innerHTML =
        '<h3 class="card-title">Pergantian Pemain</h3>' +
        '<p class="card-subtitle">Pilih satu pemain keluar dari lapangan dan satu pemain masuk dari bangku cadangan.</p>' +

        '<div class="tabs" style="margin-bottom:16px">' +
          '<button type="button" class="tab-btn ' + (tabTim === 'sendiri' ? 'active' : '') + '" data-sub-tim="sendiri">Tim Sendiri</button>' +
          '<button type="button" class="tab-btn ' + (tabTim === 'lawan' ? 'active' : '') + '" data-sub-tim="lawan">Tim Lawan (' + sesi.lawan + ')</button>' +
        '</div>' +

        '<div class="info-grid-2" style="margin-bottom:12px">' +
          '<div>' +
            '<div class="section-heading">Pemain Keluar (Di Lapangan)</div>' +
            '<div style="display:flex;flex-direction:column;gap:6px">' +
              lapangan.map(function (p) {
                return '<button type="button" class="btn btn-sm ' + (keluarId === p.id ? 'btn-primary' : 'btn-secondary') + '" style="justify-content:flex-start" data-sub-out="' + p.id + '">#' + p.nomor + ' ' + p.nama + '</button>';
              }).join('') +
            '</div>' +
          '</div>' +
          '<div>' +
            '<div class="section-heading">Pemain Masuk (Bangku Cadangan)</div>' +
            '<div style="display:flex;flex-direction:column;gap:6px">' +
              (bangku.length === 0 ? '<span class="helper-text">Tidak ada pemain cadangan.</span>' : bangku.map(function (p) {
                return '<button type="button" class="btn btn-sm ' + (masukId === p.id ? 'btn-primary' : 'btn-secondary') + '" style="justify-content:flex-start" data-sub-in="' + p.id + '">#' + p.nomor + ' ' + p.nama + '</button>';
              }).join('')) +
            '</div>' +
          '</div>' +
        '</div>' +

        '<div class="modal-actions">' +
          '<button type="button" class="btn btn-secondary" id="sub-batal">Batal</button>' +
          '<button type="button" class="btn btn-primary" id="sub-konfirm" ' + (keluarId && masukId ? '' : 'disabled') + ' data-track="ST01 Konfirmasi Pergantian">Konfirmasi Pergantian</button>' +
        '</div>';

      box.querySelectorAll('[data-sub-tim]').forEach(function (b) {
        b.addEventListener('click', function () {
          tabTim = b.getAttribute('data-sub-tim');
          keluarId = null;
          masukId = null;
          gambarModal(box, tutup);
        });
      });

      box.querySelectorAll('[data-sub-out]').forEach(function (b) {
        b.addEventListener('click', function () {
          keluarId = b.getAttribute('data-sub-out');
          gambarModal(box, tutup);
        });
      });

      box.querySelectorAll('[data-sub-in]').forEach(function (b) {
        b.addEventListener('click', function () {
          masukId = b.getAttribute('data-sub-in');
          gambarModal(box, tutup);
        });
      });

      box.querySelector('#sub-batal').addEventListener('click', tutup);
      box.querySelector('#sub-konfirm').addEventListener('click', function () {
        var pOut = roster.find(function (p) { return p.id === keluarId; });
        var pIn = roster.find(function (p) { return p.id === masukId; });
        if (pOut && pIn) {
          pOut.diLapangan = false;
          pIn.diLapangan = true;
          pIn.pernahTurun = true;
          if (sesi.terpilih && sesi.terpilih.id === pOut.id) sesi.terpilih = null;
          sesi.riwayat.unshift({
            id: 'lg_sub_' + Date.now(),
            waktu: waktuSekarang(),
            tim: tabTim,
            playerId: pIn.id,
            nomor: pIn.nomor,
            nama: pIn.nama,
            kejadian: 'Masuk menggantikan #' + pOut.nomor + ' ' + pOut.nama,
            adalahPergantian: true,
            tersimpan: sesi.online
          });
          sesi.pesanSimpan = 'Pergantian pemain dicatat: #' + pIn.nomor + ' ' + pIn.nama + ' masuk.';
        }
        tutup();
        onSelesai();
      });
    }

    window.Spiritz.bukaModal('', gambarModal);
  }

  // Render Halaman Live Pencatatan (ST01-B)
  function renderLive(container) {
    if (!sesi) {
      // Jika user masuk langsung, mulai sesi contoh cepat dari wizard default
      if (window.Spiritz.pages.st01a) window.Spiritz.pages.st01a.inisialisasiWizardBaru();
      window.Spiritz.navigate('st01-wizard');
      return;
    }

    var utils = window.Spiritz.utils;
    var box = hitungBoxScoreDariRiwayat();
    var belumTersimpan = sesi.riwayat.filter(function (r) { return !r.tersimpan; }).length;

    var pemainDipilih = null;
    if (sesi.terpilih) {
      var rstr = sesi.terpilih.tim === 'sendiri' ? sesi.timSendiri : sesi.timLawan;
      pemainDipilih = rstr.find(function (p) { return p.id === sesi.terpilih.id; }) || null;
    }

    function renderDaftarKolom(roster, kodeTim) {
      var lapangan = roster.filter(function (p) { return p.diLapangan; });
      var bangku = roster.filter(function (p) { return !p.diLapangan; });

      return (
        '<div class="section-heading">Di Lapangan (5)</div>' +
        '<div style="display:flex;flex-direction:column;gap:6px;margin-bottom:14px">' +
          lapangan.map(function (p) {
            var aktif = sesi.terpilih && sesi.terpilih.tim === kodeTim && sesi.terpilih.id === p.id;
            return (
              '<button type="button" class="btn ' + (aktif ? 'btn-primary' : 'btn-secondary') + '" style="justify-content:flex-start;width:100%" data-pilih-live="' + kodeTim + ':' + p.id + '" data-track="ST01 Pilih Pemain #' + p.nomor + '">' +
                '<span class="jersey-num" style="' + (aktif ? 'background:rgba(255,255,255,.22);color:#fff' : '') + '">' + p.nomor + '</span>' +
                '<span style="overflow:hidden;text-overflow:ellipsis">' + p.nama + '</span>' +
              '</button>'
            );
          }).join('') +
        '</div>' +
        '<div class="section-heading">Di Bangku Cadangan (' + bangku.length + ')</div>' +
        '<div style="display:flex;flex-direction:column;gap:5px">' +
          (bangku.length === 0 ? '<span class="helper-text">Tidak ada cadangan</span>' : bangku.map(function (p) {
            return '<div style="display:flex;align-items:center;gap:8px;padding:6px 8px;border-radius:8px;background:var(--bg-subtle);color:var(--text-secondary);font-size:13px"><span class="jersey-num" style="width:24px;height:24px;font-size:12px">' + p.nomor + '</span><span>' + p.nama + '</span></div>';
          }).join('')) +
        '</div>'
      );
    }

    var riwayatHtml = sesi.riwayat.length === 0
      ? '<tr><td colspan="4" class="empty-cell">Belum ada kejadian dicatat. Pilih pemain di lapangan lalu klik kejadian.</td></tr>'
      : sesi.riwayat.map(function (ev) {
          var labelTim = ev.tim === 'sendiri' ? 'Tim Sendiri' : 'Tim Lawan';
          var badgeSync = ev.tersimpan ? '' : ' <span class="badge badge-warning">Belum tersimpan</span>';

          // Mode Ubah Catatan inline (Skeleton Board 112)
          if (sesi.editLogId === ev.id && !ev.adalahPergantian) {
            var tombolOpsi = SEMUA_KEJADIAN.map(function (k) {
              return '<button type="button" class="btn btn-sm ' + (sesi.editKejadianTemp === k ? 'btn-primary' : 'btn-secondary') + '" data-edit-kj="' + k + '">' + k + '</button>';
            }).join('');

            return (
              '<tr style="background:var(--primary-soft)">' +
                '<td colspan="4" style="padding:14px">' +
                  '<div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:10px">' +
                    '<div><strong>Ubah catatan (' + ev.waktu + ')</strong> · #' + ev.nomor + ' ' + ev.nama + ' (' + labelTim + ')</div>' +
                    '<div style="display:flex;gap:8px">' +
                      '<button type="button" class="btn btn-danger-soft btn-sm" data-hapus-log="' + ev.id + '" data-track="ST01 Hapus Catatan">Hapus catatan</button>' +
                      '<button type="button" class="btn btn-secondary btn-sm" id="tutup-edit-log">Tutup</button>' +
                      '<button type="button" class="btn btn-primary btn-sm" data-simpan-log="' + ev.id + '" data-track="ST01 Simpan Ubah Catatan">Simpan</button>' +
                    '</div>' +
                  '</div>' +
                  '<div style="display:flex;gap:6px;flex-wrap:wrap">' + tombolOpsi + '</div>' +
                '</td>' +
              '</tr>'
            );
          }

          return (
            '<tr style="cursor:' + (ev.adalahPergantian ? 'default' : 'pointer') + '" ' + (ev.adalahPergantian ? '' : 'data-buka-edit="' + ev.id + '"') + '>' +
              '<td><strong>' + ev.waktu + '</strong></td>' +
              '<td>#' + ev.nomor + ' ' + ev.nama + ' <span style="color:var(--text-secondary)">(' + labelTim + ')</span></td>' +
              '<td><span class="badge ' + (ev.adalahPergantian ? 'badge-neutral' : 'badge-primary') + '">' + ev.kejadian + '</span>' + badgeSync + '</td>' +
              '<td class="num" style="color:var(--text-muted)">' + (ev.adalahPergantian ? '' : 'Ubah ›') + '</td>' +
            '</tr>'
          );
        }).join('');

    container.innerHTML =
      '<div class="page-header" style="margin-bottom:14px">' +
        '<div>' +
          '<h1 class="page-title">Pencatatan Pertandingan</h1>' +
          '<p class="page-subtitle">' + utils.formatTanggal(sesi.tanggal, false) + ' · Melawan <strong>' + sesi.lawan + '</strong> · ' + sesi.tempat + ' (' + sesi.jenis + ')</p>' +
        '</div>' +
        '<div class="page-actions">' +
          '<span class="badge ' + (belumTersimpan === 0 && sesi.online ? 'badge-success' : 'badge-warning') + '" style="padding:7px 12px">' +
            (sesi.online ? '● Tersimpan' : '● Belum tersimpan (' + belumTersimpan + ')') +
          '</span>' +
          '<button type="button" class="btn btn-secondary btn-sm" id="btn-simulasi-koneksi" data-track="ST01 Toggle Koneksi">' +
            (sesi.online ? 'Simulasi Offline' : 'Pulihkan Koneksi') +
          '</button>' +
          '<button type="button" class="btn btn-danger" id="btn-akhiri-laga" data-track="ST01 Akhiri Pertandingan">Akhiri Pertandingan</button>' +
        '</div>' +
      '</div>' +

      // Papan skor real-time
      '<div class="card" style="margin-bottom:16px;padding:16px 24px;background:var(--bg-sidebar);color:#fff;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:16px">' +
        '<div style="display:flex;align-items:center;gap:20px">' +
          '<div><div style="font-size:11px;letter-spacing:.06em;color:#94A3B8">TIM BASKET SPIRITZ</div><div style="font-size:32px;font-weight:700;color:var(--primary)">' + box.skorSendiri + '</div></div>' +
          '<div style="font-size:22px;color:#475569">:</div>' +
          '<div><div style="font-size:11px;letter-spacing:.06em;color:#94A3B8">' + sesi.lawan.toUpperCase() + '</div><div style="font-size:32px;font-weight:700">' + box.skorLawan + '</div></div>' +
        '</div>' +
        '<span class="badge badge-primary">Status Pertandingan: Sedang berlangsung</span>' +
      '</div>' +

      (!sesi.online
        ? '<div class="alert alert-warning"><span>Koneksi terputus. Pencatatan tetap diproses dan akan disimpan saat koneksi tersedia.</span></div>'
        : '') +

      (sesi.pesanSimpan
        ? '<div class="alert alert-success"><span>' + sesi.pesanSimpan + '</span></div>'
        : '') +

      // Grid 3 kolom sesuai Skeleton ST01-B
      '<div style="display:grid;grid-template-columns:1fr 1.35fr 1fr;gap:16px;align-items:start;margin-bottom:20px">' +
        '<div class="card" style="padding:16px">' +
          '<h2 class="card-title" style="font-size:16px;margin-bottom:12px">Tim Sendiri</h2>' +
          renderDaftarKolom(sesi.timSendiri, 'sendiri') +
        '</div>' +

        '<div class="card" style="padding:18px">' +
          '<h2 class="card-title" style="font-size:16px">Pencatatan</h2>' +
          '<p class="card-subtitle" style="margin-bottom:14px">' +
            (pemainDipilih
              ? 'Pilih kejadian untuk <strong style="color:var(--primary)">#' + pemainDipilih.nomor + ' ' + pemainDipilih.nama + '</strong>'
              : 'Pilih pemain di lapangan dulu') +
          '</p>' +

          '<div class="section-heading">Serangan</div>' +
          '<div style="display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin-bottom:14px">' +
            KEJADIAN_SERANGAN.map(function (k) {
              var aksen = k.indexOf('Masuk') !== -1 ? 'btn-primary' : 'btn-secondary';
              return '<button type="button" class="btn ' + (pemainDipilih ? aksen : 'btn-secondary') + '" data-catat-kj="' + k + '" ' + (pemainDipilih ? '' : 'disabled') + ' data-track="ST01 Catat ' + k + '">' + k + '</button>';
            }).join('') +
          '</div>' +

          '<div class="section-heading">Pertahanan</div>' +
          '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:14px">' +
            KEJADIAN_PERTAHANAN.map(function (k) {
              return '<button type="button" class="btn btn-secondary" data-catat-kj="' + k + '" ' + (pemainDipilih ? '' : 'disabled') + ' data-track="ST01 Catat ' + k + '">' + k + '</button>';
            }).join('') +
          '</div>' +

          '<div class="section-heading">Kesalahan</div>' +
          '<div style="margin-bottom:16px">' +
            '<button type="button" class="btn btn-danger-soft" style="width:100%" data-catat-kj="Turnover" ' + (pemainDipilih ? '' : 'disabled') + ' data-track="ST01 Catat Turnover">Turnover</button>' +
          '</div>' +

          '<button type="button" class="btn btn-soft" style="width:100%" id="btn-pergantian" data-track="ST01 Pergantian Pemain">⇄ Pergantian Pemain</button>' +
        '</div>' +

        '<div class="card" style="padding:16px">' +
          '<h2 class="card-title" style="font-size:16px;margin-bottom:12px">Tim Lawan · ' + sesi.lawan + '</h2>' +
          renderDaftarKolom(sesi.timLawan, 'lawan') +
        '</div>' +
      '</div>' +

      // Riwayat catatan terbaru di atas
      '<div class="card">' +
        '<div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:12px">' +
          '<div>' +
            '<h2 class="card-title" style="margin:0">Riwayat Catatan · terbaru di atas</h2>' +
            '<p class="helper-text" style="margin:2px 0 0">' +
              (sesi.editLogId ? '1 catatan sedang diubah · pencatatan tetap bisa dilanjutkan.' : 'Klik catatan untuk memperbaikinya atau menghapusnya.') +
            '</p>' +
          '</div>' +
        '</div>' +
        '<div class="table-wrap">' +
          '<table class="data-table">' +
            '<thead><tr><th>Waktu Dicatat</th><th>Pemain</th><th>Kejadian</th><th class="num">Aksi</th></tr></thead>' +
            '<tbody>' + riwayatHtml + '</tbody>' +
          '</table>' +
        '</div>' +
      '</div>';

    // Pasang event pilih pemain di lapangan
    container.querySelectorAll('[data-pilih-live]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var p = btn.getAttribute('data-pilih-live').split(':');
        if (sesi.terpilih && sesi.terpilih.tim === p[0] && sesi.terpilih.id === p[1]) {
          sesi.terpilih = null;
        } else {
          sesi.terpilih = { tim: p[0], id: p[1] };
        }
        sesi.pesanSimpan = '';
        renderLive(container);
      });
    });

    // Pasang event catat kejadian
    container.querySelectorAll('[data-catat-kj]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (!pemainDipilih) return;
        var kj = btn.getAttribute('data-catat-kj');
        sesi.riwayat.unshift({
          id: 'lg_' + Date.now() + '_' + Math.floor(Math.random() * 100),
          waktu: waktuSekarang(),
          tim: sesi.terpilih.tim,
          playerId: pemainDipilih.id,
          nomor: pemainDipilih.nomor,
          nama: pemainDipilih.nama,
          kejadian: kj,
          tersimpan: sesi.online
        });
        sesi.pesanSimpan = 'Tercatat: #' + pemainDipilih.nomor + ' ' + pemainDipilih.nama + ' — ' + kj + (sesi.online ? '.' : ' (antrean offline).');
        sesi.terpilih = null;
        renderLive(container);
      });
    });

    // Pergantian pemain
    document.getElementById('btn-pergantian').addEventListener('click', function () {
      bukaModalPergantian(function () { renderLive(container); });
    });

    // Simulasi koneksi offline / online
    document.getElementById('btn-simulasi-koneksi').addEventListener('click', function () {
      sesi.online = !sesi.online;
      if (sesi.online) {
        sesi.riwayat.forEach(function (r) { r.tersimpan = true; });
        sesi.pesanSimpan = 'Koneksi pulih. Semua catatan yang tertunda berhasil disimpan.';
      } else {
        sesi.pesanSimpan = '';
      }
      renderLive(container);
    });

    // Buka ubah catatan inline
    container.querySelectorAll('[data-buka-edit]').forEach(function (tr) {
      tr.addEventListener('click', function () {
        var lid = tr.getAttribute('data-buka-edit');
        var item = sesi.riwayat.find(function (r) { return r.id === lid; });
        if (!item) return;
        sesi.editLogId = lid;
        sesi.editKejadianTemp = item.kejadian;
        renderLive(container);
      });
    });

    container.querySelectorAll('[data-edit-kj]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        sesi.editKejadianTemp = btn.getAttribute('data-edit-kj');
        renderLive(container);
      });
    });

    var btnTutupEdit = document.getElementById('tutup-edit-log');
    if (btnTutupEdit) btnTutupEdit.addEventListener('click', function () {
      sesi.editLogId = null;
      renderLive(container);
    });

    container.querySelectorAll('[data-simpan-log]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var lid = btn.getAttribute('data-simpan-log');
        var item = sesi.riwayat.find(function (r) { return r.id === lid; });
        if (item && sesi.editKejadianTemp) {
          item.kejadian = sesi.editKejadianTemp;
          item.tersimpan = sesi.online;
          sesi.pesanSimpan = 'Catatan #' + item.nomor + ' ' + item.nama + ' berhasil diubah menjadi ' + item.kejadian + '.';
        }
        sesi.editLogId = null;
        renderLive(container);
      });
    });

    container.querySelectorAll('[data-hapus-log]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var lid = btn.getAttribute('data-hapus-log');
        sesi.riwayat = sesi.riwayat.filter(function (r) { return r.id !== lid; });
        sesi.editLogId = null;
        sesi.pesanSimpan = 'Catatan dihapus dan skor telah diperbarui.';
        renderLive(container);
      });
    });

    // Konfirmasi akhiri pertandingan (Skeleton Board 121)
    document.getElementById('btn-akhiri-laga').addEventListener('click', function () {
      var pending = sesi.riwayat.filter(function (r) { return !r.tersimpan; }).length;
      window.Spiritz.bukaModal(
        '<h3 class="card-title">Akhiri pertandingan?</h3>' +
        '<p class="card-subtitle">Pertandingan akan ditandai selesai dan statistik akhir kedua tim disimpan.' +
          (pending > 0 ? ' Ada <strong>' + pending + ' catatan</strong> yang belum tersimpan; catatan itu disimpan dulu sebelum pertandingan selesai.' : '') +
        '</p>' +
        '<div class="modal-actions">' +
          '<button type="button" class="btn btn-secondary" id="akhiri-batal">Batal</button>' +
          '<button type="button" class="btn btn-danger" id="akhiri-ya" data-track="ST01 Ya Akhiri Pertandingan">Ya, Akhiri Pertandingan</button>' +
        '</div>',
        function (modalBox, tutup) {
          modalBox.querySelector('#akhiri-batal').addEventListener('click', tutup);
          modalBox.querySelector('#akhiri-ya').addEventListener('click', function () {
            sesi.riwayat.forEach(function (r) { r.tersimpan = true; });
            var finalBox = hitungBoxScoreDariRiwayat();
            var idBaru = 'm_baru_' + Date.now();
            window.Spiritz.data.pertandinganTim.unshift({
              id: idBaru,
              tanggal: sesi.tanggal,
              lawan: sesi.lawan,
              tempat: sesi.tempat,
              jenis: sesi.jenis,
              status: 'Selesai',
              timSendiri: finalBox.sendiri,
              timLawan: finalBox.lawan,
              riwayatCatatan: sesi.riwayat.map(function (r) {
                return {
                  id: r.id, waktu: r.waktu,
                  tim: r.tim === 'sendiri' ? 'Tim Sendiri' : 'Tim Lawan',
                  nomor: r.nomor, nama: r.nama, kejadian: r.kejadian
                };
              })
            });
            matchSelesaiId = idBaru;
            tutup();
            window.Spiritz.navigate('st01-selesai');
          });
        }
      );
    });
  }

  // Layar Pertandingan Selesai (Skeleton Board 123)
  function renderSelesai(container) {
    var utils = window.Spiritz.utils;
    var match = window.Spiritz.data.pertandinganTim.find(function (m) { return m.id === matchSelesaiId; }) || window.Spiritz.data.pertandinganTim[0];

    container.innerHTML =
      '<div class="card empty-state" style="max-width:620px;margin:32px auto;border-style:solid">' +
        '<div style="width:64px;height:64px;border-radius:50%;background:var(--success-bg);color:var(--success);font-size:28px;font-weight:700;display:flex;align-items:center;justify-content:center;margin:0 auto 16px">✓</div>' +
        '<h3>Pertandingan selesai</h3>' +
        '<p><strong>vs ' + match.lawan + ' · ' + utils.formatTanggal(match.tanggal, false) + '</strong><br/>Statistik akhir kedua tim dan status turun bermain tiap pemain sudah tersimpan.</p>' +
        '<div style="display:flex;justify-content:center;gap:10px;flex-wrap:wrap">' +
          '<button type="button" class="btn btn-primary" id="st01-lihat-hasil">Lihat Hasil Pertandingan</button>' +
          '<button type="button" class="btn btn-soft" id="st01-catat-baru">Catat Pertandingan Baru</button>' +
          '<button type="button" class="btn btn-secondary" id="st01-ke-daftar">Kembali ke Daftar Pertandingan</button>' +
        '</div>' +
      '</div>';

    document.getElementById('st01-lihat-hasil').addEventListener('click', function () {
      window.Spiritz.navigate('st01-hasil', { matchId: match.id });
    });
    document.getElementById('st01-catat-baru').addEventListener('click', function () {
      if (window.Spiritz.pages.st01a) window.Spiritz.pages.st01a.inisialisasiWizardBaru();
      window.Spiritz.navigate('st01-wizard');
    });
    document.getElementById('st01-ke-daftar').addEventListener('click', function () {
      window.Spiritz.navigate('st01-daftar');
    });
  }

  window.Spiritz.pages.st01b = {
    mulaiSesi: mulaiSesi,
    render: function (container, route) {
      if (route === 'st01-selesai') renderSelesai(container);
      else renderLive(container);
    }
  };
})();
