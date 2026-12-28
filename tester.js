/* =========================================================
   PENCATAT TESTING USABILITY (?tester=1)
   Aktif hanya jika URL memakai parameter ?tester=1.
   Mencatat waktu per task, total klik, klik salah, dan ekspor CSV.
   ========================================================= */

window.Spiritz = window.Spiritz || {};

(function () {
  var params = new URLSearchParams(window.location.search);
  var aktif = params.get('tester') === '1';

  // Daftar task pengujian untuk semua modul
  var DAFTAR_TASK = [
    { id: 'T01', nama: 'PL01 - Buka Profil & Statistik Umum Pemain' },
    { id: 'T02', nama: 'PL03 - Cek Perkembangan Statistik & Filter Rentang Waktu' },
    { id: 'T03', nama: 'PL02 - Buka Detail Pertandingan Pemain' },
    { id: 'T04', nama: 'PL04 - Bandingkan Pemain Tim (2-4 Pemain)' },
    { id: 'T05', nama: 'PL05 - Baca Laporan & Rekomendasi Scout' },
    { id: 'T06', nama: 'PL06 - Bandingkan Calon dengan 1-3 Pemain Tim' },
    { id: 'T07', nama: 'PL07 - Tambah Calon Pemain Baru & Assign Scout' },
    { id: 'T08', nama: 'ST01-A - Siapkan Pertandingan Baru (4 Langkah)' },
    { id: 'T09', nama: 'ST01-B - Catat Aksi, Pergantian, Ubah Catatan & Akhiri' },
    { id: 'T10', nama: 'SC02 - Buka Daftar Tugas Pantauan & Profil Calon' },
    { id: 'T11', nama: 'SC01 - Lengkapi Profil, Statistik, Media & Kirim Laporan' },
    { id: 'T12', nama: 'SC03 - Bandingkan Calon dengan 1-4 Pemain Tim' },
    { id: 'T13', nama: 'SC04 - Beri Grade, Catatan & Kirim Rekomendasi' }
  ];

  var state = {
    collapsed: false,
    taskAktif: null, // { id, nama, mulaiMs, totalKlik, klikSalah, logKlik: [] }
    intervalId: null,
    riwayatHasil: []
  };

  // Format detik menjadi mm:ss.d
  function formatDurasi(ms) {
    var totalDetik = ms / 1000;
    var menit = Math.floor(totalDetik / 60);
    var detik = (totalDetik % 60).toFixed(1).padStart(4, '0');
    return String(menit).padStart(2, '0') + ':' + detik;
  }

  // Ambil label ringkas dari elemen yang diklik
  function ambilLabelElemen(el) {
    if (!el) return 'Area kosong';
    var interaktif = el.closest('button, a, input, select, textarea, [data-track], [role="button"]');
    var target = interaktif || el;
    var teks = (target.getAttribute('data-track') || target.textContent || target.getAttribute('placeholder') || target.tagName || '').trim();
    return teks.replace(/\s+/g, ' ').slice(0, 42) || target.tagName;
  }

  // Deteksi klik global selama task berjalan
  function pasangPendengarKlik() {
    document.addEventListener('click', function (e) {
      if (!state.taskAktif) return;
      // Abaikan klik yang berada di dalam panel tester sendiri
      if (e.target.closest('#tester-root')) return;

      var interaktif = e.target.closest('button, a, input, select, textarea, label, [data-track], [role="button"]');
      var isDisabled = interaktif && (interaktif.disabled || interaktif.classList.contains('is-disabled'));
      var adalahSalah = !interaktif || isDisabled || e.target.closest('[data-wrong-click="1"]');

      state.taskAktif.totalKlik += 1;
      if (adalahSalah) {
        state.taskAktif.klikSalah += 1;
      }

      var waktuRelatif = ((Date.now() - state.taskAktif.mulaiMs) / 1000).toFixed(1) + 's';
      state.taskAktif.logKlik.push({
        waktu: waktuRelatif,
        label: ambilLabelElemen(e.target),
        salah: adalahSalah
      });

      perbaruiAngkaLive();
    }, true);
  }

  // Mulai timer untuk task terpilih
  function mulaiTask(taskId, customNama) {
    if (state.taskAktif) {
      selesaiTask('Dibatalkan/Ganti Task');
    }
    var item = DAFTAR_TASK.find(function (t) { return t.id === taskId; });
    var nama = customNama && customNama.trim() ? customNama.trim() : (item ? item.nama : taskId);

    state.taskAktif = {
      id: taskId,
      nama: nama,
      mulaiMs: Date.now(),
      waktuMulaiIso: new Date().toLocaleTimeString('id-ID'),
      totalKlik: 0,
      klikSalah: 0,
      logKlik: []
    };

    clearInterval(state.intervalId);
    state.intervalId = setInterval(perbaruiAngkaLive, 200);
    renderPanel();
  }

  // Tandai task selesai dan simpan ke riwayat
  function selesaiTask(statusLabel) {
    if (!state.taskAktif) return;
    clearInterval(state.intervalId);
    var selesaiMs = Date.now();
    var durasiDetik = ((selesaiMs - state.taskAktif.mulaiMs) / 1000).toFixed(2);

    state.riwayatHasil.push({
      taskId: state.taskAktif.id,
      namaTask: state.taskAktif.nama,
      waktuMulai: state.taskAktif.waktuMulaiIso,
      waktuSelesai: new Date(selesaiMs).toLocaleTimeString('id-ID'),
      durasiDetik: durasiDetik,
      totalKlik: state.taskAktif.totalKlik,
      klikSalah: state.taskAktif.klikSalah,
      status: statusLabel || 'Selesai',
      ringkasanKlik: state.taskAktif.logKlik.map(function (k) {
        return '[' + k.waktu + (k.salah ? ' SALAH' : '') + '] ' + k.label;
      }).join(' ; ')
    });

    state.taskAktif = null;
    renderPanel();
  }

  // Tambah klik salah secara manual oleh pengamat/tester
  function tambahKlikSalahManual() {
    if (!state.taskAktif) return;
    state.taskAktif.totalKlik += 1;
    state.taskAktif.klikSalah += 1;
    var waktuRelatif = ((Date.now() - state.taskAktif.mulaiMs) / 1000).toFixed(1) + 's';
    state.taskAktif.logKlik.push({
      waktu: waktuRelatif,
      label: 'Ditandai salah (manual)',
      salah: true
    });
    perbaruiAngkaLive();
  }

  // Unduh hasil testing sebagai file CSV
  function unduhCSV() {
    if (state.riwayatHasil.length === 0) return;
    var header = ['task_id', 'nama_task', 'waktu_mulai', 'waktu_selesai', 'durasi_detik', 'total_klik', 'klik_salah', 'status', 'riwayat_klik'];
    var escapeCsv = function (val) {
      var str = String(val === undefined || val === null ? '' : val).replace(/"/g, '""');
      return '"' + str + '"';
    };

    var baris = [header.join(',')];
    state.riwayatHasil.forEach(function (r) {
      baris.push([
        r.taskId, r.namaTask, r.waktuMulai, r.waktuSelesai,
        r.durasiDetik, r.totalKlik, r.klikSalah, r.status, r.ringkasanKlik
      ].map(escapeCsv).join(','));
    });

    var blob = new Blob(['\uFEFF' + baris.join('\n')], { type: 'text/csv;charset=utf-8;' });
    var url = URL.createObjectURL(blob);
    var link = document.createElement('a');
    link.href = url;
    link.download = 'hasil-testing-basket-spiritz-' + new Date().toISOString().slice(0, 10) + '.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  // Perbarui angka timer & klik tanpa merender ulang seluruh dropdown
  function perbaruiAngkaLive() {
    if (!state.taskAktif) return;
    var elWaktu = document.getElementById('tester-waktu');
    var elKlik = document.getElementById('tester-klik');
    var elSalah = document.getElementById('tester-salah');
    if (elWaktu) elWaktu.textContent = formatDurasi(Date.now() - state.taskAktif.mulaiMs);
    if (elKlik) elKlik.textContent = String(state.taskAktif.totalKlik);
    if (elSalah) elSalah.textContent = String(state.taskAktif.klikSalah);
  }

  function renderPanel() {
    var root = document.getElementById('tester-root');
    if (!root || !aktif) return;
    var ui = window.Spiritz.ui;

    var berjalan = Boolean(state.taskAktif);
    var opsiHtml = DAFTAR_TASK.map(function (t) {
      var sel = state.taskAktif && state.taskAktif.id === t.id ? 'selected' : '';
      return '<option value="' + t.id + '" ' + sel + '>' + t.id + ' — ' + t.nama + '</option>';
    }).join('');

    var riwayatHtml = state.riwayatHasil.length === 0
      ? '<div class="text-caption text-on-dark-muted">Belum ada task selesai dicatat.</div>'
      : state.riwayatHasil.map(function (r) {
          return '<div class="tester-log-item text-caption">' +
            '<span><strong>' + r.taskId + '</strong> (' + r.durasiDetik + 'd)</span>' +
            '<span>Klik: ' + r.totalKlik + ' · Salah: <strong class="text-error">' + r.klikSalah + '</strong></span>' +
          '</div>';
        }).join('');

    root.innerHTML =
      '<div class="tester-dock ' + (state.collapsed ? 'collapsed' : '') + '">' +
        '<div class="tester-header" id="tester-toggle">' +
          '<div class="tester-title">' +
            '<span class="text-body-small-semibold">Pencatat Testing</span>' +
            ui.Chip({ label: berjalan ? 'BERJALAN' : state.riwayatHasil.length + ' selesai', variant: 'accent' }) +
          '</div>' +
          '<span class="text-caption">' + (state.collapsed ? '▲' : '▼') + '</span>' +
        '</div>' +
        '<div class="tester-body">' +
          '<div class="flex-col-sm">' +
            '<label class="text-overline text-on-dark-muted" for="tester-task-select">Pilih Task Pengujian</label>' +
            '<select id="tester-task-select" class="tester-select text-body-small" ' + (berjalan ? 'disabled' : '') + '>' + opsiHtml + '</select>' +
          '</div>' +
          '<div class="tester-metrics">' +
            '<div class="tester-metric"><span class="text-overline text-on-dark-muted">Waktu</span><strong class="text-h5 tabular-nums" id="tester-waktu">' + (berjalan ? formatDurasi(Date.now() - state.taskAktif.mulaiMs) : '00:00.0') + '</strong></div>' +
            '<div class="tester-metric"><span class="text-overline text-on-dark-muted">Total Klik</span><strong class="text-h5 tabular-nums" id="tester-klik">' + (berjalan ? state.taskAktif.totalKlik : '0') + '</strong></div>' +
            '<div class="tester-metric"><span class="text-overline text-on-dark-muted">Klik Salah</span><strong class="text-h5 tabular-nums text-error" id="tester-salah">' + (berjalan ? state.taskAktif.klikSalah : '0') + '</strong></div>' +
          '</div>' +
          '<div class="tester-actions">' +
            (!berjalan
              ? ui.Button({ label: 'Mulai Task', variant: 'primary', size: 'S', id: 'btn-tester-start' })
              : ui.Button({ label: 'Selesai Task', variant: 'primary', size: 'S', id: 'btn-tester-stop' }) +
                ui.Button({ label: '+1 Klik Salah', variant: 'secondary', size: 'S', id: 'btn-tester-wrong' })
            ) +
          '</div>' +
          '<div class="tester-log-list">' + riwayatHtml + '</div>' +
          '<div class="tester-actions">' +
            ui.Button({ label: 'Unduh CSV (' + state.riwayatHasil.length + ')', variant: 'secondary', size: 'S', id: 'btn-tester-csv', disabled: state.riwayatHasil.length === 0 }) +
          '</div>' +
        '</div>' +
      '</div>';

    // Pasang aksi tombol panel tester
    document.getElementById('tester-toggle').addEventListener('click', function () {
      state.collapsed = !state.collapsed;
      renderPanel();
    });

    var btnStart = document.getElementById('btn-tester-start');
    if (btnStart) {
      btnStart.addEventListener('click', function () {
        var sel = document.getElementById('tester-task-select');
        mulaiTask(sel.value);
      });
    }

    var btnStop = document.getElementById('btn-tester-stop');
    if (btnStop) {
      btnStop.addEventListener('click', function () {
        selesaiTask('Selesai');
      });
    }

    var btnWrong = document.getElementById('btn-tester-wrong');
    if (btnWrong) {
      btnWrong.addEventListener('click', tambahKlikSalahManual);
    }

    var btnCsv = document.getElementById('btn-tester-csv');
    if (btnCsv) {
      btnCsv.addEventListener('click', unduhCSV);
    }
  }

  window.Spiritz.tester = {
    aktif: aktif,
    init: function () {
      if (!aktif) return;
      pasangPendengarKlik();
      renderPanel();
    }
  };
})();
