/* =========================================================
   HALAMAN ST01-A — DAFTAR PERTANDINGAN, HASIL, & PERSIAPAN 4 LANGKAH
   Mengacu pada board Skeleton & Hi-Fi ST01-A:
   Daftar Pertandingan, Hasil (3 Tab), Wizard Langkah 1 (Info Pertandingan),
   Langkah 2 (Tim Sendiri), Langkah 3 (Tim Lawan + Tambah/Ubah/Kosong), Langkah 4 (Mulai).
   ========================================================= */

window.Spiritz = window.Spiritz || {};
window.Spiritz.pages = window.Spiritz.pages || {};

(function () {
  var stateDaftar = { cari: '', jenis: 'Semua', halaman: 1, perHalaman: 7 };
  var stateHasil = { matchId: 'm1', tab: 'sendiri' };

  var wiz = {
    id: '',
    langkah: 1,
    tanggal: '',
    lawanId: '',
    lawanNama: '',
    lawanInput: '',
    lawanDropdownBuka: false,
    tempat: '',
    jenis: '',
    errorLangkah1: [],
    timSendiriPeran: {},
    timLawanRoster: [],
    editLawanId: null,
    tambahLawanError: ''
  };

  var wizBaruDiminta = false;

  function inisialisasiWizardBaru() {
    wizBaruDiminta = true;
    wiz.id = '';
    wiz.langkah = 1;
    wiz.tanggal = '';
    wiz.lawanId = '';
    wiz.lawanNama = '';
    wiz.lawanInput = '';
    wiz.lawanDropdownBuka = false;
    wiz.tempat = '';
    wiz.jenis = '';
    wiz.errorLangkah1 = [];
    wiz.timSendiriPeran = {};
    wiz.timLawanRoster = [];
    wiz.editLawanId = null;
    wiz.tambahLawanError = '';
  }

  function adaIsianWiz() {
    var adaSendiri = Object.keys(wiz.timSendiriPeran || {}).some(function (k) { return Boolean(wiz.timSendiriPeran[k]); });
    var adaLawanPeran = (wiz.timLawanRoster || []).some(function (p) { return Boolean(p.peran); });
    return Boolean(
      wiz.tanggal ||
      (wiz.lawanInput && wiz.lawanInput.trim()) ||
      (wiz.lawanNama && wiz.lawanNama.trim()) ||
      (wiz.tempat && wiz.tempat.trim()) ||
      wiz.jenis ||
      wiz.langkah > 1 ||
      adaSendiri ||
      adaLawanPeran
    );
  }

  function simpanPersiapanOtomatis() {
    if (!window.Spiritz.data) return;
    if (!Array.isArray(window.Spiritz.data.st01Persiapan)) {
      window.Spiritz.data.st01Persiapan = [];
    }
    if (!adaIsianWiz()) return;
    if (!wiz.id) {
      wiz.id = 'prep_' + Date.now();
    }
    var salinan = {
      id: wiz.id,
      langkah: wiz.langkah,
      tanggal: wiz.tanggal,
      lawanId: wiz.lawanId,
      lawanNama: wiz.lawanNama || (wiz.lawanInput ? wiz.lawanInput.trim() : ''),
      lawanInput: wiz.lawanInput,
      tempat: wiz.tempat,
      jenis: wiz.jenis,
      timSendiriPeran: JSON.parse(JSON.stringify(wiz.timSendiriPeran || {})),
      timLawanRoster: JSON.parse(JSON.stringify(wiz.timLawanRoster || [])),
      updatedAt: Date.now()
    };
    window.Spiritz.data.st01Persiapan = [salinan].concat(
      window.Spiritz.data.st01Persiapan.filter(function (p) { return p.id !== wiz.id; })
    );
    if (window.Spiritz.storage) {
      window.Spiritz.storage.save();
    }
  }

  function muatPersiapanKeWiz(prep) {
    if (!prep) return false;
    wizBaruDiminta = false;
    wiz.id = prep.id || '';
    wiz.langkah = prep.langkah || 1;
    wiz.tanggal = prep.tanggal || '';
    wiz.lawanId = prep.lawanId || '';
    wiz.lawanNama = prep.lawanNama || '';
    wiz.lawanInput = prep.lawanInput !== undefined ? prep.lawanInput : (prep.lawanNama || '');
    wiz.lawanDropdownBuka = false;
    wiz.tempat = prep.tempat || '';
    wiz.jenis = prep.jenis || '';
    wiz.errorLangkah1 = [];
    wiz.timSendiriPeran = JSON.parse(JSON.stringify(prep.timSendiriPeran || {}));
    wiz.timLawanRoster = JSON.parse(JSON.stringify(prep.timLawanRoster || []));
    wiz.editLawanId = null;
    wiz.tambahLawanError = '';
    return true;
  }

  function hapusPersiapanDariStorage(prepId) {
    if (!window.Spiritz.data || !Array.isArray(window.Spiritz.data.st01Persiapan)) return;
    if (prepId) {
      window.Spiritz.data.st01Persiapan = window.Spiritz.data.st01Persiapan.filter(function (p) { return p.id !== prepId; });
    }
    if (window.Spiritz.storage) {
      window.Spiritz.storage.save();
    }
  }

  function ambilSesiBerlangsung() {
    if (window.Spiritz.pages.st01b && typeof window.Spiritz.pages.st01b.ambilSesiAktif === 'function') {
      return window.Spiritz.pages.st01b.ambilSesiAktif();
    }
    return (window.Spiritz.data && window.Spiritz.data.st01Berlangsung) || null;
  }

  function muatRosterLawan(oppId) {
    var opp = window.Spiritz.data.timLawan.find(function (t) { return t.id === oppId; });
    wiz.timLawanRoster = opp ? opp.pemain.map(function (p) {
      return { id: p.id, nomor: p.nomor, nama: p.nama, peran: '' };
    }) : [];
    wiz.editLawanId = null;
    wiz.tambahLawanError = '';
  }

  function sinkronRosterKeDataLawan() {
    if (!wiz.lawanId) return;
    var opp = window.Spiritz.data.timLawan.find(function (t) { return t.id === wiz.lawanId; });
    if (!opp) return;
    opp.pemain = wiz.timLawanRoster.map(function (p) {
      return { id: p.id, nomor: p.nomor, nama: p.nama, defaultPeran: p.peran || '' };
    });
  }

  function urutNomor(arr) {
    return (arr || []).slice().sort(function (a, b) {
      return Number(a.nomor) - Number(b.nomor);
    });
  }

  function hitungTotalSkor(daftarPemain) {
    var utils = window.Spiritz.utils;
    return (daftarPemain || []).reduce(function (acc, p) {
      return acc + (p.turun ? utils.hitungPoin(p) : 0);
    }, 0);
  }

  // 1. ST01-A Daftar Pertandingan
  function renderDaftar(container) {
    var utils = window.Spiritz.utils;
    var ui = window.Spiritz.ui;
    var sesiAktif = ambilSesiBerlangsung();
    var daftarPersiapan = Array.isArray(window.Spiritz.data.st01Persiapan) ? window.Spiritz.data.st01Persiapan : [];

    // Susun urutan prioritas: Sedang berlangsung -> Persiapan -> Selesai
    var gabungan = [];
    if (sesiAktif) {
      gabungan.push({
        id: sesiAktif.id || 'live_aktif',
        tanggal: sesiAktif.tanggal || '',
        lawan: sesiAktif.lawan || '',
        tempat: sesiAktif.tempat || '',
        jenis: sesiAktif.jenis || '',
        status: 'Sedang berlangsung',
        _tipe: 'live'
      });
    }
    daftarPersiapan.forEach(function (p) {
      gabungan.push({
        id: p.id,
        tanggal: p.tanggal || '',
        lawan: p.lawanNama || (p.lawanInput ? p.lawanInput.trim() : ''),
        tempat: p.tempat || '',
        jenis: p.jenis || '',
        status: 'Persiapan',
        _tipe: 'persiapan'
      });
    });
    window.Spiritz.data.pertandinganTim.forEach(function (m) {
      gabungan.push(Object.assign({}, m, { status: m.status || 'Selesai', _tipe: 'selesai' }));
    });

    var daftar = gabungan;
    var kata = stateDaftar.cari.trim().toLowerCase();

    if (kata) {
      daftar = daftar.filter(function (m) {
        return (m.lawan || '').toLowerCase().indexOf(kata) !== -1 ||
          (m.tempat || '').toLowerCase().indexOf(kata) !== -1;
      });
    }
    if (stateDaftar.jenis !== 'Semua') {
      daftar = daftar.filter(function (m) { return m.jenis === stateDaftar.jenis; });
    }

    var total = daftar.length;
    var totalHal = Math.max(1, Math.ceil(total / stateDaftar.perHalaman));
    if (stateDaftar.halaman > totalHal) stateDaftar.halaman = totalHal;
    var mulai = (stateDaftar.halaman - 1) * stateDaftar.perHalaman;
    var potong = daftar.slice(mulai, mulai + stateDaftar.perHalaman);

    var barisHtml = potong.length === 0
      ? '<tr><td colspan="6" class="empty-cell">Tidak ada pertandingan yang cocok dengan filter.</td></tr>'
      : potong.map(function (m) {
          var chipVariant = m._tipe === 'live' ? 'accent' : (m._tipe === 'persiapan' ? 'default' : 'success');
          var aksiHtml = '';
          if (m._tipe === 'live') {
            aksiHtml = ui.Button({
              label: 'Lanjutkan Pencatatan',
              variant: 'secondary',
              size: 'S',
              attrs: { 'data-lanjut-live': '1' },
              testId: 'btn-lanjutkan-pencatatan-row',
              track: 'ST01 Lanjutkan Pencatatan'
            });
          } else if (m._tipe === 'persiapan') {
            aksiHtml =
              '<div class="action-btn-group">' +
                ui.Button({
                  label: 'Lanjutkan Persiapan',
                  variant: 'secondary',
                  size: 'S',
                  attrs: { 'data-lanjut-prep': m.id },
                  testId: 'btn-lanjutkan-persiapan-' + m.id,
                  track: 'ST01 Lanjutkan Persiapan'
                }) +
                ui.Button({
                  label: 'Hapus',
                  variant: 'danger-outline',
                  size: 'S',
                  attrs: { 'data-hapus-prep': m.id },
                  testId: 'btn-hapus-persiapan-' + m.id,
                  track: 'ST01 Hapus Persiapan Daftar'
                }) +
              '</div>';
          } else {
            aksiHtml = ui.Button({
              label: 'Lihat Hasil →',
              variant: 'secondary',
              size: 'S',
              attrs: { 'data-lihat-hasil': m.id },
              testId: 'btn-lihat-hasil-' + m.id,
              track: 'ST01 Lihat Hasil ' + m.lawan
            });
          }

          var tglTeks = m.tanggal ? utils.formatTanggal(m.tanggal, true) : '–';
          var lawanTeks = m.lawan || 'Belum diisi';
          var tempatTeks = m.tempat || '–';
          var jenisTeks = m.jenis || '–';

          return (
            '<tr>' +
              '<td>' + tglTeks + '</td>' +
              '<td><strong>' + lawanTeks + '</strong></td>' +
              '<td class="text-muted">' + tempatTeks + '</td>' +
              '<td class="text-muted">' + jenisTeks + '</td>' +
              '<td>' + ui.Chip({ label: m.status, variant: chipVariant }) + '</td>' +
              '<td class="action-col">' + aksiHtml + '</td>' +
            '</tr>'
          );
        }).join('');

    var tombolUtamaHtml = sesiAktif
      ? ui.Button({
          label: 'Lanjutkan Pencatatan',
          variant: 'primary',
          size: 'L',
          id: 'st01-btn-baru',
          testId: 'btn-lanjutkan-pencatatan',
          track: 'ST01 Lanjutkan Pencatatan'
        })
      : ui.Button({
          label: '+ Catat Pertandingan Baru',
          variant: 'primary',
          size: 'L',
          id: 'st01-btn-baru',
          testId: 'btn-catat-baru',
          track: 'ST01 Catat Pertandingan Baru'
        });

    var bannerLiveHtml = sesiAktif
      ? ui.Banner({
          variant: 'accent',
          message: 'Pertandingan melawan ' + sesiAktif.lawan + ' sedang dicatat.',
          actionHtml: ui.Button({
            label: 'Lanjutkan Pencatatan',
            variant: 'link',
            id: 'st01-banner-lanjut',
            testId: 'btn-banner-lanjutkan-pencatatan',
            track: 'ST01 Banner Lanjutkan Pencatatan'
          })
        })
      : '';

    container.innerHTML =
      '<div class="page-header">' +
        '<div class="page-header-copy">' +
          '<h1 class="page-title text-h2">Pencatatan Pertandingan</h1>' +
          '<p class="page-subtitle text-body-small">Kelola pencatatan baru atau tinjau hasil pertandingan yang telah selesai.</p>' +
        '</div>' +
        tombolUtamaHtml +
      '</div>' +

      '<div class="flex-between">' +
        ui.Input({
          id: 'st01-cari',
          type: 'search',
          icon: 'search',
          placeholder: 'Cari nama lawan atau tempat',
          value: stateDaftar.cari,
          className: 'search-box-fixed'
        }) +
        ui.Input({
          id: 'st01-jenis',
          label: 'Jenis',
          inline: true,
          as: 'select',
          options: [
            { value: 'Semua', label: 'Semua Jenis' },
            { value: 'Liga', label: 'Liga' },
            { value: 'Turnamen', label: 'Turnamen' },
            { value: 'Friendly/Sparring', label: 'Friendly/Sparring' }
          ],
          value: stateDaftar.jenis
        }) +
      '</div>' +

      bannerLiveHtml +

      ui.Table({
        headHtml: '<tr><th>Tanggal</th><th>Lawan</th><th>Tempat</th><th>Jenis</th><th>Status</th><th class="action-col">Aksi</th></tr>',
        bodyHtml: barisHtml
      }) +

      (total > 0
        ? '<div class="pagination-bottom">' +
            ui.Pagination({
              page: stateDaftar.halaman,
              totalPages: totalHal,
              infoText: 'Menampilkan ' + (mulai + 1) + '–' + (mulai + potong.length) + ' dari ' + total + ' pertandingan',
              prevId: 'st01-prev',
              nextId: 'st01-next'
            }) +
          '</div>'
        : '');

    document.getElementById('st01-btn-baru').addEventListener('click', function () {
      if (sesiAktif) {
        window.Spiritz.navigate('st01-live');
      } else {
        inisialisasiWizardBaru();
        window.Spiritz.navigate('st01-wizard');
      }
    });

    var btnBannerLanjut = document.getElementById('st01-banner-lanjut');
    if (btnBannerLanjut) {
      btnBannerLanjut.addEventListener('click', function () {
        window.Spiritz.navigate('st01-live');
      });
    }

    container.querySelectorAll('[data-lanjut-live]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        window.Spiritz.navigate('st01-live');
      });
    });

    container.querySelectorAll('[data-lanjut-prep]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var pid = btn.getAttribute('data-lanjut-prep');
        var prep = (window.Spiritz.data.st01Persiapan || []).find(function (p) { return p.id === pid; });
        if (prep) {
          muatPersiapanKeWiz(prep);
          window.Spiritz.navigate('st01-wizard', { prepId: pid });
        }
      });
    });

    container.querySelectorAll('[data-hapus-prep]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var pid = btn.getAttribute('data-hapus-prep');
        var prep = (window.Spiritz.data.st01Persiapan || []).find(function (p) { return p.id === pid; });
        if (!prep) return;

        var namaLawan = (prep.lawanNama || (prep.lawanInput ? prep.lawanInput.trim() : '')).trim();
        var tglTeks = prep.tanggal ? utils.formatTanggal(prep.tanggal, true) : '';
        var subTeks = namaLawan
          ? 'Persiapan pertandingan melawan ' + namaLawan + (tglTeks ? ' (' + tglTeks + ')' : '') + ' akan dihapus. Isian yang sudah dibuat tidak bisa dikembalikan.'
          : 'Persiapan pertandingan ini akan dihapus. Isian yang sudah dibuat tidak bisa dikembalikan.';

        ui.Modal.open({
          title: 'Hapus persiapan pertandingan?',
          subtitle: subTeks,
          actionsHtml:
            ui.Button({ label: 'Batal', variant: 'secondary', size: 'M', id: 'st01-hapus-prep-batal', testId: 'btn-batal-hapus-persiapan' }) +
            ui.Button({ label: 'Hapus', variant: 'danger', size: 'M', id: 'st01-hapus-prep-ya', testId: 'btn-konfirm-hapus-persiapan', track: 'ST01 Konfirmasi Hapus Persiapan' }),
          onMount: function (box, tutup) {
            box.querySelector('#st01-hapus-prep-batal').addEventListener('click', tutup);
            box.querySelector('#st01-hapus-prep-ya').addEventListener('click', function () {
              hapusPersiapanDariStorage(pid);
              if (wiz.id === pid) {
                inisialisasiWizardBaru();
              }
              tutup();
              renderDaftar(container);
              var pesanToast = namaLawan
                ? 'Persiapan pertandingan melawan ' + namaLawan + ' dihapus.'
                : 'Persiapan pertandingan dihapus.';
              ui.Toast.show(pesanToast, { variant: 'orange', centered: true });
            });
          }
        });
      });
    });

    document.getElementById('st01-cari').addEventListener('input', function (e) {
      stateDaftar.cari = e.target.value;
      stateDaftar.halaman = 1;
      renderDaftar(container);
      var f = document.getElementById('st01-cari');
      if (f) { f.focus(); f.setSelectionRange(f.value.length, f.value.length); }
    });

    document.getElementById('st01-jenis').addEventListener('change', function (e) {
      stateDaftar.jenis = e.target.value;
      stateDaftar.halaman = 1;
      renderDaftar(container);
    });

    container.querySelectorAll('[data-page]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        stateDaftar.halaman = parseInt(btn.getAttribute('data-page'), 10);
        renderDaftar(container);
      });
    });

    var prevBtn = document.getElementById('st01-prev');
    if (prevBtn) {
      prevBtn.addEventListener('click', function () {
        if (stateDaftar.halaman > 1) {
          stateDaftar.halaman -= 1;
          renderDaftar(container);
        }
      });
    }

    var nextBtn = document.getElementById('st01-next');
    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        if (stateDaftar.halaman < totalHal) {
          stateDaftar.halaman += 1;
          renderDaftar(container);
        }
      });
    }

    container.querySelectorAll('[data-lihat-hasil]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        stateHasil.matchId = btn.getAttribute('data-lihat-hasil');
        stateHasil.tab = 'sendiri';
        window.Spiritz.navigate('st01-hasil', { matchId: stateHasil.matchId });
      });
    });
  }

  // 2. ST01-A / ST01-B Hasil Pertandingan (3 Tab: Tim Sendiri, Tim Lawan, Riwayat Catatan)
  function renderHasil(container, params) {
    var utils = window.Spiritz.utils;
    var ui = window.Spiritz.ui;
    var mid = (params && params.matchId) || stateHasil.matchId;
    var match = window.Spiritz.data.pertandinganTim.find(function (m) { return m.id === mid; }) || window.Spiritz.data.pertandinganTim[0];

    function renderTabelBox(daftar) {
      if (!daftar || daftar.length === 0) {
        return '<div class="empty-state"><h3 class="text-h4">Belum ada rincian statistik per pemain</h3><p class="text-body-small text-muted">Pilih pertandingan melawan Garuda Muda atau catat pertandingan baru untuk melihat tabel lengkap.</p></div>';
      }
      var rows = daftar.map(function (p) {
        if (!p.turun) {
          return (
            '<tr>' +
              '<td><div class="flex-row"><span class="jersey-num jersey-num-sm jersey-num-muted text-caption-semibold">' + p.nomor + '</span><span class="text-subtle">' + p.nama + '</span></div></td>' +
              '<td class="text-subtle">' + p.peran + ' · Tidak turun</td>' +
              '<td colspan="7" class="empty-cell-plain">Tidak ada statistik</td>' +
            '</tr>'
          );
        }
        return (
          '<tr>' +
            '<td><div class="flex-row"><span class="jersey-num jersey-num-sm text-caption-semibold">' + p.nomor + '</span><strong>' + p.nama + '</strong></div></td>' +
            '<td><strong>' + p.peran + '</strong> <span class="text-muted">· Turun</span></td>' +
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

      return ui.Table({
        headHtml: '<tr><th>Pemain</th><th>Peran &amp; Status</th><th class="num">PTS</th><th class="num">AST</th><th class="num">FG</th><th class="num">3P</th><th class="num">FT</th><th class="num">REB/STL/BLK</th><th class="num">TO</th></tr>',
        bodyHtml: rows
      });
    }

    var kontenTab = '';
    if (stateHasil.tab === 'sendiri') {
      kontenTab = renderTabelBox(match.timSendiri);
    } else if (stateHasil.tab === 'lawan') {
      kontenTab = renderTabelBox(match.timLawan);
    } else {
      var log = match.riwayatCatatan || [];
      kontenTab = log.length === 0
        ? '<div class="empty-state"><h3 class="text-h4">Belum ada riwayat catatan</h3></div>'
        : ui.Table({
            headHtml: '<tr><th>Waktu Dicatat</th><th>Pemain</th><th>Kejadian</th></tr>',
            bodyHtml: log.map(function (c) {
              return '<tr><td class="tabular-nums">' + c.waktu + '</td><td>#' + c.nomor + ' ' + c.nama + ' (' + c.tim + ')</td><td><strong>' + c.kejadian + '</strong></td></tr>';
            }).join('')
          });
    }

    container.innerHTML =
      '<div class="flex-between">' +
        '<button type="button" class="page-back text-body-small" id="st01-hasil-kembali" data-testid="btn-hasil-kembali">← Daftar Pertandingan</button>' +
        '<span class="text-body-small-semibold">Status Pertandingan: ' + match.status + '</span>' +
      '</div>' +

      '<div class="page-header">' +
        '<div class="page-header-copy">' +
          '<h1 class="page-title text-h3">Hasil Pertandingan</h1>' +
          '<p class="page-subtitle text-body-small">Ringkasan statistik akhir dan riwayat catatan pertandingan yang sudah tersimpan.</p>' +
        '</div>' +
      '</div>' +

      ui.Card({
        content:
          '<div class="flex-grid-4">' +
            '<div class="flex-col-sm"><div class="text-caption text-muted">Tanggal</div><div class="text-body-semibold">' + utils.formatTanggal(match.tanggal, false) + '</div></div>' +
            '<div class="flex-col-sm"><div class="text-caption text-muted">Lawan</div><div class="text-body-semibold">' + match.lawan + '</div></div>' +
            '<div class="flex-col-sm"><div class="text-caption text-muted">Tempat</div><div class="text-body-semibold">' + match.tempat + '</div></div>' +
            '<div class="flex-col-sm"><div class="text-caption text-muted">Jenis Pertandingan</div><div class="text-body-semibold">' + match.jenis + '</div></div>' +
          '</div>'
      }) +

      '<div class="segment-group" role="tablist">' +
        '<button type="button" class="segment-btn text-body-small-semibold' + (stateHasil.tab === 'sendiri' ? ' is-starter' : '') + '" data-hasil-tab="sendiri" data-testid="tab-hasil-sendiri">Tim Sendiri (' + (match.timSendiri || []).length + ')</button>' +
        '<button type="button" class="segment-btn text-body-small-semibold' + (stateHasil.tab === 'lawan' ? ' is-starter' : '') + '" data-hasil-tab="lawan" data-testid="tab-hasil-lawan">Tim Lawan · ' + match.lawan + ' (' + (match.timLawan || []).length + ')</button>' +
        '<button type="button" class="segment-btn text-body-small-semibold' + (stateHasil.tab === 'riwayat' ? ' is-starter' : '') + '" data-hasil-tab="riwayat" data-testid="tab-hasil-riwayat">Riwayat Catatan (' + (match.riwayatCatatan || []).length + ')</button>' +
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

  // Stepper 4 langkah dalam Card (sesuai Hi-Fi ST01-A)
  function renderStepper(langkahAktif) {
    var ui = window.Spiritz.ui;
    var daftar = ['Info Pertandingan', 'Tim Sendiri', 'Tim Lawan', 'Mulai'];
    var isi = '<div class="stepper">' + daftar.map(function (label, idx) {
      var no = idx + 1;
      var cls = no < langkahAktif ? 'done' : (no === langkahAktif ? 'active' : '');
      var isiNum = no < langkahAktif ? '✓' : String(no);
      return (idx > 0 ? '<div class="step-divider"></div>' : '') +
        '<div class="step-item text-body-small-semibold ' + cls + '"><span class="step-num text-caption-semibold">' + isiNum + '</span><span>' + label + '</span></div>';
    }).join('') + '</div>';
    return ui.Card({ className: 'stepper-card', content: isi });
  }

  // Helper panel kanan "Susunan Awal" untuk Langkah 2 & Langkah 3
  function renderPanelSusunanAwal(judul, subjudul, starters, cadangans, totalDipilih, idKembali, idLanjut, trackLanjut) {
    var ui = window.Spiritz.ui;
    var starterCukup = starters.length === 5 && totalDipilih <= 12;

    return (
      '<div class="wizard-side-col">' +
        ui.Card({
          title: judul,
          subtitle: subjudul || '',
          content:
            '<div class="flex-col-sm">' +
              '<div class="flex-between">' +
                '<span class="text-body-small-semibold text-muted">Starter</span>' +
                ui.Chip({ label: (starters.length === 5 ? '✓ ' : '') + starters.length + ' / 5', variant: starters.length === 5 ? 'accent' : 'default' }) +
              '</div>' +
              (starters.length === 0
                ? '<span class="text-caption text-subtle">Belum ada starter dipilih.</span>'
                : '<div class="flex-col-sm">' + urutNomor(starters).map(function (p) {
                    return '<div class="flex-row text-body-small-semibold"><span class="jersey-num jersey-num-sm text-caption-semibold">' + p.nomor + '</span><span>' + p.nama + '</span></div>';
                  }).join('') + '</div>') +
            '</div>' +

            '<div class="profile-divider"></div>' +

            '<div class="flex-col-sm">' +
              '<div class="flex-between">' +
                '<span class="text-body-small-semibold text-muted">Cadangan</span>' +
                ui.Chip({ label: cadangans.length + ' (maks. 7)', variant: 'default' }) +
              '</div>' +
              (cadangans.length === 0
                ? '<span class="text-caption text-subtle">Belum ada cadangan dipilih.</span>'
                : '<div class="flex-col-sm">' + urutNomor(cadangans).map(function (p) {
                    return '<div class="flex-row text-body-small text-muted"><span class="jersey-num jersey-num-sm text-caption-semibold">' + p.nomor + '</span><span>' + p.nama + '</span></div>';
                  }).join('') + '</div>') +
            '</div>' +

            '<div class="profile-divider"></div>' +

            '<div class="flex-between">' +
              '<span class="text-body-small text-muted">Total pemain</span>' +
              '<strong class="text-body-small-semibold tabular-nums">' + totalDipilih + ' (maks. 12)</strong>' +
            '</div>'
        }) +

        '<div class="wizard-side-actions">' +
          ui.Button({ label: 'Kembali', variant: 'secondary', size: 'M', id: idKembali }) +
          ui.Button({
            label: starterCukup ? 'Lanjutkan' : 'Pilih 5 Starter',
            variant: 'primary',
            size: 'M',
            id: idLanjut,
            className: 'flex-1',
            disabled: !starterCukup,
            track: trackLanjut
          }) +
        '</div>' +
      '</div>'
    );
  }

  // 3. Wizard ST01-A (Langkah 1 s.d. Langkah 4)
  function renderWizard(container, params) {
    var utils = window.Spiritz.utils;
    var ui = window.Spiritz.ui;

    if (params && params.prepId && wiz.id !== params.prepId) {
      var prepCari = (window.Spiritz.data.st01Persiapan || []).find(function (p) { return p.id === params.prepId; });
      if (prepCari) muatPersiapanKeWiz(prepCari);
    } else if (!wizBaruDiminta && !wiz.id && !adaIsianWiz() && Array.isArray(window.Spiritz.data.st01Persiapan) && window.Spiritz.data.st01Persiapan.length > 0) {
      muatPersiapanKeWiz(window.Spiritz.data.st01Persiapan[0]);
    }
    wizBaruDiminta = false;

    // --- LANGKAH 1: INFO PERTANDINGAN ---
    if (wiz.langkah === 1) {
      var errTanggal = wiz.errorLangkah1.indexOf('tanggal') !== -1;
      var errLawan = wiz.errorLangkah1.indexOf('lawan') !== -1;
      var errTempat = wiz.errorLangkah1.indexOf('tempat') !== -1;
      var errJenis = wiz.errorLangkah1.indexOf('jenis') !== -1;

      function cariTanggalTerakhirLawan(namaLawan) {
        if (!namaLawan) return '';
        var target = namaLawan.trim().toLowerCase();
        var cocokLaga = (window.Spiritz.data.pertandinganTim || []).find(function (m) {
          return String(m.lawan || '').trim().toLowerCase() === target;
        });
        return cocokLaga ? utils.formatTanggal(cocokLaga.tanggal, true) : '';
      }

      var kataLawan = wiz.lawanInput.trim().toLowerCase();
      var daftarLawanCocok = window.Spiritz.data.timLawan.filter(function (t) {
        return !kataLawan || t.nama.toLowerCase().indexOf(kataLawan) !== -1;
      });
      var tglTerakhirDipilih = cariTanggalTerakhirLawan(wiz.lawanInput);

      var dropdownLawanHtml = wiz.lawanDropdownBuka
        ? '<div class="combo-dropdown" id="w1-lawan-dropdown">' +
            daftarLawanCocok.map(function (t) {
              var aktif = t.id === wiz.lawanId || t.nama.toLowerCase() === kataLawan;
              var tglTerakhir = cariTanggalTerakhirLawan(t.nama);
              return '<button type="button" class="combo-option flex-between text-body-small' + (aktif ? ' text-body-small-semibold is-active' : '') + '" data-pilih-lawan="' + t.id + '">' +
                '<span>' + t.nama + '</span>' +
                (tglTerakhir ? '<span class="text-caption text-muted">Pernah dihadapi: ' + tglTerakhir + '</span>' : '') +
              '</button>';
            }).join('') +
            '<button type="button" class="combo-option combo-option-add text-body-small-semibold" id="w1-tambah-lawan-baru">+ Tambah tim lawan baru' + (wiz.lawanInput.trim() && !daftarLawanCocok.some(function (t) { return t.nama.toLowerCase() === kataLawan; }) ? ' "' + wiz.lawanInput.trim() + '"' : '') + '</button>' +
          '</div>'
        : '';

      container.innerHTML =
        '<div class="page-header"><div class="page-header-copy"><h1 class="page-title text-h2">Pencatatan Pertandingan</h1></div></div>' +
        renderStepper(1) +

        ui.Card({
          title: 'Informasi Pertandingan',
          content:
            (wiz.errorLangkah1.length > 0
              ? ui.Banner({ message: 'Ada ' + wiz.errorLangkah1.length + ' isian wajib yang belum lengkap. Lengkapi isian yang ditandai.', variant: 'error' })
              : '') +

            '<div class="flex-grid-2">' +
              ui.Input({
                id: 'w1-tgl',
                label: 'Tanggal',
                required: true,
                type: 'date',
                value: wiz.tanggal,
                error: errTanggal ? 'Tanggal wajib diisi' : ''
              }) +
              '<div class="combo-wrap">' +
                ui.Input({
                  id: 'w1-lawan-input',
                  label: 'Lawan',
                  required: true,
                  placeholder: 'Nama tim lawan',
                  value: wiz.lawanInput,
                  autocomplete: 'off',
                  error: errLawan ? 'Lawan wajib diisi' : ''
                }) +
                (!errLawan && tglTerakhirDipilih ? '<span class="text-caption text-muted">Pernah dihadapi: ' + tglTerakhirDipilih + '</span>' : '') +
                dropdownLawanHtml +
              '</div>' +
            '</div>' +

            '<div class="field-tempat-wrap">' +
              ui.Input({
                id: 'w1-tempat',
                label: 'Tempat',
                required: true,
                placeholder: 'Nama tempat',
                value: wiz.tempat,
                error: errTempat ? 'Tempat wajib diisi' : ''
              }) +
            '</div>' +

            '<div class="form-group">' +
              '<label class="form-label text-body-small-semibold">Jenis Pertandingan <span class="req-star">*</span></label>' +
              '<div class="segment-group' + (errJenis ? ' is-error' : '') + '">' +
                ['Liga', 'Turnamen', 'Friendly/Sparring'].map(function (j) {
                  var aktif = wiz.jenis === j;
                  return '<button type="button" class="segment-btn text-body-small-semibold' + (aktif ? ' is-starter' : '') + '" data-w1-jenis="' + j + '">' + j + '</button>';
                }).join('') +
              '</div>' +
              (errJenis ? '<span class="error-text text-caption">Jenis pertandingan wajib dipilih</span>' : '') +
            '</div>' +

            '<span class="text-caption text-muted">Isian yang sudah diisi tetap tersimpan jika persiapan terputus.</span>'
        }) +

        '<div class="flex-between">' +
          ui.Button({ label: 'Batal', variant: 'secondary', size: 'M', id: 'w1-batal' }) +
          ui.Button({ label: 'Lanjutkan', variant: 'primary', size: 'M', id: 'w1-lanjut', track: 'ST01 Langkah 1 Lanjutkan' }) +
        '</div>';

      document.getElementById('w1-tgl').addEventListener('input', function (e) {
        wiz.tanggal = e.target.value;
        simpanPersiapanOtomatis();
        if (wiz.tanggal && wiz.errorLangkah1.indexOf('tanggal') !== -1) {
          wiz.errorLangkah1 = wiz.errorLangkah1.filter(function (k) { return k !== 'tanggal'; });
          renderWizard(container);
        }
      });

      document.getElementById('w1-tempat').addEventListener('input', function (e) {
        wiz.tempat = e.target.value;
        simpanPersiapanOtomatis();
      });

      var inpLawan = document.getElementById('w1-lawan-input');
      inpLawan.addEventListener('focus', function () {
        if (!wiz.lawanDropdownBuka) {
          wiz.lawanDropdownBuka = true;
          renderWizard(container);
          var f = document.getElementById('w1-lawan-input');
          if (f) { f.focus(); f.setSelectionRange(f.value.length, f.value.length); }
        }
      });

      inpLawan.addEventListener('input', function (e) {
        wiz.lawanInput = e.target.value;
        wiz.lawanDropdownBuka = true;
        var cocok = window.Spiritz.data.timLawan.find(function (t) {
          return t.nama.toLowerCase() === wiz.lawanInput.trim().toLowerCase();
        });
        if (cocok) {
          if (wiz.lawanId !== cocok.id) {
            wiz.lawanId = cocok.id;
            wiz.lawanNama = cocok.nama;
            muatRosterLawan(cocok.id);
          }
        } else {
          wiz.lawanId = '';
          wiz.lawanNama = wiz.lawanInput.trim();
        }
        simpanPersiapanOtomatis();
        renderWizard(container);
        var f = document.getElementById('w1-lawan-input');
        if (f) { f.focus(); f.setSelectionRange(f.value.length, f.value.length); }
      });

      container.querySelectorAll('[data-pilih-lawan]').forEach(function (btn) {
        btn.addEventListener('mousedown', function (e) {
          e.preventDefault();
          var tid = btn.getAttribute('data-pilih-lawan');
          var obj = window.Spiritz.data.timLawan.find(function (t) { return t.id === tid; });
          if (obj) {
            var gantiLawan = wiz.lawanId !== obj.id;
            wiz.lawanId = obj.id;
            wiz.lawanNama = obj.nama;
            wiz.lawanInput = obj.nama;
            if (gantiLawan) muatRosterLawan(obj.id);
          }
          wiz.lawanDropdownBuka = false;
          simpanPersiapanOtomatis();
          renderWizard(container);
        });
      });

      var btnTambahLawanBaru = document.getElementById('w1-tambah-lawan-baru');
      if (btnTambahLawanBaru) {
        btnTambahLawanBaru.addEventListener('mousedown', function (e) {
          e.preventDefault();
          var namaBaru = wiz.lawanInput.trim();
          if (!namaBaru) {
            wiz.lawanId = '';
            wiz.lawanNama = '';
            wiz.lawanDropdownBuka = false;
            renderWizard(container);
            var f = document.getElementById('w1-lawan-input');
            if (f) f.focus();
            return;
          }
          var sudahAda = window.Spiritz.data.timLawan.find(function (t) {
            return t.nama.toLowerCase() === namaBaru.toLowerCase();
          });
          if (sudahAda) {
            wiz.lawanId = sudahAda.id;
            wiz.lawanNama = sudahAda.nama;
            wiz.lawanInput = sudahAda.nama;
            muatRosterLawan(sudahAda.id);
          } else {
            var idBaru = 'opp_' + Date.now();
            var timBaru = { id: idBaru, nama: namaBaru, pemain: [] };
            window.Spiritz.data.timLawan.push(timBaru);
            wiz.lawanId = idBaru;
            wiz.lawanNama = timBaru.nama;
            wiz.lawanInput = timBaru.nama;
            muatRosterLawan(idBaru);
          }
          wiz.lawanDropdownBuka = false;
          simpanPersiapanOtomatis();
          renderWizard(container);
        });
      }

      inpLawan.addEventListener('blur', function () {
        if (wiz.lawanDropdownBuka) {
          wiz.lawanDropdownBuka = false;
          renderWizard(container);
        }
      });

      container.querySelectorAll('[data-w1-jenis]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          wiz.jenis = btn.getAttribute('data-w1-jenis');
          wiz.lawanDropdownBuka = false;
          simpanPersiapanOtomatis();
          renderWizard(container);
        });
      });

      document.getElementById('w1-batal').addEventListener('click', function () {
        ui.Modal.open({
          title: 'Batalkan persiapan pertandingan ini?',
          subtitle: 'Isian yang sudah diisi akan dihapus.',
          actionsHtml:
            ui.Button({ label: 'Tetap Lanjutkan', variant: 'secondary', size: 'M', id: 'w1-batal-tetap', testId: 'btn-tetap-lanjutkan' }) +
            ui.Button({ label: 'Hapus Persiapan', variant: 'primary', size: 'M', id: 'w1-batal-hapus', testId: 'btn-hapus-persiapan', track: 'ST01 Hapus Persiapan' }),
          onMount: function (box, tutup) {
            box.querySelector('#w1-batal-tetap').addEventListener('click', tutup);
            box.querySelector('#w1-batal-hapus').addEventListener('click', function () {
              var namaLawanHapus = (wiz.lawanNama || (wiz.lawanInput ? wiz.lawanInput.trim() : '')).trim();
              var adaData = adaIsianWiz();
              hapusPersiapanDariStorage(wiz.id);
              inisialisasiWizardBaru();
              tutup();
              window.Spiritz.navigate('st01-daftar');
              if (adaData) {
                ui.Toast.show(
                  namaLawanHapus ? 'Persiapan pertandingan melawan ' + namaLawanHapus + ' dihapus.' : 'Persiapan pertandingan dihapus.',
                  { variant: 'orange', centered: true }
                );
              }
            });
          }
        });
      });

      document.getElementById('w1-lanjut').addEventListener('click', function () {
        var errs = [];
        if (!wiz.tanggal) errs.push('tanggal');
        if (!wiz.lawanInput.trim()) errs.push('lawan');
        if (!wiz.tempat.trim()) errs.push('tempat');
        if (!wiz.jenis) errs.push('jenis');

        wiz.errorLangkah1 = errs;
        wiz.lawanDropdownBuka = false;
        if (errs.length > 0) {
          renderWizard(container);
          return;
        }

        // Pastikan tim lawan terdaftar (buat baru jika belum ada)
        var namaLawan = wiz.lawanInput.trim();
        var cocok = window.Spiritz.data.timLawan.find(function (t) {
          return t.nama.toLowerCase() === namaLawan.toLowerCase();
        });
        if (cocok) {
          if (wiz.lawanId !== cocok.id) {
            wiz.lawanId = cocok.id;
            wiz.lawanNama = cocok.nama;
            muatRosterLawan(cocok.id);
          } else {
            wiz.lawanNama = cocok.nama;
          }
        } else {
          var idBaru = 'opp_' + Date.now();
          var timBaru = { id: idBaru, nama: namaLawan, pemain: [] };
          window.Spiritz.data.timLawan.push(timBaru);
          wiz.lawanId = idBaru;
          wiz.lawanNama = timBaru.nama;
          muatRosterLawan(idBaru);
        }

        wiz.langkah = 2;
        simpanPersiapanOtomatis();
        renderWizard(container);
      });
      return;
    }

    // --- LANGKAH 2: TIM SENDIRI (5 Starter + maks 7 Cadangan = maks 12) ---
    if (wiz.langkah === 2) {
      var semua = urutNomor(window.Spiritz.data.pemainTim);
      var starterList = semua.filter(function (p) { return wiz.timSendiriPeran[p.id] === 'Starter'; });
      var cadanganList = semua.filter(function (p) { return wiz.timSendiriPeran[p.id] === 'Cadangan'; });
      var totalDipilih = starterList.length + cadanganList.length;

      var daftarHtml = semua.map(function (p) {
        var peran = wiz.timSendiriPeran[p.id] || '';
        var tidakDipilih = peran === '' && totalDipilih >= 12;
        var disableStarter = peran !== 'Starter' && (starterList.length >= 5 || tidakDipilih);
        var disableCadangan = peran !== 'Cadangan' && (cadanganList.length >= 7 || tidakDipilih);

        var namaCls = peran === 'Starter'
          ? 'text-body-small-semibold'
          : (peran === 'Cadangan' ? 'text-body-small text-muted' : (tidakDipilih ? 'text-body-small roster-row-dim' : 'text-body-small'));

        return (
          '<div class="roster-row">' +
            '<div class="flex-row">' +
              '<span class="jersey-num jersey-num-sm text-caption-semibold' + (tidakDipilih ? ' jersey-num-muted' : '') + '">' + p.nomor + '</span>' +
              '<span class="' + namaCls + '">' + p.nama + '</span>' +
              (tidakDipilih ? '<span class="text-caption text-subtle">Tidak dipilih</span>' : '') +
            '</div>' +
            '<div class="segment-group">' +
              '<button type="button" class="segment-btn segment-btn-sm text-caption-semibold' + (peran === 'Starter' ? ' is-starter' : '') + '" data-set-sendiri="' + p.id + '" data-peran="Starter"' + (disableStarter ? ' disabled' : '') + '>Starter</button>' +
              '<button type="button" class="segment-btn segment-btn-sm text-caption-semibold' + (peran === 'Cadangan' ? ' is-cadangan' : '') + '" data-set-sendiri="' + p.id + '" data-peran="Cadangan"' + (disableCadangan ? ' disabled' : '') + '>Cadangan</button>' +
            '</div>' +
          '</div>'
        );
      }).join('');

      container.innerHTML =
        '<div class="page-header"><div class="page-header-copy"><h1 class="page-title text-h2">Pencatatan Pertandingan</h1></div></div>' +
        renderStepper(2) +

        '<div class="flex-split-wizard">' +
          '<div class="flex-split-left">' +
            ui.Card({ title: 'Tim Sendiri', content: '<div>' + daftarHtml + '</div>' }) +
          '</div>' +
          renderPanelSusunanAwal('Susunan Awal', '', starterList, cadanganList, totalDipilih, 'w2-kembali', 'w2-lanjut', 'ST01 Langkah 2 Lanjutkan') +
        '</div>';

      container.querySelectorAll('[data-set-sendiri]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var pid = btn.getAttribute('data-set-sendiri');
          var peran = btn.getAttribute('data-peran');
          wiz.timSendiriPeran[pid] = wiz.timSendiriPeran[pid] === peran ? '' : peran;
          simpanPersiapanOtomatis();
          renderWizard(container);
        });
      });

      document.getElementById('w2-kembali').addEventListener('click', function () { wiz.langkah = 1; simpanPersiapanOtomatis(); renderWizard(container); });
      document.getElementById('w2-lanjut').addEventListener('click', function () { wiz.langkah = 3; simpanPersiapanOtomatis(); renderWizard(container); });
      return;
    }

    // --- LANGKAH 3: TIM LAWAN (Tambah/Ubah/Keluar tim, 5 Starter + maks 7 Cadangan) ---
    if (wiz.langkah === 3) {
      var rosterUrut = urutNomor(wiz.timLawanRoster);
      var stLawan = rosterUrut.filter(function (p) { return p.peran === 'Starter'; });
      var cdLawan = rosterUrut.filter(function (p) { return p.peran === 'Cadangan'; });
      var totLawan = stLawan.length + cdLawan.length;

      var daftarLawanHtml = rosterUrut.length === 0
        ? '<div class="empty-state">' +
            '<h3 class="text-body-semibold">Belum ada pemain lawan yang terdaftar</h3>' +
            '<p class="text-body-small text-muted">' + wiz.lawanNama + ' belum pernah dihadapi. Tambahkan pemainnya lewat form Pemain Lawan Belum Terdaftar di atas.</p>' +
          '</div>'
        : rosterUrut.map(function (p) {
            if (wiz.editLawanId === p.id) {
              return (
                '<div class="roster-row-edit-box">' +
                  ui.Input({ id: 'edit-no', type: 'number', value: p.nomor, narrowWidth: true }) +
                  ui.Input({ id: 'edit-nama', value: p.nama, grow: true }) +
                  ui.Button({ label: 'Keluar tim', variant: 'secondary', size: 'S', attrs: { 'data-hapus-lawan': p.id } }) +
                  ui.Button({ label: 'Batal', variant: 'secondary', size: 'S', id: 'batal-edit-lawan' }) +
                  ui.Button({ label: 'Simpan', variant: 'primary', size: 'S', attrs: { 'data-simpan-lawan': p.id } }) +
                '</div>'
              );
            }
            var tidakDipilih = p.peran === '' && totLawan >= 12;
            var disableStarter = p.peran !== 'Starter' && (stLawan.length >= 5 || tidakDipilih);
            var disableCadangan = p.peran !== 'Cadangan' && (cdLawan.length >= 7 || tidakDipilih);
            var namaCls = p.peran === 'Starter'
              ? 'text-body-small-semibold'
              : (p.peran === 'Cadangan' ? 'text-body-small text-muted' : (tidakDipilih ? 'text-body-small roster-row-dim' : 'text-body-small'));

            return (
              '<div class="roster-row">' +
                '<div class="flex-row">' +
                  '<span class="jersey-num jersey-num-sm text-caption-semibold' + (tidakDipilih ? ' jersey-num-muted' : '') + '">' + p.nomor + '</span>' +
                  '<span class="' + namaCls + '">' + p.nama + '</span>' +
                  (tidakDipilih ? '<span class="text-caption text-subtle">Tidak dipilih</span>' : '') +
                '</div>' +
                '<div class="flex-row-wrap">' +
                  ui.Button({ label: 'Ubah', variant: 'secondary', size: 'S', attrs: { 'data-ubah-lawan': p.id } }) +
                  '<div class="segment-group">' +
                    '<button type="button" class="segment-btn segment-btn-sm text-caption-semibold' + (p.peran === 'Starter' ? ' is-starter' : '') + '" data-set-lawan="' + p.id + '" data-peran="Starter"' + (disableStarter ? ' disabled' : '') + '>Starter</button>' +
                    '<button type="button" class="segment-btn segment-btn-sm text-caption-semibold' + (p.peran === 'Cadangan' ? ' is-cadangan' : '') + '" data-set-lawan="' + p.id + '" data-peran="Cadangan"' + (disableCadangan ? ' disabled' : '') + '>Cadangan</button>' +
                  '</div>' +
                '</div>' +
              '</div>'
            );
          }).join('');

      container.innerHTML =
        '<div class="page-header"><div class="page-header-copy"><h1 class="page-title text-h2">Pencatatan Pertandingan</h1></div></div>' +
        renderStepper(3) +

        '<div class="flex-split-wizard">' +
          '<div class="flex-split-left">' +
            ui.Card({
              title: 'Tim Lawan <span class="text-muted">· ' + wiz.lawanNama + '</span>',
              subtitle: 'Tim lawan sesuai pilihan di Langkah 1 (Info Pertandingan).',
              content:
                '<div class="sub-panel">' +
                  '<div class="card-header-block">' +
                    '<div class="text-body-small-semibold">Pemain Lawan Belum Terdaftar</div>' +
                    '<div class="text-caption text-muted">Nomor punggung hanya berlaku di tim ' + wiz.lawanNama + '.</div>' +
                  '</div>' +
                  (wiz.tambahLawanError ? ui.Banner({ message: wiz.tambahLawanError, variant: 'error' }) : '') +
                  '<div class="filter-bar">' +
                    ui.Input({ id: 'l3-no', label: 'Nomor Punggung', type: 'number', placeholder: 'Nomor', narrowWidth: true }) +
                    ui.Input({ id: 'l3-nama', label: 'Nama', placeholder: 'Nama pemain lawan', grow: true }) +
                    ui.Button({ label: 'Tambah', variant: 'secondary', size: 'L', id: 'l3-tambah' }) +
                  '</div>' +
                '</div>' +

                '<div class="text-body-small text-muted">Pemain ' + wiz.lawanNama + ' yang terdaftar dari pertandingan sebelumnya</div>' +
                '<div>' + daftarLawanHtml + '</div>'
            }) +
          '</div>' +

          renderPanelSusunanAwal('Susunan Awal Lawan', wiz.lawanNama, stLawan, cdLawan, totLawan, 'w3-kembali', 'w3-lanjut', 'ST01 Langkah 3 Lanjutkan') +
        '</div>';

      document.getElementById('l3-tambah').addEventListener('click', function () {
        var noStr = document.getElementById('l3-no').value.trim();
        var no = parseInt(noStr, 10);
        var nm = document.getElementById('l3-nama').value.trim();
        if (!noStr || isNaN(no) || no < 0 || !nm) {
          wiz.tambahLawanError = 'Nomor punggung dan nama pemain lawan wajib diisi.';
          renderWizard(container);
          return;
        }
        var duplikat = wiz.timLawanRoster.some(function (x) { return Number(x.nomor) === no; });
        if (duplikat) {
          wiz.tambahLawanError = 'Nomor punggung ' + no + ' sudah terdaftar di tim ' + wiz.lawanNama + '.';
          renderWizard(container);
          return;
        }
        wiz.tambahLawanError = '';
        wiz.timLawanRoster.push({ id: 'op_baru_' + Date.now(), nomor: no, nama: nm, peran: '' });
        sinkronRosterKeDataLawan();
        simpanPersiapanOtomatis();
        renderWizard(container);
      });

      container.querySelectorAll('[data-set-lawan]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var pid = btn.getAttribute('data-set-lawan');
          var peran = btn.getAttribute('data-peran');
          var target = wiz.timLawanRoster.find(function (x) { return x.id === pid; });
          if (target) target.peran = target.peran === peran ? '' : peran;
          simpanPersiapanOtomatis();
          renderWizard(container);
        });
      });

      container.querySelectorAll('[data-ubah-lawan]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          wiz.editLawanId = btn.getAttribute('data-ubah-lawan');
          wiz.tambahLawanError = '';
          renderWizard(container);
        });
      });

      var btnBatalEdit = document.getElementById('batal-edit-lawan');
      if (btnBatalEdit) btnBatalEdit.addEventListener('click', function () {
        wiz.editLawanId = null;
        renderWizard(container);
      });

      container.querySelectorAll('[data-simpan-lawan]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var pid = btn.getAttribute('data-simpan-lawan');
          var target = wiz.timLawanRoster.find(function (x) { return x.id === pid; });
          if (target) {
            var noBaru = parseInt(document.getElementById('edit-no').value, 10);
            var nmBaru = document.getElementById('edit-nama').value.trim();
            if (!isNaN(noBaru) && noBaru >= 0) target.nomor = noBaru;
            if (nmBaru) target.nama = nmBaru;
          }
          wiz.editLawanId = null;
          sinkronRosterKeDataLawan();
          simpanPersiapanOtomatis();
          renderWizard(container);
        });
      });

      container.querySelectorAll('[data-hapus-lawan]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var pid = btn.getAttribute('data-hapus-lawan');
          wiz.timLawanRoster = wiz.timLawanRoster.filter(function (x) { return x.id !== pid; });
          wiz.editLawanId = null;
          sinkronRosterKeDataLawan();
          simpanPersiapanOtomatis();
          renderWizard(container);
        });
      });

      document.getElementById('w3-kembali').addEventListener('click', function () { wiz.langkah = 2; simpanPersiapanOtomatis(); renderWizard(container); });
      document.getElementById('w3-lanjut').addEventListener('click', function () { wiz.langkah = 4; simpanPersiapanOtomatis(); renderWizard(container); });
      return;
    }

    // --- LANGKAH 4: KONFIRMASI & MULAI PERTANDINGAN ---
    var stSendiri = urutNomor(window.Spiritz.data.pemainTim.filter(function (p) { return wiz.timSendiriPeran[p.id] === 'Starter'; }));
    var cdSendiri = urutNomor(window.Spiritz.data.pemainTim.filter(function (p) { return wiz.timSendiriPeran[p.id] === 'Cadangan'; }));
    var stLawan4 = urutNomor(wiz.timLawanRoster.filter(function (p) { return p.peran === 'Starter'; }));
    var cdLawan4 = urutNomor(wiz.timLawanRoster.filter(function (p) { return p.peran === 'Cadangan'; }));

    function renderDaftarRingkas(arr, adalahStarter) {
      return arr.map(function (p) {
        return (
          '<div class="flex-row ' + (adalahStarter ? 'text-body-small-semibold' : 'text-body-small text-muted') + '">' +
            '<span class="jersey-num jersey-num-sm text-caption-semibold">' + p.nomor + '</span>' +
            '<span>' + p.nama + '</span>' +
          '</div>'
        );
      }).join('') || '<span class="text-caption text-muted">Tidak ada</span>';
    }

    var sesiAktifSaatIni = ambilSesiBerlangsung();

    container.innerHTML =
      '<div class="page-header"><div class="page-header-copy"><h1 class="page-title text-h2">Pencatatan Pertandingan</h1></div></div>' +
      renderStepper(4) +

      (sesiAktifSaatIni
        ? ui.Banner({
            variant: 'accent',
            message: 'Pertandingan melawan ' + sesiAktifSaatIni.lawan + ' sedang dicatat. Selesaikan terlebih dahulu sebelum memulai pertandingan baru.',
            actionHtml: ui.Button({ label: 'Lanjutkan Pencatatan', variant: 'link', id: 'w4-ke-live', testId: 'btn-w4-ke-live' })
          })
        : '') +

      ui.Card({
        content:
          '<div class="flex-grid-4">' +
            '<div class="flex-col-sm"><div class="text-caption text-muted">Tanggal</div><div class="text-body-semibold">' + utils.formatTanggal(wiz.tanggal, false) + '</div></div>' +
            '<div class="flex-col-sm"><div class="text-caption text-muted">Lawan</div><div class="text-body-semibold">' + wiz.lawanNama + '</div></div>' +
            '<div class="flex-col-sm"><div class="text-caption text-muted">Tempat</div><div class="text-body-semibold">' + wiz.tempat + '</div></div>' +
            '<div class="flex-col-sm"><div class="text-caption text-muted">Jenis Pertandingan</div><div class="text-body-semibold">' + wiz.jenis + '</div></div>' +
          '</div>'
      }) +

      '<div class="flex-grid-2">' +
        ui.Card({
          title: 'Tim Sendiri',
          content:
            '<div class="flex-col-sm"><div class="text-caption text-muted">Starter (' + stSendiri.length + ')</div>' + renderDaftarRingkas(stSendiri, true) + '</div>' +
            '<div class="flex-col-sm"><div class="text-caption text-muted">Cadangan (' + cdSendiri.length + ')</div>' + renderDaftarRingkas(cdSendiri, false) + '</div>'
        }) +
        ui.Card({
          title: 'Tim Lawan <span class="text-muted">· ' + wiz.lawanNama + '</span>',
          content:
            '<div class="flex-col-sm"><div class="text-caption text-muted">Starter (' + stLawan4.length + ')</div>' + renderDaftarRingkas(stLawan4, true) + '</div>' +
            '<div class="flex-col-sm"><div class="text-caption text-muted">Cadangan (' + cdLawan4.length + ')</div>' + renderDaftarRingkas(cdLawan4, false) + '</div>'
        }) +
      '</div>' +

      '<div class="flex-between">' +
        ui.Button({ label: 'Kembali', variant: 'secondary', size: 'M', id: 'w4-kembali' }) +
        ui.Button({ label: 'Mulai Pertandingan', variant: 'primary', size: 'M', id: 'w4-mulai', disabled: Boolean(sesiAktifSaatIni), track: 'ST01 Mulai Pertandingan' }) +
      '</div>';

    var btnW4Live = document.getElementById('w4-ke-live');
    if (btnW4Live) {
      btnW4Live.addEventListener('click', function () {
        window.Spiritz.navigate('st01-live');
      });
    }

    document.getElementById('w4-kembali').addEventListener('click', function () { wiz.langkah = 3; simpanPersiapanOtomatis(); renderWizard(container); });
    document.getElementById('w4-mulai').addEventListener('click', function () {
      if (ambilSesiBerlangsung()) return;
      var prepIdSelesai = wiz.id;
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
      hapusPersiapanDariStorage(prepIdSelesai);
      inisialisasiWizardBaru();
      window.Spiritz.navigate('st01-live');
    });
  }

  window.Spiritz.pages.st01a = {
    render: function (container, route, params) {
      if (route === 'st01-hasil') renderHasil(container, params);
      else if (route === 'st01-wizard') renderWizard(container, Object.assign({ _dariMuatHalaman: true }, params || {}));
      else {
        stateDaftar.halaman = 1;
        renderDaftar(container);
      }
    },
    inisialisasiWizardBaru: inisialisasiWizardBaru
  };
})();
