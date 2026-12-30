/* =========================================================
   HALAMAN ST01-B — LIVE PENCATATAN PERTANDINGAN
   Mengacu pada board Skeleton & Hi-Fi ST01-B (15 layar):
   Pencatatan 3 kolom, Pilih Pemain & Kejadian, Pergantian Pemain
   multi-ganti, Ubah & Hapus Catatan inline (Diubah/Dihapus),
   Simulasi Koneksi Offline, Konfirmasi Akhiri + Menunggu Koneksi,
   dan Layar Pertandingan Selesai.
   ========================================================= */

window.Spiritz = window.Spiritz || {};
window.Spiritz.pages = window.Spiritz.pages || {};

(function () {
  var KEJADIAN_SERANGAN_UTAMA = ['FG Masuk', 'FG Gagal', '3P Masuk', '3P Gagal'];
  var KEJADIAN_SERANGAN_FT = ['FT Masuk', 'FT Gagal'];
  var KEJADIAN_SERANGAN = ['FG Masuk', 'FG Gagal', '3P Masuk', '3P Gagal', 'Assist', 'FT Masuk', 'FT Gagal'];
  var KEJADIAN_PERTAHANAN = ['Rebound', 'Steal', 'Block'];
  var KEJADIAN_KESALAHAN = ['Turnover'];

  var sesi = null;
  var matchSelesaiId = null;
  var liveContainerAktif = null;
  var onPulihMenunggu = null;

  function isBrowserOffline() {
    return Boolean(
      (window.Spiritz.net && window.Spiritz.net.isOffline()) ||
      (typeof navigator !== 'undefined' && navigator.onLine === false)
    );
  }

  function sedangDiLive() {
    if (!sesi || !liveContainerAktif || !document.body.contains(liveContainerAktif)) return false;
    if (window.Spiritz.net && typeof window.Spiritz.net.getRoute === 'function') {
      return window.Spiritz.net.getRoute() === 'st01-live';
    }
    return window.location.hash.indexOf('st01-live') !== -1;
  }

  window.addEventListener('offline', function () {
    if (!sesi) return;
    sesi.online = false;
    sesi.pesanRiwayat = '';
    if (sedangDiLive() && !onPulihMenunggu) {
      renderLive(liveContainerAktif);
    }
  });

  window.addEventListener('online', function () {
    if (!sesi) return;
    if (typeof onPulihMenunggu === 'function') {
      var cb = onPulihMenunggu;
      onPulihMenunggu = null;
      cb();
      return;
    }
    if (!sesi.simulasiOffline && !sesi.online) {
      sesi.online = true;
      var adaTertunda = sesi.riwayat.some(function (r) { return !r.tersimpan && !r.dihapus; });
      sesi.riwayat.forEach(function (r) { r.tersimpan = true; });
      perbaruiWaktuTersimpanSesi();
      sesi.pesanRiwayat = adaTertunda
        ? 'Koneksi pulih. Semua catatan yang tertunda berhasil disimpan.'
        : 'Koneksi kembali tersambung.';
      sesi.pesanRiwayatTipe = 'success';
      if (sedangDiLive()) {
        renderLive(liveContainerAktif);
      }
    }
  });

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

  function urutNomor(arr) {
    return (arr || []).slice().sort(function (a, b) {
      return Number(a.nomor) - Number(b.nomor);
    });
  }

  function jamSekarangTitik() {
    var d = new Date();
    return String(d.getHours()).padStart(2, '0') + '.' + String(d.getMinutes()).padStart(2, '0');
  }

  function simpanSesiKeStorage() {
    if (!window.Spiritz.data) return;
    window.Spiritz.data.st01Berlangsung = sesi ? JSON.parse(JSON.stringify(sesi)) : null;
    if (window.Spiritz.storage) {
      window.Spiritz.storage.save();
    }
  }

  function muatSesiDariStorage() {
    if (!sesi && window.Spiritz.data && window.Spiritz.data.st01Berlangsung) {
      sesi = JSON.parse(JSON.stringify(window.Spiritz.data.st01Berlangsung));
      sesi.online = !isBrowserOffline() && !sesi.simulasiOffline;
    }
    return sesi;
  }

  function ambilSesiAktif() {
    return muatSesiDariStorage();
  }

  function resetSesi() {
    sesi = null;
    onPulihMenunggu = null;
  }

  function perbaruiWaktuTersimpanSesi() {
    if (sesi && sesi.online) {
      sesi.waktuTersimpan = jamSekarangTitik();
    }
    simpanSesiKeStorage();
  }

  // Mulai sesi live dari data Wizard ST01-A (Riwayat Catatan mulai kosong)
  function mulaiSesi(cfg) {
    var timSendiri = urutNomor(cfg.starterSendiri).map(function (p) { return salinPemainLive(p, 'Starter', true); })
      .concat(urutNomor(cfg.cadanganSendiri).map(function (p) { return salinPemainLive(p, 'Cadangan', false); }));
    var timLawan = urutNomor(cfg.starterLawan).map(function (p) { return salinPemainLive(p, 'Starter', true); })
      .concat(urutNomor(cfg.cadanganLawan).map(function (p) { return salinPemainLive(p, 'Cadangan', false); }));

    sesi = {
      id: 'live_' + Date.now(),
      tanggal: cfg.tanggal,
      lawan: cfg.lawan,
      tempat: cfg.tempat,
      jenis: cfg.jenis,
      online: !isBrowserOffline(),
      simulasiOffline: false,
      waktuTersimpan: jamSekarangTitik(),
      terpilih: null, // { tim: 'sendiri'|'lawan', id }
      editLogId: null,
      editPemainKey: '',
      editKejadianTemp: '',
      pesanRiwayat: '',
      pesanRiwayatTipe: 'success',
      baruDicatatId: null,
      timSendiri: timSendiri,
      timLawan: timLawan,
      riwayat: []
    };
    simpanSesiKeStorage();
  }

  // Hitung box score kedua tim secara dinamis dari riwayat kejadian aktif (tidak termasuk yang dihapus)
  function hitungBoxScoreDariRiwayat() {
    function buatPeta(roster) {
      var map = {};
      roster.forEach(function (p) {
        map[p.id] = {
          playerId: p.id, nomor: p.nomor, nama: p.nama, peran: p.peranAwal, turun: p.pernahTurun,
          fg: 0, fga: 0, p3: 0, p3a: 0, ft: 0, fta: 0, reb: 0, ast: 0, stl: 0, blk: 0, to: 0
        };
      });
      return map;
    }

    var mapSendiri = buatPeta(sesi.timSendiri);
    var mapLawan = buatPeta(sesi.timLawan);

    sesi.riwayat.forEach(function (ev) {
      if (ev.dihapus) return;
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

    return {
      sendiri: urutNomor(Object.keys(mapSendiri).map(function (k) { return mapSendiri[k]; })),
      lawan: urutNomor(Object.keys(mapLawan).map(function (k) { return mapLawan[k]; }))
    };
  }

  function waktuSekarang() {
    var d = new Date();
    return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  }

  // Finalisasi pertandingan: simpan ke pertandinganTim, sinkronkan ke pemainTim & localStorage
  function selesaikanDanSimpanPertandingan() {
    var ui = window.Spiritz.ui;
    var utils = window.Spiritz.utils;
    sesi.riwayat.forEach(function (r) { r.tersimpan = true; });
    var finalBox = hitungBoxScoreDariRiwayat();
    var skorSpiritz = finalBox.sendiri.reduce(function (acc, p) {
      return acc + (p.turun ? utils.hitungPoin(p) : 0);
    }, 0);
    var skorLawan = finalBox.lawan.reduce(function (acc, p) {
      return acc + (p.turun ? utils.hitungPoin(p) : 0);
    }, 0);
    var idBaru = 'm_baru_' + Date.now();
    var matchBaru = {
      id: idBaru,
      tanggal: sesi.tanggal,
      lawan: sesi.lawan,
      tempat: sesi.tempat,
      jenis: sesi.jenis,
      skorSpiritz: skorSpiritz,
      skorLawan: skorLawan,
      status: 'Selesai',
      timSendiri: finalBox.sendiri,
      timLawan: finalBox.lawan,
      riwayatCatatan: sesi.riwayat.filter(function (r) { return !r.dihapus; }).map(function (r) {
        return {
          id: r.id, waktu: r.waktu,
          tim: r.tim === 'sendiri' ? 'Tim Sendiri' : 'Tim Lawan',
          nomor: r.nomor, nama: r.nama, kejadian: r.kejadian
        };
      })
    };

    window.Spiritz.data.pertandinganTim.unshift(matchBaru);
    sesi = null;
    window.Spiritz.data.st01Berlangsung = null;
    if (window.Spiritz.storage) {
      if (window.Spiritz.storage.sinkronPertandinganKePemain) {
        window.Spiritz.storage.sinkronPertandinganKePemain(matchBaru);
      }
      window.Spiritz.storage.save();
    }
    matchSelesaiId = idBaru;
    ui.Modal.close();
    ui.Toast.show('Pertandingan selesai dan statistik akhir tersimpan.');
    window.Spiritz.navigate('st01-selesai');
  }

  // Modal Pergantian Pemain (mendukung ganti lebih dari 1 pemain sebelum menekan Selesai)
  function bukaModalPergantian(onSelesai) {
    var ui = window.Spiritz.ui;
    var tabTim = 'sendiri';
    var keluarId = null;
    var masukId = null;
    var sudahGanti = false;
    var pesanSub = '';

    function gambarModal(box, tutup) {
      var roster = tabTim === 'sendiri' ? sesi.timSendiri : sesi.timLawan;
      var lapangan = roster.filter(function (p) { return p.diLapangan; });
      var bangku = roster.filter(function (p) { return !p.diLapangan; });

      var pOutObj = lapangan.find(function (p) { return p.id === keluarId; });
      var pInObj = bangku.find(function (p) { return p.id === masukId; });

      var hintTeks = (pOutObj && pInObj)
        ? '#' + pOutObj.nomor + ' keluar, #' + pInObj.nomor + ' masuk'
        : (sudahGanti
            ? 'Bisa mengganti pemain lagi sebelum menekan Selesai.'
            : 'Pilih satu pemain keluar dan satu pemain masuk.');

      var tombolAksi = !sudahGanti
        ? ui.Button({ label: 'Batal', variant: 'secondary', size: 'M', id: 'sub-batal', testId: 'btn-sub-batal' }) +
          ui.Button({ label: 'Konfirmasi Pergantian', variant: 'primary', size: 'M', id: 'sub-konfirm', testId: 'btn-sub-konfirm', disabled: !(keluarId && masukId), track: 'ST01 Konfirmasi Pergantian' })
        : ui.Button({ label: 'Konfirmasi Pergantian', variant: 'primary', size: 'M', id: 'sub-konfirm', testId: 'btn-sub-konfirm', disabled: !(keluarId && masukId), track: 'ST01 Konfirmasi Pergantian' }) +
          ui.Button({ label: 'Selesai', variant: 'primary', size: 'M', id: 'sub-selesai', testId: 'btn-sub-selesai', track: 'ST01 Selesai Pergantian' });

      box.innerHTML =
        '<h3 class="card-title text-h4">Pergantian Pemain</h3>' +

        '<div class="sub-pill-tabs">' +
          ui.Button({ label: 'Tim Sendiri', variant: tabTim === 'sendiri' ? 'primary' : 'secondary', size: 'S', testId: 'sub-tab-sendiri', attrs: { 'data-sub-tim': 'sendiri' } }) +
          ui.Button({ label: 'Tim Lawan', variant: tabTim === 'lawan' ? 'primary' : 'secondary', size: 'S', testId: 'sub-tab-lawan', attrs: { 'data-sub-tim': 'lawan' } }) +
        '</div>' +

        (pesanSub ? ui.Toast.render(pesanSub) : '') +

        '<div class="flex-grid-2 align-start">' +
          '<div class="flex-col-sm">' +
            '<div class="text-caption text-muted">Pemain Keluar</div>' +
            '<div class="flex-col-sm">' +
              lapangan.map(function (p) {
                var aktif = keluarId === p.id;
                return ui.Button({
                  variant: 'secondary',
                  size: 'M',
                  alignStart: true,
                  fullWidth: true,
                  className: aktif ? 'btn-player-selected' : '',
                  testId: 'sub-out-' + p.nomor,
                  attrs: { 'data-sub-out': p.id },
                  html: '<span class="jersey-num jersey-num-sm text-caption-semibold">' + p.nomor + '</span><span>' + p.nama + '</span>'
                });
              }).join('') +
            '</div>' +
          '</div>' +
          '<div class="flex-col-sm">' +
            '<div class="text-caption text-muted">Pemain Masuk</div>' +
            '<div class="flex-col-sm">' +
              (bangku.length === 0 ? '<span class="text-caption text-muted">Tidak ada pemain cadangan.</span>' : bangku.map(function (p) {
                var aktif = masukId === p.id;
                return ui.Button({
                  variant: 'secondary',
                  size: 'M',
                  alignStart: true,
                  fullWidth: true,
                  className: aktif ? 'btn-player-selected' : '',
                  testId: 'sub-in-' + p.nomor,
                  attrs: { 'data-sub-in': p.id },
                  html: '<span class="jersey-num jersey-num-sm text-caption-semibold">' + p.nomor + '</span><span>' + p.nama + '</span>'
                });
              }).join('')) +
            '</div>' +
          '</div>' +
        '</div>' +

        '<div class="profile-divider"></div>' +

        '<div class="flex-between">' +
          '<span class="text-body-small text-muted">' + hintTeks + '</span>' +
          '<div class="flex-row-wrap">' + tombolAksi + '</div>' +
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
          var oid = b.getAttribute('data-sub-out');
          keluarId = keluarId === oid ? null : oid;
          gambarModal(box, tutup);
        });
      });

      box.querySelectorAll('[data-sub-in]').forEach(function (b) {
        b.addEventListener('click', function () {
          var iid = b.getAttribute('data-sub-in');
          masukId = masukId === iid ? null : iid;
          gambarModal(box, tutup);
        });
      });

      var btnBatal = box.querySelector('#sub-batal');
      if (btnBatal) btnBatal.addEventListener('click', tutup);

      var btnSelesai = box.querySelector('#sub-selesai');
      if (btnSelesai) btnSelesai.addEventListener('click', function () {
        tutup();
        onSelesai();
      });

      box.querySelector('#sub-konfirm').addEventListener('click', function () {
        var pOut = roster.find(function (p) { return p.id === keluarId; });
        var pIn = roster.find(function (p) { return p.id === masukId; });
        if (pOut && pIn) {
          pOut.diLapangan = false;
          pIn.diLapangan = true;
          pIn.pernahTurun = true;
          if (sesi.terpilih && sesi.terpilih.id === pOut.id) sesi.terpilih = null;
          perbaruiWaktuTersimpanSesi();
          sudahGanti = true;
          pesanSub = 'Pergantian dicatat: #' + pOut.nomor + ' ' + pOut.nama + ' keluar, #' + pIn.nomor + ' ' + pIn.nama + ' masuk. Pilih pemain berikutnya atau tutup dengan Selesai.';
          keluarId = null;
          masukId = null;
          gambarModal(box, tutup);
        }
      });
    }

    ui.Modal.open({ wide: true, onMount: gambarModal });
  }

  // Modal Menunggu Koneksi saat Akhiri Pertandingan dalam keadaan offline
  // - Jika offline nyata browser: menunggu koneksi benar-benar pulih (event online / ping)
  // - Jika simulasi offline manual (browser sebenarnya online): otomatis lanjut setelah 3 detik
  function bukaModalMenungguKoneksi(pendingList) {
    var ui = window.Spiritz.ui;
    var totalPending = pendingList.length;
    var tersimpanCount = 0;
    var sudahSelesai = false;
    var pollTimer = null;

    var judulModal = totalPending > 0
      ? 'Menunggu koneksi untuk menyimpan ' + totalPending + ' catatan'
      : 'Menunggu koneksi untuk menyimpan hasil pertandingan';

    function gambarMenunggu(box) {
      box.innerHTML =
        '<div class="flex-col">' +
          '<div class="spinner-ring"></div>' +
          '<h3 class="card-title text-h4">' + judulModal + '</h3>' +
          '<p class="card-subtitle text-body-small">Pertandingan baru ditandai selesai setelah semua catatan tersimpan. Jangan tutup halaman ini; penyimpanan berjalan otomatis begitu koneksi kembali.</p>' +
          (totalPending > 0
            ? '<div class="text-body-small-semibold tabular-nums">' + tersimpanCount + ' dari ' + totalPending + ' catatan tersimpan</div>'
            : '<div class="text-body-small-semibold">Menunggu koneksi kembali tersambung...</div>') +
        '</div>';
    }

    ui.Modal.open({
      closable: false,
      onMount: function (box) {
        gambarMenunggu(box);

        function lanjutSelesai() {
          if (sudahSelesai) return;
          sudahSelesai = true;
          onPulihMenunggu = null;
          if (pollTimer) { clearInterval(pollTimer); pollTimer = null; }
          sesi.online = true;
          sesi.simulasiOffline = false;
          pendingList.forEach(function (r) { r.tersimpan = true; });
          tersimpanCount = totalPending;
          perbaruiWaktuTersimpanSesi();
          gambarMenunggu(box);
          setTimeout(function () {
            selesaikanDanSimpanPertandingan();
          }, 400);
        }

        if (isBrowserOffline()) {
          // Offline nyata: tunggu sampai browser kembali online
          onPulihMenunggu = lanjutSelesai;
          pollTimer = setInterval(function () {
            if (sudahSelesai) { clearInterval(pollTimer); return; }
            if (typeof navigator !== 'undefined' && navigator.onLine !== false) {
              if (window.Spiritz.net && window.Spiritz.net.cekKoneksi) {
                window.Spiritz.net.cekKoneksi(lanjutSelesai, function () {});
              } else {
                lanjutSelesai();
              }
            }
          }, 2500);
        } else {
          // Simulasi offline manual (internet sebenarnya aktif): auto lanjut 3 detik
          setTimeout(lanjutSelesai, 3000);
        }
      }
    });
  }

  // Render Halaman Live Pencatatan (ST01-B)
  function renderLive(container) {
    liveContainerAktif = container;
    muatSesiDariStorage();
    if (!sesi) {
      if (window.Spiritz.pages.st01a) window.Spiritz.pages.st01a.inisialisasiWizardBaru();
      window.Spiritz.navigate('st01-wizard');
      return;
    }
    if (isBrowserOffline()) {
      sesi.online = false;
    }
    simpanSesiKeStorage();

    var utils = window.Spiritz.utils;
    var ui = window.Spiritz.ui;
    var belumTersimpan = sesi.riwayat.filter(function (r) { return !r.tersimpan && !r.dihapus; }).length;

    var pemainDipilih = null;
    if (sesi.terpilih) {
      var rstr = sesi.terpilih.tim === 'sendiri' ? sesi.timSendiri : sesi.timLawan;
      pemainDipilih = rstr.find(function (p) { return p.id === sesi.terpilih.id && p.diLapangan; }) || null;
      if (!pemainDipilih) sesi.terpilih = null;
    }

    function renderDaftarKolom(roster, kodeTim) {
      var lapangan = roster.filter(function (p) { return p.diLapangan; });
      var bangku = urutNomor(roster.filter(function (p) { return !p.diLapangan; }));

      return (
        '<div class="flex-col-sm">' +
          '<div class="text-caption text-muted">Di Lapangan</div>' +
          '<div class="flex-col-sm">' +
            lapangan.map(function (p) {
              var aktif = sesi.terpilih && sesi.terpilih.tim === kodeTim && sesi.terpilih.id === p.id;
              return ui.Button({
                variant: 'secondary',
                size: 'M',
                fullWidth: true,
                alignStart: true,
                className: aktif ? 'btn-player-selected' : '',
                testId: 'btn-player-' + kodeTim + '-' + p.nomor,
                attrs: { 'data-pilih-live': kodeTim + ':' + p.id },
                track: 'ST01 Pilih Pemain #' + p.nomor,
                html: '<span class="jersey-num jersey-num-sm text-caption-semibold">' + p.nomor + '</span><span>' + p.nama + '</span>'
              });
            }).join('') +
          '</div>' +
        '</div>' +

        '<div class="flex-col-sm">' +
          '<div class="text-caption text-muted">Di Bangku Cadangan</div>' +
          '<div class="flex-col-sm">' +
            (bangku.length === 0 ? '<span class="text-caption text-muted">Tidak ada cadangan</span>' : bangku.map(function (p) {
              return '<div class="live-bench-item text-body-small"><span class="jersey-num jersey-num-sm text-caption-semibold">' + p.nomor + '</span><span>' + p.nama + '</span></div>';
            }).join('')) +
          '</div>' +
        '</div>'
      );
    }

    // Opsi dropdown pemain untuk mode Ubah Catatan inline
    var opsiPemainEdit = sesi.timSendiri.map(function (p) {
      return { value: 'sendiri:' + p.id, label: '#' + p.nomor + ' ' + p.nama };
    }).concat(sesi.timLawan.map(function (p) {
      return { value: 'lawan:' + p.id, label: '#' + p.nomor + ' ' + p.nama + ' (' + sesi.lawan + ')' };
    }));

    var riwayatHtml = sesi.riwayat.length === 0
      ? '<tr><td colspan="4" class="empty-cell">Belum ada kejadian dicatat. Pilih pemain di lapangan lalu klik kejadian.</td></tr>'
      : sesi.riwayat.map(function (ev) {
          var labelTim = ev.tim === 'sendiri' ? 'Tim Sendiri' : 'Tim Lawan';

          // Mode Ubah Catatan inline (Layar 7, 8, 9)
          if (sesi.editLogId === ev.id && !ev.dihapus) {
            var keyAsli = ev.tim + ':' + ev.playerId;
            var adaPerubahan = (sesi.editPemainKey !== keyAsli) || (sesi.editKejadianTemp !== ev.kejadian);

            function renderTombolEditKj(daftar) {
              return daftar.map(function (k) {
                var aktif = sesi.editKejadianTemp === k;
                return ui.Button({
                  label: k,
                  variant: aktif ? 'primary' : 'secondary',
                  size: 'S',
                  testId: 'edit-kj-' + k.toLowerCase().replace(/\s+/g, '-'),
                  attrs: { 'data-edit-kj': k }
                });
              }).join('');
            }

            return (
              '<tr>' +
                '<td colspan="4">' +
                  '<div class="inline-edit-panel">' +
                    '<div class="inline-edit-top">' +
                      '<div class="flex-col-sm">' +
                        '<strong class="text-body-small-semibold tabular-nums">' + ev.waktu + '</strong>' +
                        '<span class="text-caption text-muted">Ubah catatan</span>' +
                      '</div>' +
                      ui.Dropdown({
                        id: 'edit-log-pemain',
                        label: 'Pemain',
                        options: opsiPemainEdit,
                        value: sesi.editPemainKey,
                        grow: true
                      }) +
                      '<div class="flex-row-wrap">' +
                        ui.Button({ label: 'Hapus catatan', variant: 'link', testId: 'btn-hapus-catatan', attrs: { 'data-hapus-log': ev.id }, track: 'ST01 Hapus Catatan' }) +
                        ui.Button({ label: 'Tutup', variant: 'secondary', size: 'S', id: 'tutup-edit-log', testId: 'btn-tutup-edit' }) +
                        ui.Button({ label: 'Simpan', variant: 'primary', size: 'S', disabled: !adaPerubahan, testId: 'btn-simpan-edit', attrs: { 'data-simpan-log': ev.id }, track: 'ST01 Simpan Ubah Catatan' }) +
                      '</div>' +
                    '</div>' +
                    '<div class="inline-edit-events">' +
                      '<span class="text-caption text-muted">Kejadian</span>' +
                      renderTombolEditKj(KEJADIAN_SERANGAN) +
                      '<span class="inline-edit-sep"></span>' +
                      renderTombolEditKj(KEJADIAN_PERTAHANAN) +
                      '<span class="inline-edit-sep"></span>' +
                      renderTombolEditKj(KEJADIAN_KESALAHAN) +
                    '</div>' +
                  '</div>' +
                '</td>' +
              '</tr>'
            );
          }

          // Baris catatan yang sudah dihapus (tetap terlihat dengan coretan + Chip Dihapus — Layar 11)
          if (ev.dihapus) {
            return (
              '<tr class="row-deleted">' +
                '<td class="text-strike tabular-nums">' + ev.waktu + '</td>' +
                '<td class="text-strike">#' + ev.nomor + ' ' + ev.nama + ' (' + labelTim + ')</td>' +
                '<td>' + ev.kejadian + '</td>' +
                '<td class="action-col"><div class="flex-end">' + ui.Chip({ label: 'Dihapus', variant: 'default' }) + '<span class="text-subtle">›</span></div></td>' +
              '</tr>'
            );
          }

          var isBaru = sesi.baruDicatatId === ev.id;
          var chips = '';
          if (isBaru) chips += '<span class="text-caption text-muted">Baru dicatat</span>';
          if (ev.diubah) chips += ui.Chip({ label: 'Diubah', variant: 'default' });
          if (!ev.tersimpan) chips += ui.Chip({ label: 'Belum tersimpan', variant: 'default' });

          return (
            '<tr class="row-clickable' + (isBaru ? ' row-new' : '') + '" data-buka-edit="' + ev.id + '" data-testid="row-catatan-' + ev.id + '">' +
              '<td class="tabular-nums">' + (isBaru || ev.diubah ? '<strong>' + ev.waktu + '</strong>' : ev.waktu) + '</td>' +
              '<td>' + (isBaru || ev.diubah ? '<strong>#' + ev.nomor + ' ' + ev.nama + ' (' + labelTim + ')</strong>' : '#' + ev.nomor + ' ' + ev.nama + ' (' + labelTim + ')') + '</td>' +
              '<td><strong>' + ev.kejadian + '</strong></td>' +
              '<td class="action-col"><div class="flex-end">' + chips + '<span class="text-subtle">›</span></div></td>' +
            '</tr>'
          );
        }).join('');

    // Status header kanan Riwayat Catatan
    var riwayatHeaderKanan = sesi.pesanRiwayat
      ? ui.Toast.render(sesi.pesanRiwayat, { block: false, variant: sesi.pesanRiwayatTipe || 'success' })
      : (sesi.editLogId
          ? '<span class="text-caption text-muted">1 catatan sedang diubah · pencatatan tetap bisa dilanjutkan</span>'
          : '<span class="text-caption text-muted">Klik catatan untuk memperbaikinya</span>');

    // Status koneksi kanan atas (klik untuk simulasi offline/online)
    var tampilOffline = !sesi.online || belumTersimpan > 0;
    var syncStatusHtml =
      '<button type="button" class="sync-status-btn text-body-small-semibold' + (tampilOffline ? ' is-offline' : '') + '" id="btn-simulasi-koneksi" data-testid="btn-toggle-koneksi" data-track="ST01 Toggle Koneksi" title="Klik untuk simulasi koneksi offline / online">' +
        ui.icon(tampilOffline ? 'clock' : 'cloudCheck', 20) +
        '<span>' + (tampilOffline ? 'Belum tersimpan (' + belumTersimpan + ')' : 'Tersimpan · ' + (sesi.waktuTersimpan || jamSekarangTitik())) + '</span>' +
      '</button>';

    var eventReadyCls = pemainDipilih ? 'btn-event-ready' : '';

    container.innerHTML =
      '<div class="live-header-block">' +
        '<div class="page-header">' +
          '<div class="page-header-copy live-header-copy">' +
            '<h1 class="page-title text-h3">Pencatatan Pertandingan</h1>' +
            '<div class="live-meta-row text-body-small">' +
              '<span class="live-meta-item"><span class="text-muted">Tanggal</span><strong>' + utils.formatTanggal(sesi.tanggal, false) + '</strong></span>' +
              '<span class="live-meta-item"><span class="text-muted">Lawan</span><strong>' + sesi.lawan + '</strong></span>' +
              '<span class="live-meta-item"><span class="text-muted">Tempat</span><strong>' + sesi.tempat + '</strong></span>' +
              '<span class="live-meta-item"><span class="text-muted">Jenis Pertandingan</span><strong>' + sesi.jenis + '</strong></span>' +
            '</div>' +
          '</div>' +
          '<div class="page-actions">' +
            syncStatusHtml +
            ui.Button({ label: 'Akhiri Pertandingan', variant: 'secondary', size: 'M', id: 'btn-akhiri-laga', testId: 'btn-akhiri-pertandingan', track: 'ST01 Akhiri Pertandingan' }) +
          '</div>' +
        '</div>' +
        '<div class="live-meta-item text-body-small"><span class="text-muted">Status Pertandingan</span><strong>Sedang berlangsung</strong></div>' +
      '</div>' +

      (!sesi.online
        ? ui.Banner({ message: 'Koneksi terputus. Pencatatan tetap diproses dan akan disimpan saat koneksi tersedia.', variant: 'info' })
        : '') +

      // Layout 3 kolom flexbox sesuai Skeleton & Hi-Fi ST01-B
      '<div class="live-layout">' +
        ui.Card({
          title: 'Tim Sendiri',
          className: 'live-col-team',
          content: '<div class="live-team-scroll">' + renderDaftarKolom(sesi.timSendiri, 'sendiri') + '</div>'
        }) +

        ui.Card({
          title: 'Pencatatan',
          subtitle: pemainDipilih
            ? 'Pilih kejadian untuk <strong>#' + pemainDipilih.nomor + ' ' + pemainDipilih.nama + '</strong>'
            : 'Pilih pemain di lapangan dulu',
          className: 'live-col-center',
          content:
            '<div class="flex-col-sm">' +
              '<div class="text-caption text-muted">Serangan</div>' +
              '<div class="aksi-flex-2">' +
                KEJADIAN_SERANGAN_UTAMA.map(function (k) {
                  return ui.Button({
                    label: k,
                    variant: 'secondary',
                    size: 'L',
                    disabled: !pemainDipilih,
                    className: eventReadyCls,
                    testId: 'btn-catat-' + k.toLowerCase().replace(/\s+/g, '-'),
                    attrs: { 'data-catat-kj': k },
                    track: 'ST01 Catat ' + k
                  });
                }).join('') +
              '</div>' +
              ui.Button({
                label: 'Assist',
                variant: 'secondary',
                size: 'L',
                fullWidth: true,
                disabled: !pemainDipilih,
                className: eventReadyCls,
                testId: 'btn-catat-assist',
                attrs: { 'data-catat-kj': 'Assist' },
                track: 'ST01 Catat Assist'
              }) +
              '<div class="aksi-flex-2">' +
                KEJADIAN_SERANGAN_FT.map(function (k) {
                  return ui.Button({
                    label: k,
                    variant: 'secondary',
                    size: 'M',
                    disabled: !pemainDipilih,
                    className: eventReadyCls,
                    testId: 'btn-catat-' + k.toLowerCase().replace(/\s+/g, '-'),
                    attrs: { 'data-catat-kj': k },
                    track: 'ST01 Catat ' + k
                  });
                }).join('') +
              '</div>' +
            '</div>' +

            '<div class="flex-col-sm">' +
              '<div class="text-caption text-muted">Pertahanan</div>' +
              '<div class="live-defense-row">' +
                ui.Button({
                  label: 'Rebound',
                  variant: 'secondary',
                  size: 'L',
                  disabled: !pemainDipilih,
                  className: ('live-defense-main ' + eventReadyCls).trim(),
                  testId: 'btn-catat-rebound',
                  attrs: { 'data-catat-kj': 'Rebound' },
                  track: 'ST01 Catat Rebound'
                }) +
                ui.Button({
                  label: 'Steal',
                  variant: 'secondary',
                  size: 'M',
                  disabled: !pemainDipilih,
                  className: ('live-defense-sub ' + eventReadyCls).trim(),
                  testId: 'btn-catat-steal',
                  attrs: { 'data-catat-kj': 'Steal' },
                  track: 'ST01 Catat Steal'
                }) +
                ui.Button({
                  label: 'Block',
                  variant: 'secondary',
                  size: 'M',
                  disabled: !pemainDipilih,
                  className: ('live-defense-sub ' + eventReadyCls).trim(),
                  testId: 'btn-catat-block',
                  attrs: { 'data-catat-kj': 'Block' },
                  track: 'ST01 Catat Block'
                }) +
              '</div>' +
            '</div>' +

            '<div class="flex-col-sm">' +
              '<div class="text-caption text-muted">Kesalahan</div>' +
              ui.Button({
                label: 'Turnover',
                variant: 'secondary',
                size: 'L',
                fullWidth: true,
                disabled: !pemainDipilih,
                className: eventReadyCls,
                testId: 'btn-catat-turnover',
                attrs: { 'data-catat-kj': 'Turnover' },
                track: 'ST01 Catat Turnover'
              }) +
            '</div>' +

            '<div class="live-sub-divider"></div>' +

            ui.Button({
              label: 'Pergantian Pemain',
              variant: 'secondary',
              size: 'M',
              fullWidth: true,
              className: 'btn-sub-muted',
              id: 'btn-pergantian',
              testId: 'btn-pergantian-pemain',
              track: 'ST01 Pergantian Pemain'
            })
        }) +

        ui.Card({
          title: 'Tim Lawan <span class="text-muted">· ' + sesi.lawan + '</span>',
          className: 'live-col-team',
          content: '<div class="live-team-scroll">' + renderDaftarKolom(sesi.timLawan, 'lawan') + '</div>'
        }) +
      '</div>' +

      ui.Card({
        className: 'live-riwayat-card',
        content:
          '<div class="flex-between">' +
            '<h2 class="card-title text-h4">Riwayat Catatan <span class="text-body-small text-muted">· terbaru di atas</span></h2>' +
            riwayatHeaderKanan +
          '</div>' +
          '<div class="riwayat-scroll">' +
            ui.Table({
              headHtml: '<tr><th>Waktu Dicatat</th><th>Pemain</th><th>Kejadian</th><th class="action-col"></th></tr>',
              bodyHtml: riwayatHtml
            }) +
          '</div>'
      });

    // Event pilih pemain di lapangan
    container.querySelectorAll('[data-pilih-live]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var p = btn.getAttribute('data-pilih-live').split(':');
        if (sesi.terpilih && sesi.terpilih.tim === p[0] && sesi.terpilih.id === p[1]) {
          sesi.terpilih = null;
        } else {
          sesi.terpilih = { tim: p[0], id: p[1] };
        }
        perbaruiWaktuTersimpanSesi();
        renderLive(container);
      });
    });

    // Event catat kejadian (tetap mempertahankan panel ubah catatan jika sedang terbuka — Layar 9)
    container.querySelectorAll('[data-catat-kj]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (!pemainDipilih) return;
        var kj = btn.getAttribute('data-catat-kj');
        var labelTim = sesi.terpilih.tim === 'sendiri' ? 'Tim Sendiri' : 'Tim Lawan';
        var newId = 'lg_' + Date.now() + '_' + Math.floor(Math.random() * 100);
        sesi.riwayat.unshift({
          id: newId,
          waktu: waktuSekarang(),
          tim: sesi.terpilih.tim,
          playerId: pemainDipilih.id,
          nomor: pemainDipilih.nomor,
          nama: pemainDipilih.nama,
          kejadian: kj,
          tersimpan: sesi.online,
          diubah: false,
          dihapus: false
        });
        sesi.baruDicatatId = newId;
        sesi.pesanRiwayat = kj + ' dicatat untuk #' + pemainDipilih.nomor + ' ' + pemainDipilih.nama + ' (' + labelTim + ')';
        sesi.pesanRiwayatTipe = 'success';
        sesi.terpilih = null;
        perbaruiWaktuTersimpanSesi();
        renderLive(container);
      });
    });

    // Pergantian pemain
    document.getElementById('btn-pergantian').addEventListener('click', function () {
      bukaModalPergantian(function () { renderLive(container); });
    });

    // Simulasi koneksi offline / online (klik indikator Tersimpan / Belum tersimpan)
    // Jika browser benar-benar offline, tetap bertahan di status offline
    document.getElementById('btn-simulasi-koneksi').addEventListener('click', function () {
      if (isBrowserOffline()) {
        sesi.online = false;
        sesi.pesanRiwayat = '';
        renderLive(container);
        return;
      }
      sesi.online = !sesi.online;
      sesi.simulasiOffline = !sesi.online;
      if (sesi.online) {
        sesi.riwayat.forEach(function (r) { r.tersimpan = true; });
        perbaruiWaktuTersimpanSesi();
        sesi.pesanRiwayat = 'Koneksi pulih. Semua catatan yang tertunda berhasil disimpan.';
        sesi.pesanRiwayatTipe = 'success';
      } else {
        sesi.pesanRiwayat = '';
        sesi.pesanRiwayatTipe = 'success';
      }
      renderLive(container);
    });

    // Buka ubah catatan inline
    container.querySelectorAll('[data-buka-edit]').forEach(function (tr) {
      tr.addEventListener('click', function () {
        var lid = tr.getAttribute('data-buka-edit');
        var item = sesi.riwayat.find(function (r) { return r.id === lid; });
        if (!item || item.dihapus) return;
        sesi.editLogId = lid;
        sesi.editPemainKey = item.tim + ':' + item.playerId;
        sesi.editKejadianTemp = item.kejadian;
        sesi.pesanRiwayat = '';
        perbaruiWaktuTersimpanSesi();
        renderLive(container);
      });
    });

    // Ubah pemain di dropdown inline edit
    var selPemainEdit = document.getElementById('edit-log-pemain');
    if (selPemainEdit) {
      selPemainEdit.addEventListener('change', function (e) {
        sesi.editPemainKey = e.target.value;
        perbaruiWaktuTersimpanSesi();
        renderLive(container);
      });
    }

    // Ubah kejadian di inline edit
    container.querySelectorAll('[data-edit-kj]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        sesi.editKejadianTemp = btn.getAttribute('data-edit-kj');
        perbaruiWaktuTersimpanSesi();
        renderLive(container);
      });
    });

    // Tutup inline edit tanpa menyimpan
    var btnTutupEdit = document.getElementById('tutup-edit-log');
    if (btnTutupEdit) {
      btnTutupEdit.addEventListener('click', function () {
        sesi.editLogId = null;
        renderLive(container);
      });
    }

    // Simpan perubahan catatan inline (Layar 10)
    container.querySelectorAll('[data-simpan-log]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var lid = btn.getAttribute('data-simpan-log');
        var item = sesi.riwayat.find(function (r) { return r.id === lid; });
        if (item && sesi.editKejadianTemp && sesi.editPemainKey) {
          var parts = sesi.editPemainKey.split(':');
          var timBaru = parts[0];
          var pidBaru = parts[1];
          var daftarTim = timBaru === 'sendiri' ? sesi.timSendiri : sesi.timLawan;
          var pBaru = daftarTim.find(function (p) { return p.id === pidBaru; });
          if (pBaru) {
            item.tim = timBaru;
            item.playerId = pBaru.id;
            item.nomor = pBaru.nomor;
            item.nama = pBaru.nama;
          }
          item.kejadian = sesi.editKejadianTemp;
          item.diubah = true;
          item.tersimpan = sesi.online;
          sesi.baruDicatatId = null;
          sesi.pesanRiwayat = 'Catatan ' + item.waktu + ' diubah menjadi #' + item.nomor + ' ' + item.nama + ' · ' + item.kejadian;
          sesi.pesanRiwayatTipe = 'success';
          perbaruiWaktuTersimpanSesi();
        }
        sesi.editLogId = null;
        renderLive(container);
      });
    });

    // Hapus catatan WAJIB lewat modal konfirmasi (Aturan E.22 & Layar 11)
    container.querySelectorAll('[data-hapus-log]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var lid = btn.getAttribute('data-hapus-log');
        var item = sesi.riwayat.find(function (r) { return r.id === lid; });
        if (!item) return;

        ui.Modal.open({
          title: 'Hapus catatan?',
          subtitle: 'Catatan ' + item.waktu + ' (' + item.kejadian + ' · #' + item.nomor + ' ' + item.nama + ') akan ditandai dihapus dan tidak dihitung ke statistik pertandingan.',
          actionsHtml:
            ui.Button({ label: 'Batal', variant: 'secondary', size: 'M', id: 'hapus-log-batal', testId: 'btn-hapus-log-batal' }) +
            ui.Button({ label: 'Ya, Hapus Catatan', variant: 'primary', size: 'M', id: 'hapus-log-ya', testId: 'btn-hapus-log-ya' }),
          onMount: function (box, tutup) {
            box.querySelector('#hapus-log-batal').addEventListener('click', tutup);
            box.querySelector('#hapus-log-ya').addEventListener('click', function () {
              item.dihapus = true;
              sesi.editLogId = null;
              sesi.baruDicatatId = null;
              sesi.pesanRiwayat = 'Catatan ' + item.waktu + ' (' + item.kejadian + ' · #' + item.nomor + ' ' + item.nama + ') dihapus';
              sesi.pesanRiwayatTipe = 'neutral';
              perbaruiWaktuTersimpanSesi();
              tutup();
              renderLive(container);
            });
          }
        });
      });
    });

    // Konfirmasi akhiri pertandingan (Layar 13 & Layar 14)
    document.getElementById('btn-akhiri-laga').addEventListener('click', function () {
      var catatanAktif = sesi.riwayat.filter(function (r) { return !r.dihapus; });

      // Kasus 1: Riwayat Catatan = 0 -> tidak bisa diakhiri, tawarkan kembali mencatat atau batalkan
      if (catatanAktif.length === 0) {
        ui.Modal.open({
          title: 'Belum ada kejadian yang dicatat',
          subtitle: 'Pertandingan tanpa catatan tidak bisa diakhiri. Kalau pertandingan batal, pilih Batalkan Pertandingan supaya tidak masuk ke statistik pemain.',
          actionsHtml:
            ui.Button({ label: 'Kembali Mencatat', variant: 'secondary', size: 'M', id: 'akhiri-kosong-kembali', testId: 'btn-kembali-mencatat' }) +
            ui.Button({ label: 'Batalkan Pertandingan', variant: 'danger', size: 'M', id: 'akhiri-kosong-batal', testId: 'btn-batalkan-pertandingan', track: 'ST01 Batalkan Pertandingan' }),
          onMount: function (modalBox, tutup) {
            modalBox.querySelector('#akhiri-kosong-kembali').addEventListener('click', tutup);
            modalBox.querySelector('#akhiri-kosong-batal').addEventListener('click', function () {
              var namaLawanBatal = sesi ? sesi.lawan : '';
              ui.Modal.open({
                title: 'Batalkan pertandingan melawan ' + namaLawanBatal + '?',
                subtitle: 'Pertandingan ini akan dihapus dan tidak dihitung di statistik pemain.',
                actionsHtml:
                  ui.Button({ label: 'Tidak', variant: 'secondary', size: 'M', id: 'batal-laga-tidak', testId: 'btn-batal-laga-tidak' }) +
                  ui.Button({ label: 'Ya, Batalkan', variant: 'danger', size: 'M', id: 'batal-laga-ya', testId: 'btn-batal-laga-ya', track: 'ST01 Ya Batalkan Pertandingan' }),
                onMount: function (box2, tutup2) {
                  box2.querySelector('#batal-laga-tidak').addEventListener('click', tutup2);
                  box2.querySelector('#batal-laga-ya').addEventListener('click', function () {
                    sesi = null;
                    window.Spiritz.data.st01Berlangsung = null;
                    if (window.Spiritz.storage) {
                      window.Spiritz.storage.save();
                    }
                    tutup2();
                    window.Spiritz.navigate('st01-daftar');
                    ui.Toast.show('Pertandingan melawan ' + namaLawanBatal + ' dibatalkan.', {
                      variant: 'neutral',
                      centered: true
                    });
                  });
                }
              });
            });
          }
        });
        return;
      }

      // Kasus 2: Riwayat Catatan >= 1 -> konfirmasi akhiri dengan ringkasan kejadian & skor
      var pendingList = catatanAktif.filter(function (r) { return !r.tersimpan; });
      var pending = pendingList.length;
      var boxRingkas = hitungBoxScoreDariRiwayat();
      var skorSpiritzNow = boxRingkas.sendiri.reduce(function (acc, p) {
        return acc + (p.turun ? utils.hitungPoin(p) : 0);
      }, 0);
      var skorLawanNow = boxRingkas.lawan.reduce(function (acc, p) {
        return acc + (p.turun ? utils.hitungPoin(p) : 0);
      }, 0);

      ui.Modal.open({
        title: 'Akhiri pertandingan?',
        subtitle: 'Pertandingan akan ditandai selesai dan statistik akhir kedua tim disimpan.' +
          (pending > 0 ? ' Ada ' + pending + ' catatan yang belum tersimpan; catatan itu disimpan dulu sebelum pertandingan selesai.' : ''),
        bodyHtml: '<div class="text-body-small-semibold tabular-nums">' + catatanAktif.length + ' kejadian tercatat · skor ' + skorSpiritzNow + '–' + skorLawanNow + '</div>',
        actionsHtml:
          ui.Button({ label: 'Batal', variant: 'secondary', size: 'M', id: 'akhiri-batal', testId: 'btn-akhiri-batal' }) +
          ui.Button({ label: 'Ya, Akhiri Pertandingan', variant: 'primary', size: 'M', id: 'akhiri-ya', testId: 'btn-akhiri-ya', track: 'ST01 Ya Akhiri Pertandingan' }),
        onMount: function (modalBox, tutup) {
          modalBox.querySelector('#akhiri-batal').addEventListener('click', tutup);
          modalBox.querySelector('#akhiri-ya').addEventListener('click', function () {
            if (!sesi.online || isBrowserOffline()) {
              sesi.online = false;
              bukaModalMenungguKoneksi(pendingList);
            } else if (window.Spiritz.net && window.Spiritz.net.cekKoneksi) {
              window.Spiritz.net.cekKoneksi(function () {
                selesaikanDanSimpanPertandingan();
              }, function () {
                sesi.online = false;
                bukaModalMenungguKoneksi(pendingList);
              });
            } else {
              selesaikanDanSimpanPertandingan();
            }
          });
        }
      });
    });
  }

  // Layar Pertandingan Selesai (Layar 15)
  function renderSelesai(container) {
    var utils = window.Spiritz.utils;
    var ui = window.Spiritz.ui;
    var match = window.Spiritz.data.pertandinganTim.find(function (m) { return m.id === matchSelesaiId; }) || window.Spiritz.data.pertandinganTim[0];

    container.innerHTML = ui.Card({
      className: 'empty-state success-card',
      content:
        '<div class="success-icon-light text-h4">✓</div>' +
        '<div class="flex-col-sm">' +
          '<h1 class="page-title text-h3">Pertandingan selesai</h1>' +
          '<p class="text-body text-muted">vs ' + match.lawan + ' · ' + utils.formatTanggal(match.tanggal, false) + '</p>' +
        '</div>' +
        '<p class="text-body-small text-muted">Statistik akhir kedua tim dan status turun bermain tiap pemain sudah tersimpan.</p>' +
        '<div class="flex-center">' +
          ui.Button({ label: 'Lihat Hasil Pertandingan', variant: 'secondary', size: 'M', id: 'st01-lihat-hasil', testId: 'btn-lihat-hasil' }) +
          ui.Button({ label: 'Catat Pertandingan Baru', variant: 'primary', size: 'M', id: 'st01-catat-baru', testId: 'btn-catat-baru' }) +
        '</div>' +
        '<div>' +
          ui.Button({ label: 'Kembali ke Daftar Pertandingan', variant: 'link', id: 'st01-ke-daftar', testId: 'btn-kembali-daftar' }) +
        '</div>'
    });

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
    ambilSesiAktif: ambilSesiAktif,
    resetSesi: resetSesi,
    render: function (container, route) {
      if (route === 'st01-selesai') renderSelesai(container);
      else renderLive(container);
    }
  };
})();
