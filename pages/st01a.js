/* =========================================================
   HALAMAN ST01-A — DAFTAR PERTANDINGAN, HASIL, & PERSIAPAN 4 LANGKAH
   Mengacu pada board Skeleton ST01-A (Daftar, Hasil 3 Tab,
   Wizard Langkah 1 Info, Langkah 2 Tim Sendiri, Langkah 3 Tim Lawan, Langkah 4 Mulai)
   ========================================================= */

window.Spiritz = window.Spiritz || {};
window.Spiritz.pages = window.Spiritz.pages || {};

(function () {
  var stateDaftar = { cari: '', jenis: 'Semua' };
  var stateHasil = { matchId: 'm1', tab: 'sendiri' };

  // State wizard persiapan pertandingan (tersimpan selama sesi berjalan)
  var wiz = {
    langkah: 1,
    tanggal: '2026-11-19',
    lawanId: 'opp1',
    lawanNama: 'Garuda Muda',
    tambahLawanMode: false,
    namaLawanBaru: '',
    tempat: 'GOR Utama',
    jenis: 'Liga',
    errorLangkah1: [],
    // Map playerId -> 'Starter' | 'Cadangan' | ''
    timSendiriPeran: {},
    // Roster tim lawan aktif di langkah 3
    timLawanRoster: [],
    editLawanId: null
  };

  function inisialisasiWizardBaru() {
    wiz.langkah = 1;
    wiz.tanggal = '2026-11-19';
    wiz.lawanId = 'opp1';
    wiz.lawanNama = 'Garuda Muda';
    wiz.tambahLawanMode = false;
    wiz.namaLawanBaru = '';
    wiz.tempat = 'GOR Utama';
    wiz.jenis = 'Liga';
    wiz.errorLangkah1 = [];
    wiz.timSendiriPeran = {};
    // Isi starter & cadangan awal sesuai Skeleton agar cepat diuji, tetap bisa diubah
    var starterDefault = ['p1', 'p3', 'p2', 'p4', 'p5'];
    var cadanganDefault = ['p12', 'p7', 'p6', 'p9', 'p10', 'p8', 'p11'];
    starterDefault.forEach(function (id) { wiz.timSendiriPeran[id] = 'Starter'; });
    cadanganDefault.forEach(function (id) { wiz.timSendiriPeran[id] = 'Cadangan'; });
    muatRosterLawan(wiz.lawanId);
  }

  function muatRosterLawan(oppId) {
    var opp = window.Spiritz.data.timLawan.find(function (t) { return t.id === oppId; });
    wiz.timLawanRoster = opp ? opp.pemain.map(function (p) {
      return { id: p.id, nomor: p.nomor, nama: p.nama, peran: p.defaultPeran || '' };
    }) : [];
    wiz.editLawanId = null;
  }

  // Hitung total poin dari daftar pemain box score
  function hitungTotalSkor(daftarPemain) {
    var utils = window.Spiritz.utils;
    return (daftarPemain || []).reduce(function (acc, p) {
      return acc + (p.turun ? utils.hitungPoin(p) : 0);
    }, 0);
  }

  // 1. ST01-A Daftar Pertandingan
  function renderDaftar(container) {
    var utils = window.Spiritz.utils;
    var daftar = window.Spiritz.data.pertandinganTim.slice();
    var kata = stateDaftar.cari.trim().toLowerCase();

    if (kata) {
      daftar = daftar.filter(function (m) {
        return m.lawan.toLowerCase().indexOf(kata) !== -1 || m.tempat.toLowerCase().indexOf(kata) !== -1;
      });
    }
    if (stateDaftar.jenis !== 'Semua') {
      daftar = daftar.filter(function (m) { return m.jenis === stateDaftar.jenis; });
    }

    var barisHtml = daftar.length === 0
      ? '<tr><td colspan="6" class="empty-cell">Tidak ada pertandingan yang cocok dengan filter.</td></tr>'
      : daftar.map(function (m) {
          var adaSkor = m.timSendiri && m.timSendiri.length > 0;
          var skorTeks = adaSkor
            ? '<span class="badge badge-primary" style="margin-left:8px">' + hitungTotalSkor(m.timSendiri) + ' – ' + hitungTotalSkor(m.timLawan) + '</span>'
            : '';
          return (
            '<tr>' +
              '<td><strong>' + utils.formatTanggal(m.tanggal, true) + '</strong></td>' +
              '<td><strong>' + m.lawan + '</strong>' + skorTeks + '</td>' +
              '<td>' + m.tempat + '</td>' +
              '<td>' + m.jenis + '</td>' +
              '<td><span class="badge badge-success">' + m.status + '</span></td>' +
              '<td class="num"><button type="button" class="btn btn-secondary btn-sm" data-lihat-hasil="' + m.id + '" data-track="ST01 Lihat Hasil ' + m.lawan + '">Lihat Hasil →</button></td>' +
            '</tr>'
          );
        }).join('');

    container.innerHTML =
      '<div class="page-header">' +
        '<div>' +
          '<h1 class="page-title">Pencatatan Pertandingan</h1>' +
          '<p class="page-subtitle">Kelola pencatatan baru atau tinjau hasil pertandingan yang telah selesai.</p>' +
        '</div>' +
        '<button type="button" class="btn btn-primary" id="st01-btn-baru" data-track="ST01 Catat Pertandingan Baru">+ Catat Pertandingan Baru</button>' +
      '</div>' +

      '<div class="filter-bar">' +
        '<div class="form-group grow">' +
          '<label class="form-label" for="st01-cari">Cari nama lawan atau tempat</label>' +
          '<input id="st01-cari" class="input" type="search" placeholder="Cari nama lawan atau tempat" value="' + stateDaftar.cari.replace(/"/g, '&quot;') + '" />' +
        '</div>' +
        '<div class="form-group" style="min-width:200px">' +
          '<label class="form-label" for="st01-jenis">Jenis</label>' +
          '<select id="st01-jenis" class="select">' +
            '<option value="Semua" ' + (stateDaftar.jenis === 'Semua' ? 'selected' : '') + '>Semua Jenis</option>' +
            '<option value="Liga" ' + (stateDaftar.jenis === 'Liga' ? 'selected' : '') + '>Liga</option>' +
            '<option value="Turnamen" ' + (stateDaftar.jenis === 'Turnamen' ? 'selected' : '') + '>Turnamen</option>' +
            '<option value="Friendly/Sparring" ' + (stateDaftar.jenis === 'Friendly/Sparring' ? 'selected' : '') + '>Friendly/Sparring</option>' +
          '</select>' +
        '</div>' +
      '</div>' +

      '<div class="table-wrap">' +
        '<table class="data-table">' +
          '<thead><tr><th>Tanggal</th><th>Lawan</th><th>Tempat</th><th>Jenis</th><th>Status</th><th class="num">Aksi</th></tr></thead>' +
          '<tbody>' + barisHtml + '</tbody>' +
        '</table>' +
      '</div>';

    document.getElementById('st01-btn-baru').addEventListener('click', function () {
      inisialisasiWizardBaru();
      window.Spiritz.navigate('st01-wizard');
    });

    document.getElementById('st01-cari').addEventListener('input', function (e) {
      stateDaftar.cari = e.target.value;
      renderDaftar(container);
      var f = document.getElementById('st01-cari');
      if (f) { f.focus(); f.setSelectionRange(f.value.length, f.value.length); }
    });

    document.getElementById('st01-jenis').addEventListener('change', function (e) {
      stateDaftar.jenis = e.target.value;
      renderDaftar(container);
    });

    container.querySelectorAll('[data-lihat-hasil]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        stateHasil.matchId = btn.getAttribute('data-lihat-hasil');
        stateHasil.tab = 'sendiri';
        window.Spiritz.navigate('st01-hasil', { matchId: stateHasil.matchId });
      });
    });
  }

  // 2. ST01-A Hasil Pertandingan (3 Tab: Tim Sendiri, Tim Lawan, Riwayat Catatan)
  function renderHasil(container, params) {
    var utils = window.Spiritz.utils;
    var mid = (params && params.matchId) || stateHasil.matchId;
    var match = window.Spiritz.data.pertandinganTim.find(function (m) { return m.id === mid; }) || window.Spiritz.data.pertandinganTim[0];

    var skorSendiri = hitungTotalSkor(match.timSendiri);
    var skorLawan = hitungTotalSkor(match.timLawan);

    function renderTabelBox(daftar) {
      if (!daftar || daftar.length === 0) {
        return '<div class="empty-state"><h3>Belum ada rincian statistik per pemain</h3><p>Pilih pertandingan melawan Garuda Muda atau catat pertandingan baru untuk melihat tabel lengkap.</p></div>';
      }
      var rows = daftar.map(function (p) {
        var identitas = '<td><div style="display:flex;align-items:center;gap:10px"><span class="jersey-num">' + p.nomor + '</span><strong>' + p.nama + '</strong></div></td>';
        if (!p.turun) {
          return '<tr>' + identitas + '<td><span class="badge badge-neutral">' + p.peran + ' · Tidak turun</span></td><td colspan="7" class="empty-cell">Tidak ada statistik</td></tr>';
        }
        return (
          '<tr>' +
            identitas +
            '<td><span class="badge ' + (p.peran === 'Starter' ? 'badge-primary' : 'badge-neutral') + '">' + p.peran + '</span> · <span class="badge badge-success">Turun</span></td>' +
            '<td class="num"><strong>' + utils.hitungPoin(p) + '</strong></td>' +
            '<td class="num">' + p.ast + '</td>' +
            '<td class="num">' + p.fg + '/' + p.fga + '</td>' +
            '<td class="num">' + p.p3 + '/' + p.p3a + '</td>' +
            '<td class="num">' + p.ft + '/' + p.fta + '</td>' +
            '<td class="num">' + p.reb + ' / ' + p.stl + ' / ' + p.blk + '</td>' +
            '<td class="num">' + p.to + '</td>' +
          '</tr>'
        );
      }).join('');

      return (
        '<div class="table-wrap">' +
          '<table class="data-table">' +
            '<thead><tr><th>Pemain</th><th>Peran &amp; Status</th><th class="num">PTS</th><th class="num">AST</th><th class="num">FG</th><th class="num">3P</th><th class="num">FT</th><th class="num">REB/STL/BLK</th><th class="num">TO</th></tr></thead>' +
            '<tbody>' + rows + '</tbody>' +
          '</table>' +
        '</div>'
      );
    }

    var kontenTab = '';
    if (stateHasil.tab === 'sendiri') {
      kontenTab = renderTabelBox(match.timSendiri);
    } else if (stateHasil.tab === 'lawan') {
      kontenTab = renderTabelBox(match.timLawan);
    } else {
      var log = match.riwayatCatatan || [];
      kontenTab = log.length === 0
        ? '<div class="empty-state"><h3>Belum ada riwayat catatan</h3></div>'
        : '<div class="table-wrap"><table class="data-table"><thead><tr><th>Waktu Dicatat</th><th>Pemain</th><th>Kejadian</th></tr></thead><tbody>' +
          log.map(function (c) {
            return '<tr><td><strong>' + c.waktu + '</strong></td><td>#' + c.nomor + ' ' + c.nama + ' (' + c.tim + ')</td><td><span class="badge badge-primary">' + c.kejadian + '</span></td></tr>';
          }).join('') +
          '</tbody></table></div>';
    }

    container.innerHTML =
      '<div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;margin-bottom:12px">' +
        '<button type="button" class="page-back" style="margin:0" id="st01-hasil-kembali">← Daftar Pertandingan</button>' +
        '<span class="badge badge-success">Status Pertandingan: ' + match.status + '</span>' +
      '</div>' +

      '<div class="page-header">' +
        '<div>' +
          '<h1 class="page-title">Hasil Pertandingan</h1>' +
          '<p class="page-subtitle">Ringkasan statistik akhir dan riwayat catatan pertandingan yang sudah tersimpan.</p>' +
        '</div>' +
        (match.timSendiri && match.timSendiri.length > 0
          ? '<div class="card" style="padding:12px 20px;background:var(--bg-sidebar);color:#fff;display:flex;align-items:center;gap:16px">' +
              '<div><div style="font-size:11px;color:#94A3B8">TIM BASKET SPIRITZ</div><div style="font-size:24px;font-weight:700;color:var(--primary)">' + skorSendiri + '</div></div>' +
              '<div style="font-size:18px;color:#64748B">—</div>' +
              '<div><div style="font-size:11px;color:#94A3B8">' + match.lawan.toUpperCase() + '</div><div style="font-size:24px;font-weight:700">' + skorLawan + '</div></div>' +
            '</div>'
          : '') +
      '</div>' +

      '<div class="card" style="margin-bottom:20px">' +
        '<div class="stat-grid-6" style="grid-template-columns:repeat(4,minmax(0,1fr))">' +
          '<div><div class="stat-label">Tanggal</div><div style="font-weight:700;margin-top:4px">' + utils.formatTanggal(match.tanggal, false) + '</div></div>' +
          '<div><div class="stat-label">Lawan</div><div style="font-weight:700;margin-top:4px">' + match.lawan + '</div></div>' +
          '<div><div class="stat-label">Tempat</div><div style="font-weight:700;margin-top:4px">' + match.tempat + '</div></div>' +
          '<div><div class="stat-label">Jenis Pertandingan</div><div style="font-weight:700;margin-top:4px">' + match.jenis + '</div></div>' +
        '</div>' +
      '</div>' +

      '<div class="tabs">' +
        '<button type="button" class="tab-btn ' + (stateHasil.tab === 'sendiri' ? 'active' : '') + '" data-hasil-tab="sendiri">Tim Sendiri (' + (match.timSendiri || []).length + ')</button>' +
        '<button type="button" class="tab-btn ' + (stateHasil.tab === 'lawan' ? 'active' : '') + '" data-hasil-tab="lawan">Tim Lawan · ' + match.lawan + ' (' + (match.timLawan || []).length + ')</button>' +
        '<button type="button" class="tab-btn ' + (stateHasil.tab === 'riwayat' ? 'active' : '') + '" data-hasil-tab="riwayat">Riwayat Catatan (' + (match.riwayatCatatan || []).length + ')</button>' +
      '</div>' +

      kontenTab;

    document.getElementById('st01-hasil-kembali').addEventListener('click', function () {
      window.Spiritz.navigate('st01-daftar');
    });

    container.querySelectorAll('[data-hasil-tab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        stateHasil.tab = btn.getAttribute('data-hasil-tab');
        renderHasil(container, params);
      });
    });
  }

  // Render stepper 4 langkah untuk wizard ST01-A
  function renderStepper(langkahAktif) {
    var daftar = ['Info Pertandingan', 'Tim Sendiri', 'Tim Lawan', 'Mulai'];
    return '<div class="stepper">' + daftar.map(function (label, idx) {
      var no = idx + 1;
      var cls = no < langkahAktif ? 'done' : (no === langkahAktif ? 'active' : '');
      var isiNum = no < langkahAktif ? '✓' : String(no);
      return (idx > 0 ? '<div class="step-divider"></div>' : '') +
        '<div class="step-item ' + cls + '"><span class="step-num">' + isiNum + '</span><span>' + label + '</span></div>';
    }).join('') + '</div>';
  }

  // 3. Wizard ST01-A (Langkah 1 s.d. Langkah 4)
  function renderWizard(container) {
    var utils = window.Spiritz.utils;

    // --- LANGKAH 1: INFO PERTANDINGAN ---
    if (wiz.langkah === 1) {
      var opsiLawan = window.Spiritz.data.timLawan.map(function (t) {
        return '<option value="' + t.id + '" ' + (wiz.lawanId === t.id && !wiz.tambahLawanMode ? 'selected' : '') + '>' + t.nama + '</option>';
      }).join('');

      var errTanggal = wiz.errorLangkah1.indexOf('tanggal') !== -1;
      var errLawan = wiz.errorLangkah1.indexOf('lawan') !== -1;
      var errTempat = wiz.errorLangkah1.indexOf('tempat') !== -1;
      var errJenis = wiz.errorLangkah1.indexOf('jenis') !== -1;

      container.innerHTML =
        '<div class="page-header"><div><h1 class="page-title">Pencatatan Pertandingan</h1><p class="page-subtitle">Langkah 1 - Informasi Pertandingan</p></div></div>' +
        renderStepper(1) +

        (wiz.errorLangkah1.length > 0
          ? '<div class="alert alert-error"><span>Ada ' + wiz.errorLangkah1.length + ' isian wajib yang belum lengkap. Lengkapi isian yang ditandai merah.</span></div>'
          : '') +

        '<div class="card" style="margin-bottom:20px">' +
          '<h2 class="card-title">Informasi Pertandingan</h2>' +
          '<p class="card-subtitle">Isian yang sudah diisi tetap tersimpan jika persiapan terputus.</p>' +

          '<div class="info-grid-2">' +
            '<div class="form-group">' +
              '<label class="form-label" for="w1-tgl">Tanggal <span class="req-star">*</span></label>' +
              '<input id="w1-tgl" type="date" class="input ' + (errTanggal ? 'is-error' : '') + '" value="' + wiz.tanggal + '" />' +
              (errTanggal ? '<span class="error-text">Tanggal pertandingan wajib diisi.</span>' : '') +
            '</div>' +

            '<div class="form-group">' +
              '<label class="form-label" for="w1-tempat">Tempat <span class="req-star">*</span></label>' +
              '<input id="w1-tempat" type="text" class="input ' + (errTempat ? 'is-error' : '') + '" placeholder="Contoh: GOR Utama" value="' + wiz.tempat.replace(/"/g, '&quot;') + '" />' +
              (errTempat ? '<span class="error-text">Tempat pertandingan wajib diisi.</span>' : '') +
            '</div>' +
          '</div>' +

          '<div class="form-group" style="margin-bottom:18px">' +
            '<label class="form-label" for="w1-lawan">Lawan <span class="req-star">*</span></label>' +
            (!wiz.tambahLawanMode
              ? '<div style="display:flex;gap:10px;flex-wrap:wrap">' +
                  '<select id="w1-lawan" class="select ' + (errLawan ? 'is-error' : '') + '" style="flex:1;min-width:220px">' +
                    '<option value="">-- Pilih tim lawan --</option>' + opsiLawan +
                  '</select>' +
                  '<button type="button" class="btn btn-soft" id="w1-mode-baru">+ Tambah tim lawan baru</button>' +
                '</div>'
              : '<div style="display:flex;gap:10px;flex-wrap:wrap">' +
                  '<input id="w1-lawan-baru" class="input ' + (errLawan ? 'is-error' : '') + '" style="flex:1;min-width:220px" placeholder="Nama tim lawan baru" value="' + wiz.namaLawanBaru.replace(/"/g, '&quot;') + '" />' +
                  '<button type="button" class="btn btn-secondary" id="w1-batal-baru">Pilih dari daftar</button>' +
                '</div>') +
            (errLawan ? '<span class="error-text">Tim lawan wajib dipilih atau diisi.</span>' : '') +
          '</div>' +

          '<div class="form-group">' +
            '<label class="form-label">Jenis Pertandingan <span class="req-star">*</span></label>' +
            '<div style="display:flex;gap:10px;flex-wrap:wrap">' +
              ['Liga', 'Turnamen', 'Friendly/Sparring'].map(function (j) {
                return '<button type="button" class="btn ' + (wiz.jenis === j ? 'btn-primary' : 'btn-secondary') + '" data-w1-jenis="' + j + '">' + j + '</button>';
              }).join('') +
            '</div>' +
            (errJenis ? '<span class="error-text">Pilih jenis pertandingan.</span>' : '') +
          '</div>' +
        '</div>' +

        '<div style="display:flex;justify-content:flex-end;gap:12px">' +
          '<button type="button" class="btn btn-secondary" id="w1-batal">Batal</button>' +
          '<button type="button" class="btn btn-primary" id="w1-lanjut" data-track="ST01 Langkah 1 Lanjutkan">Lanjutkan</button>' +
        '</div>';

      document.getElementById('w1-tgl').addEventListener('input', function (e) { wiz.tanggal = e.target.value; });
      document.getElementById('w1-tempat').addEventListener('input', function (e) { wiz.tempat = e.target.value; });

      var selLawan = document.getElementById('w1-lawan');
      if (selLawan) {
        selLawan.addEventListener('change', function (e) {
          wiz.lawanId = e.target.value;
          var obj = window.Spiritz.data.timLawan.find(function (t) { return t.id === wiz.lawanId; });
          wiz.lawanNama = obj ? obj.nama : '';
          muatRosterLawan(wiz.lawanId);
        });
      }
      var btnBaru = document.getElementById('w1-mode-baru');
      if (btnBaru) btnBaru.addEventListener('click', function () {
        wiz.tambahLawanMode = true;
        renderWizard(container);
      });

      var inpBaru = document.getElementById('w1-lawan-baru');
      if (inpBaru) inpBaru.addEventListener('input', function (e) { wiz.namaLawanBaru = e.target.value; });
      var btnBatalBaru = document.getElementById('w1-batal-baru');
      if (btnBatalBaru) btnBatalBaru.addEventListener('click', function () {
        wiz.tambahLawanMode = false;
        renderWizard(container);
      });

      container.querySelectorAll('[data-w1-jenis]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          wiz.jenis = btn.getAttribute('data-w1-jenis');
          renderWizard(container);
        });
      });

      document.getElementById('w1-batal').addEventListener('click', function () {
        window.Spiritz.navigate('st01-daftar');
      });

      document.getElementById('w1-lanjut').addEventListener('click', function () {
        var errs = [];
        if (!wiz.tanggal) errs.push('tanggal');
        if (!wiz.tempat.trim()) errs.push('tempat');
        if (!wiz.jenis) errs.push('jenis');

        if (wiz.tambahLawanMode) {
          if (!wiz.namaLawanBaru.trim()) {
            errs.push('lawan');
          } else {
            // Tambah tim lawan baru ke daftar jika belum ada
            var idBaru = 'opp_' + Date.now();
            var timBaru = { id: idBaru, nama: wiz.namaLawanBaru.trim(), pemain: [] };
            window.Spiritz.data.timLawan.push(timBaru);
            wiz.lawanId = idBaru;
            wiz.lawanNama = timBaru.nama;
            wiz.tambahLawanMode = false;
            muatRosterLawan(idBaru);
          }
        } else if (!wiz.lawanId) {
          errs.push('lawan');
        }

        wiz.errorLangkah1 = errs;
        if (errs.length > 0) {
          renderWizard(container);
          return;
        }
        wiz.langkah = 2;
        renderWizard(container);
      });
      return;
    }

    // --- LANGKAH 2: TIM SENDIRI (5 Starter + maks 7 Cadangan = maks 12) ---
    if (wiz.langkah === 2) {
      var semua = window.Spiritz.data.pemainTim;
      var starterList = semua.filter(function (p) { return wiz.timSendiriPeran[p.id] === 'Starter'; });
      var cadanganList = semua.filter(function (p) { return wiz.timSendiriPeran[p.id] === 'Cadangan'; });
      var totalDipilih = starterList.length + cadanganList.length;
      var validL2 = starterList.length === 5 && totalDipilih <= 12;

      var daftarHtml = semua.map(function (p) {
        var peran = wiz.timSendiriPeran[p.id] || '';
        return (
          '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 12px;border-bottom:1px solid var(--border-subtle)">' +
            '<div style="display:flex;align-items:center;gap:10px">' +
              '<span class="jersey-num">' + p.nomor + '</span>' +
              '<div><div style="font-weight:600">' + p.nama + '</div><div style="font-size:12px;color:var(--text-secondary)">' + p.posisi + '</div></div>' +
            '</div>' +
            '<div style="display:flex;gap:6px">' +
              '<button type="button" class="btn btn-sm ' + (peran === 'Starter' ? 'btn-primary' : 'btn-secondary') + '" data-set-sendiri="' + p.id + '" data-peran="Starter" ' + (peran !== 'Starter' && (starterList.length >= 5 || (peran === '' && totalDipilih >= 12)) ? 'disabled' : '') + '>Starter</button>' +
              '<button type="button" class="btn btn-sm ' + (peran === 'Cadangan' ? 'btn-soft' : 'btn-secondary') + '" data-set-sendiri="' + p.id + '" data-peran="Cadangan" ' + (peran !== 'Cadangan' && (cadanganList.length >= 7 || (peran === '' && totalDipilih >= 12)) ? 'disabled' : '') + '>Cadangan</button>' +
            '</div>' +
          '</div>'
        );
      }).join('');

      container.innerHTML =
        '<div class="page-header"><div><h1 class="page-title">Pencatatan Pertandingan</h1><p class="page-subtitle">Langkah 2 - Pilih Susunan Tim Sendiri (5 Starter, maks. 7 Cadangan)</p></div></div>' +
        renderStepper(2) +

        '<div class="info-grid-2" style="grid-template-columns:1.4fr 1fr;align-items:start">' +
          '<div class="card" style="padding:12px 16px">' +
            '<h2 class="card-title" style="padding:4px 0 10px">Tim Sendiri</h2>' +
            daftarHtml +
          '</div>' +
          '<div class="card" style="position:sticky;top:20px">' +
            '<h2 class="card-title">Susunan Awal</h2>' +
            '<div class="kv-row"><span class="kv-key">Starter</span><span class="badge ' + (starterList.length === 5 ? 'badge-success' : 'badge-warning') + '">' + (starterList.length === 5 ? '✓ ' : '') + starterList.length + ' / 5</span></div>' +
            '<div style="margin:8px 0 14px;display:flex;flex-direction:column;gap:6px">' +
              (starterList.length === 0 ? '<span class="helper-text">Belum ada starter dipilih.</span>' : starterList.map(function (p) {
                return '<div style="display:flex;align-items:center;gap:8px"><span class="jersey-num">' + p.nomor + '</span><span>' + p.nama + '</span></div>';
              }).join('')) +
            '</div>' +
            '<div class="kv-row"><span class="kv-key">Cadangan</span><span class="badge badge-neutral">' + cadanganList.length + ' (maks. 7)</span></div>' +
            '<div style="margin:8px 0 14px;display:flex;flex-direction:column;gap:6px">' +
              (cadanganList.length === 0 ? '<span class="helper-text">Belum ada cadangan dipilih.</span>' : cadanganList.map(function (p) {
                return '<div style="display:flex;align-items:center;gap:8px"><span class="jersey-num">' + p.nomor + '</span><span>' + p.nama + '</span></div>';
              }).join('')) +
            '</div>' +
            '<div class="kv-row"><span class="kv-key"><strong>Total pemain</strong></span><span class="kv-val">' + totalDipilih + ' (maks. 12)</span></div>' +
          '</div>' +
        '</div>' +

        '<div style="display:flex;justify-content:flex-end;gap:12px">' +
          '<button type="button" class="btn btn-secondary" id="w2-kembali">Kembali</button>' +
          '<button type="button" class="btn btn-primary" id="w2-lanjut" ' + (validL2 ? '' : 'disabled') + ' data-track="ST01 Langkah 2 Lanjutkan">Lanjutkan</button>' +
        '</div>';

      container.querySelectorAll('[data-set-sendiri]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var pid = btn.getAttribute('data-set-sendiri');
          var peran = btn.getAttribute('data-peran');
          wiz.timSendiriPeran[pid] = wiz.timSendiriPeran[pid] === peran ? '' : peran;
          renderWizard(container);
        });
      });

      document.getElementById('w2-kembali').addEventListener('click', function () { wiz.langkah = 1; renderWizard(container); });
      document.getElementById('w2-lanjut').addEventListener('click', function () { wiz.langkah = 3; renderWizard(container); });
      return;
    }

    // --- LANGKAH 3: TIM LAWAN (Tambah/Ubah/Keluar pemain, 5 Starter + maks 7 Cadangan) ---
    if (wiz.langkah === 3) {
      var stLawan = wiz.timLawanRoster.filter(function (p) { return p.peran === 'Starter'; });
      var cdLawan = wiz.timLawanRoster.filter(function (p) { return p.peran === 'Cadangan'; });
      var totLawan = stLawan.length + cdLawan.length;
      var validL3 = stLawan.length === 5 && totLawan <= 12;

      var daftarLawanHtml = wiz.timLawanRoster.length === 0
        ? '<div class="empty-state" style="padding:24px"><h3>Lawan belum pernah dihadapi</h3><p>Tambahkan minimal 5 pemain tim lawan menggunakan form di atas untuk memulai pertandingan.</p></div>'
        : wiz.timLawanRoster.map(function (p) {
            if (wiz.editLawanId === p.id) {
              return (
                '<div style="display:flex;align-items:center;gap:8px;padding:10px 12px;border-bottom:1px solid var(--border-subtle);background:var(--primary-soft);flex-wrap:wrap">' +
                  '<input id="edit-no" class="input" style="width:70px;min-height:36px" type="number" value="' + p.nomor + '" />' +
                  '<input id="edit-nama" class="input" style="flex:1;min-width:150px;min-height:36px" value="' + p.nama.replace(/"/g, '&quot;') + '" />' +
                  '<button type="button" class="btn btn-danger-soft btn-sm" data-hapus-lawan="' + p.id + '">Keluar tim</button>' +
                  '<button type="button" class="btn btn-secondary btn-sm" id="batal-edit-lawan">Batal</button>' +
                  '<button type="button" class="btn btn-primary btn-sm" data-simpan-lawan="' + p.id + '">Simpan</button>' +
                '</div>'
              );
            }
            return (
              '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 12px;border-bottom:1px solid var(--border-subtle);flex-wrap:wrap">' +
                '<div style="display:flex;align-items:center;gap:10px">' +
                  '<span class="jersey-num">' + p.nomor + '</span>' +
                  '<strong>' + p.nama + '</strong>' +
                  '<button type="button" class="btn btn-ghost btn-sm" data-ubah-lawan="' + p.id + '">Ubah</button>' +
                '</div>' +
                '<div style="display:flex;gap:6px">' +
                  '<button type="button" class="btn btn-sm ' + (p.peran === 'Starter' ? 'btn-primary' : 'btn-secondary') + '" data-set-lawan="' + p.id + '" data-peran="Starter" ' + (p.peran !== 'Starter' && (stLawan.length >= 5 || (p.peran === '' && totLawan >= 12)) ? 'disabled' : '') + '>Starter</button>' +
                  '<button type="button" class="btn btn-sm ' + (p.peran === 'Cadangan' ? 'btn-soft' : 'btn-secondary') + '" data-set-lawan="' + p.id + '" data-peran="Cadangan" ' + (p.peran !== 'Cadangan' && (cdLawan.length >= 7 || (p.peran === '' && totLawan >= 12)) ? 'disabled' : '') + '>Cadangan</button>' +
                '</div>' +
              '</div>'
            );
          }).join('');

      container.innerHTML =
        '<div class="page-header"><div><h1 class="page-title">Pencatatan Pertandingan</h1><p class="page-subtitle">Langkah 3 - Tim Lawan · <strong>' + wiz.lawanNama + '</strong></p></div></div>' +
        renderStepper(3) +

        '<div class="info-grid-2" style="grid-template-columns:1.4fr 1fr;align-items:start">' +
          '<div style="display:flex;flex-direction:column;gap:16px">' +
            '<div class="card">' +
              '<h2 class="card-title">Pemain Lawan Belum Terdaftar</h2>' +
              '<p class="card-subtitle">Nomor punggung hanya berlaku di tim ' + wiz.lawanNama + '.</p>' +
              '<div class="filter-bar" style="margin-bottom:0">' +
                '<div class="form-group" style="width:110px"><label class="form-label" for="l3-no">No. Punggung</label><input id="l3-no" class="input" type="number" placeholder="Nomor" /></div>' +
                '<div class="form-group grow"><label class="form-label" for="l3-nama">Nama</label><input id="l3-nama" class="input" type="text" placeholder="Nama pemain lawan" /></div>' +
                '<button type="button" class="btn btn-primary" id="l3-tambah">Tambah</button>' +
              '</div>' +
            '</div>' +

            '<div class="card" style="padding:12px 16px">' +
              '<div class="section-heading" style="margin-top:4px">Pemain ' + wiz.lawanNama + '</div>' +
              daftarLawanHtml +
            '</div>' +
          '</div>' +

          '<div class="card" style="position:sticky;top:20px">' +
            '<h2 class="card-title">Susunan Awal Lawan</h2>' +
            '<p class="card-subtitle">' + wiz.lawanNama + '</p>' +
            '<div class="kv-row"><span class="kv-key">Starter</span><span class="badge ' + (stLawan.length === 5 ? 'badge-success' : 'badge-warning') + '">' + (stLawan.length === 5 ? '✓ ' : '') + stLawan.length + ' / 5</span></div>' +
            '<div style="margin:8px 0 14px;display:flex;flex-direction:column;gap:6px">' +
              (stLawan.length === 0 ? '<span class="helper-text">Belum ada starter dipilih.</span>' : stLawan.map(function (p) {
                return '<div style="display:flex;align-items:center;gap:8px"><span class="jersey-num">' + p.nomor + '</span><span>' + p.nama + '</span></div>';
              }).join('')) +
            '</div>' +
            '<div class="kv-row"><span class="kv-key">Cadangan</span><span class="badge badge-neutral">' + cdLawan.length + ' (maks. 7)</span></div>' +
            '<div style="margin:8px 0 14px;display:flex;flex-direction:column;gap:6px">' +
              (cdLawan.length === 0 ? '<span class="helper-text">Belum ada cadangan dipilih.</span>' : cdLawan.map(function (p) {
                return '<div style="display:flex;align-items:center;gap:8px"><span class="jersey-num">' + p.nomor + '</span><span>' + p.nama + '</span></div>';
              }).join('')) +
            '</div>' +
            '<div class="kv-row"><span class="kv-key"><strong>Total pemain</strong></span><span class="kv-val">' + totLawan + ' (maks. 12)</span></div>' +
          '</div>' +
        '</div>' +

        '<div style="display:flex;justify-content:flex-end;gap:12px">' +
          '<button type="button" class="btn btn-secondary" id="w3-kembali">Kembali</button>' +
          '<button type="button" class="btn btn-primary" id="w3-lanjut" ' + (validL3 ? '' : 'disabled') + ' data-track="ST01 Langkah 3 Lanjutkan">Lanjutkan</button>' +
        '</div>';

      document.getElementById('l3-tambah').addEventListener('click', function () {
        var no = parseInt(document.getElementById('l3-no').value, 10);
        var nm = document.getElementById('l3-nama').value.trim();
        if (!nm || isNaN(no)) return;
        var peranOtomatis = stLawan.length < 5 ? 'Starter' : (totLawan < 12 ? 'Cadangan' : '');
        wiz.timLawanRoster.push({ id: 'op_baru_' + Date.now(), nomor: no, nama: nm, peran: peranOtomatis });
        renderWizard(container);
      });

      container.querySelectorAll('[data-set-lawan]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var pid = btn.getAttribute('data-set-lawan');
          var peran = btn.getAttribute('data-peran');
          var target = wiz.timLawanRoster.find(function (x) { return x.id === pid; });
          if (target) target.peran = target.peran === peran ? '' : peran;
          renderWizard(container);
        });
      });

      container.querySelectorAll('[data-ubah-lawan]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          wiz.editLawanId = btn.getAttribute('data-ubah-lawan');
          renderWizard(container);
        });
      });

      var btnBatalEdit = document.getElementById('batal-edit-lawan');
      if (btnBatalEdit) btnBatalEdit.addEventListener('click', function () { wiz.editLawanId = null; renderWizard(container); });

      container.querySelectorAll('[data-simpan-lawan]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var pid = btn.getAttribute('data-simpan-lawan');
          var target = wiz.timLawanRoster.find(function (x) { return x.id === pid; });
          if (target) {
            target.nomor = parseInt(document.getElementById('edit-no').value, 10) || target.nomor;
            target.nama = document.getElementById('edit-nama').value.trim() || target.nama;
          }
          wiz.editLawanId = null;
          renderWizard(container);
        });
      });

      container.querySelectorAll('[data-hapus-lawan]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var pid = btn.getAttribute('data-hapus-lawan');
          wiz.timLawanRoster = wiz.timLawanRoster.filter(function (x) { return x.id !== pid; });
          wiz.editLawanId = null;
          renderWizard(container);
        });
      });

      document.getElementById('w3-kembali').addEventListener('click', function () { wiz.langkah = 2; renderWizard(container); });
      document.getElementById('w3-lanjut').addEventListener('click', function () { wiz.langkah = 4; renderWizard(container); });
      return;
    }

    // --- LANGKAH 4: KONFIRMASI & MULAI PERTANDINGAN ---
    var stSendiri = window.Spiritz.data.pemainTim.filter(function (p) { return wiz.timSendiriPeran[p.id] === 'Starter'; });
    var cdSendiri = window.Spiritz.data.pemainTim.filter(function (p) { return wiz.timSendiriPeran[p.id] === 'Cadangan'; });
    var stLawan4 = wiz.timLawanRoster.filter(function (p) { return p.peran === 'Starter'; });
    var cdLawan4 = wiz.timLawanRoster.filter(function (p) { return p.peran === 'Cadangan'; });

    function renderDaftarRingkas(arr) {
      return arr.map(function (p) {
        return '<div style="display:flex;align-items:center;gap:8px;padding:4px 0"><span class="jersey-num">' + p.nomor + '</span><span>' + p.nama + '</span></div>';
      }).join('') || '<span class="helper-text">Tidak ada</span>';
    }

    container.innerHTML =
      '<div class="page-header"><div><h1 class="page-title">Pencatatan Pertandingan</h1><p class="page-subtitle">Langkah 4 - Periksa Ringkasan &amp; Mulai Pertandingan</p></div></div>' +
      renderStepper(4) +

      '<div class="card" style="margin-bottom:20px">' +
        '<div class="stat-grid-6" style="grid-template-columns:repeat(4,minmax(0,1fr))">' +
          '<div><div class="stat-label">Tanggal</div><div style="font-weight:700;margin-top:4px">' + utils.formatTanggal(wiz.tanggal, false) + '</div></div>' +
          '<div><div class="stat-label">Lawan</div><div style="font-weight:700;margin-top:4px">' + wiz.lawanNama + '</div></div>' +
          '<div><div class="stat-label">Tempat</div><div style="font-weight:700;margin-top:4px">' + wiz.tempat + '</div></div>' +
          '<div><div class="stat-label">Jenis Pertandingan</div><div style="font-weight:700;margin-top:4px">' + wiz.jenis + '</div></div>' +
        '</div>' +
      '</div>' +

      '<div class="info-grid-2">' +
        '<div class="card">' +
          '<h2 class="card-title">Tim Sendiri</h2>' +
          '<div class="section-heading" style="margin-top:12px">Starter (' + stSendiri.length + ')</div>' + renderDaftarRingkas(stSendiri) +
          '<div class="section-heading" style="margin-top:16px">Cadangan (' + cdSendiri.length + ')</div>' + renderDaftarRingkas(cdSendiri) +
        '</div>' +
        '<div class="card">' +
          '<h2 class="card-title">Tim Lawan · ' + wiz.lawanNama + '</h2>' +
          '<div class="section-heading" style="margin-top:12px">Starter (' + stLawan4.length + ')</div>' + renderDaftarRingkas(stLawan4) +
          '<div class="section-heading" style="margin-top:16px">Cadangan (' + cdLawan4.length + ')</div>' + renderDaftarRingkas(cdLawan4) +
        '</div>' +
      '</div>' +

      '<div style="display:flex;justify-content:flex-end;gap:12px">' +
        '<button type="button" class="btn btn-secondary" id="w4-kembali">Kembali</button>' +
        '<button type="button" class="btn btn-primary btn-lg" id="w4-mulai" data-track="ST01 Mulai Pertandingan">Mulai Pertandingan</button>' +
      '</div>';

    document.getElementById('w4-kembali').addEventListener('click', function () { wiz.langkah = 3; renderWizard(container); });
    document.getElementById('w4-mulai').addEventListener('click', function () {
      if (window.Spiritz.pages.st01b) {
        window.Spiritz.pages.st01b.mulaiSesi({
          tanggal: wiz.tanggal,
          lawan: wiz.lawanNama,
          tempat: wiz.tempat,
          jenis: wiz.jenis,
          starterSendiri: stSendiri,
          cadanganSendiri: cdSendiri,
          starterLawan: stLawan4,
          cadanganLawan: cdLawan4
        });
      }
      window.Spiritz.navigate('st01-live');
    });
  }

  window.Spiritz.pages.st01a = {
    render: function (container, route, params) {
      if (route === 'st01-hasil') renderHasil(container, params);
      else if (route === 'st01-wizard') renderWizard(container);
      else renderDaftar(container);
    },
    inisialisasiWizardBaru: inisialisasiWizardBaru
  };
})();
