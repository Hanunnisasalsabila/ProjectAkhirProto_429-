/* =========================================================
   HALAMAN PL07 — DAFTAR & TAMBAH CALON PEMAIN + PILIH SCOUT
   Mengacu pada board Skeleton PL07 (Daftar Calon, Langkah 1 Form,
   Langkah 2 Pilih Scout diurutkan beban kerja terendah, Konfirmasi)
   ========================================================= */

window.Spiritz = window.Spiritz || {};
window.Spiritz.pages = window.Spiritz.pages || {};

(function () {
  var stateDaftar = { cari: '', urut: 'terbaru', halaman: 1, perHalaman: 6 };
  var stateScout = { cari: '', urut: 'beban-asc', halaman: 1, perHalaman: 6 };

  var formDraf = {
    nama: '',
    timTerakhir: '',
    posisi: '',
    jenisKelamin: '',
    tinggi: '',
    berat: '',
    wingspan: '',
    kecepatanLari: '',
    loncatanMaks: '',
    scoutId: null,
    errorMsg: ''
  };

  var calonBaruTersimpan = null;

  function resetForm() {
    formDraf = {
      nama: '', timTerakhir: '', posisi: '', jenisKelamin: '',
      tinggi: '', berat: '', wingspan: '', kecepatanLari: '', loncatanMaks: '',
      scoutId: null, errorMsg: ''
    };
  }

  // PL07 — Daftar Calon Pemain
  function renderDaftar(container) {
    var utils = window.Spiritz.utils;
    var daftar = window.Spiritz.data.calonPemain.slice();
    var kata = stateDaftar.cari.trim().toLowerCase();
    if (kata) {
      daftar = daftar.filter(function (c) {
        return c.nama.toLowerCase().indexOf(kata) !== -1 ||
          c.timTerakhir.toLowerCase().indexOf(kata) !== -1;
      });
    }

    daftar.sort(function (a, b) {
      if (stateDaftar.urut === 'nama-asc') return a.nama.localeCompare(b.nama, 'id');
      return (b.tanggalDitambahkan || '').localeCompare(a.tanggalDitambahkan || '');
    });

    var total = daftar.length;
    var totalHal = Math.max(1, Math.ceil(total / stateDaftar.perHalaman));
    if (stateDaftar.halaman > totalHal) stateDaftar.halaman = totalHal;
    var mulai = (stateDaftar.halaman - 1) * stateDaftar.perHalaman;
    var potong = daftar.slice(mulai, mulai + stateDaftar.perHalaman);

    var barisHtml = potong.length === 0
      ? '<div class="empty-state"><h3>Calon pemain tidak ditemukan</h3><p>Belum ada calon pemain yang sesuai dengan pencarian Anda.</p></div>'
      : '<div style="display:flex;flex-direction:column;gap:12px">' + potong.map(function (c) {
          var tersedia = c.statusLaporan === 'terkirim';
          return (
            '<article class="card" style="padding:18px 20px;display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap">' +
              '<div class="player-card-head">' +
                '<div class="avatar">' + utils.buatInisial(c.nama) + '</div>' +
                '<div>' +
                  '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">' +
                    '<span class="player-name">' + c.nama + '</span>' +
                    '<span class="badge badge-neutral">' + (c.posisi || 'Posisi belum diisi') + '</span>' +
                    '<span class="badge ' + (tersedia ? 'badge-success' : 'badge-warning') + '">' + (tersedia ? 'Laporan tersedia' : 'Menunggu laporan') + '</span>' +
                  '</div>' +
                  '<div class="player-meta" style="margin-top:4px">Tim Terakhir: <strong>' + c.timTerakhir + '</strong> · Nama Scout: <strong>' + c.namaScout + '</strong></div>' +
                '</div>' +
              '</div>' +
              (tersedia
                ? '<button type="button" class="btn btn-secondary btn-sm" data-pl07-laporan="' + c.id + '">Lihat Laporan</button>'
                : '<span class="helper-text">Ditugaskan ke scout</span>') +
            '</article>'
          );
        }).join('') + '</div>';

    var tombolHal = '';
    for (var i = 1; i <= totalHal; i++) {
      tombolHal += '<button type="button" class="page-btn ' + (i === stateDaftar.halaman ? 'active' : '') + '" data-page="' + i + '">' + i + '</button>';
    }

    container.innerHTML =
      '<div class="page-header">' +
        '<div>' +
          '<h1 class="page-title">Calon Pemain</h1>' +
          '<p class="page-subtitle">Calon pemain yang sudah Anda tambahkan dan tugaskan ke scout, terbaru di atas.</p>' +
        '</div>' +
        '<button type="button" class="btn btn-primary" id="pl07-btn-tambah" data-track="PL07 Tambah Calon Pemain">+ Tambah Calon Pemain</button>' +
      '</div>' +

      '<div class="filter-bar">' +
        '<div class="form-group grow">' +
          '<label class="form-label" for="pl07-cari">Cari nama calon pemain</label>' +
          '<input id="pl07-cari" class="input" type="search" placeholder="Cari nama calon pemain" value="' + stateDaftar.cari.replace(/"/g, '&quot;') + '" />' +
        '</div>' +
        '<div class="form-group" style="min-width:200px">' +
          '<label class="form-label" for="pl07-urut">Urutkan</label>' +
          '<select id="pl07-urut" class="select">' +
            '<option value="terbaru" ' + (stateDaftar.urut === 'terbaru' ? 'selected' : '') + '>Terbaru ditambahkan</option>' +
            '<option value="nama-asc" ' + (stateDaftar.urut === 'nama-asc' ? 'selected' : '') + '>Nama (A–Z)</option>' +
          '</select>' +
        '</div>' +
      '</div>' +

      barisHtml +

      (total > 0 ? (
        '<div class="pagination-bar">' +
          '<div class="pagination-info">Menampilkan ' + (mulai + 1) + '–' + (mulai + potong.length) + ' dari ' + total + ' calon pemain</div>' +
          '<div class="pagination-controls">' +
            '<button type="button" class="page-btn" id="pl07-prev" ' + (stateDaftar.halaman <= 1 ? 'disabled' : '') + '>‹ Sebelumnya</button>' +
            tombolHal +
            '<button type="button" class="page-btn" id="pl07-next" ' + (stateDaftar.halaman >= totalHal ? 'disabled' : '') + '>Berikutnya ›</button>' +
          '</div>' +
        '</div>'
      ) : '');

    document.getElementById('pl07-btn-tambah').addEventListener('click', function () {
      resetForm();
      window.Spiritz.navigate('pl07-tambah');
    });

    document.getElementById('pl07-cari').addEventListener('input', function (e) {
      stateDaftar.cari = e.target.value;
      stateDaftar.halaman = 1;
      renderDaftar(container);
      var f = document.getElementById('pl07-cari');
      if (f) { f.focus(); f.setSelectionRange(f.value.length, f.value.length); }
    });

    document.getElementById('pl07-urut').addEventListener('change', function (e) {
      stateDaftar.urut = e.target.value;
      renderDaftar(container);
    });

    container.querySelectorAll('[data-pl07-laporan]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        window.Spiritz.navigate('pl05-detail', { calonId: btn.getAttribute('data-pl07-laporan') });
      });
    });

    container.querySelectorAll('[data-page]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        stateDaftar.halaman = parseInt(btn.getAttribute('data-page'), 10);
        renderDaftar(container);
      });
    });

    var prevBtn = document.getElementById('pl07-prev');
    if (prevBtn) prevBtn.addEventListener('click', function () {
      if (stateDaftar.halaman > 1) { stateDaftar.halaman -= 1; renderDaftar(container); }
    });
    var nextBtn = document.getElementById('pl07-next');
    if (nextBtn) nextBtn.addEventListener('click', function () {
      if (stateDaftar.halaman < totalHal) { stateDaftar.halaman += 1; renderDaftar(container); }
    });
  }

  // PL07 — Langkah 1: Form Data Calon Pemain Baru
  function renderLangkah1(container) {
    var posisiList = ['Point Guard', 'Shooting Guard', 'Small Forward', 'Power Forward', 'Center'];
    var wajibLengkap = formDraf.nama.trim() !== '' && formDraf.timTerakhir.trim() !== '';

    var tombolPosisi = posisiList.map(function (pos) {
      var aktif = formDraf.posisi === pos;
      return '<button type="button" class="btn btn-sm ' + (aktif ? 'btn-primary' : 'btn-secondary') + '" data-pos="' + pos + '">' + pos + '</button>';
    }).join('');

    container.innerHTML =
      '<div class="page-header">' +
        '<div>' +
          '<h1 class="page-title">Tambah Calon Pemain</h1>' +
          '<p class="page-subtitle">Langkah 1 - Data Calon Pemain Baru</p>' +
        '</div>' +
      '</div>' +

      '<div class="stepper">' +
        '<div class="step-item active"><span class="step-num">1</span><span>Data Calon Pemain</span></div>' +
        '<div class="step-divider"></div>' +
        '<div class="step-item"><span class="step-num">2</span><span>Pilih Scout</span></div>' +
      '</div>' +

      (formDraf.errorMsg ? '<div class="alert alert-error"><span>' + formDraf.errorMsg + '</span></div>' : '') +

      '<div class="card" style="margin-bottom:20px">' +
        '<h2 class="card-title">Data Wajib</h2>' +
        '<p class="card-subtitle">Tombol Lanjut Pilih Scout aktif setelah Nama dan Tim Terakhir terisi.</p>' +
        '<div class="info-grid-2" style="margin-bottom:0">' +
          '<div class="form-group">' +
            '<label class="form-label" for="pl07-nama">Nama <span class="req-star">*</span></label>' +
            '<input id="pl07-nama" class="input" type="text" placeholder="Contoh: Rafi Pratama" value="' + formDraf.nama.replace(/"/g, '&quot;') + '" />' +
          '</div>' +
          '<div class="form-group">' +
            '<label class="form-label" for="pl07-tim">Tim Terakhir (Sekolah / Universitas / Club) <span class="req-star">*</span></label>' +
            '<input id="pl07-tim" class="input" type="text" placeholder="Contoh: SMA Negeri 1 Yogyakarta" value="' + formDraf.timTerakhir.replace(/"/g, '&quot;') + '" />' +
          '</div>' +
        '</div>' +
      '</div>' +

      '<div class="card" style="margin-bottom:20px">' +
        '<h2 class="card-title">Data Pelengkap</h2>' +
        '<p class="card-subtitle">Opsional — bisa dilengkapi oleh scout nanti saat melakukan pemantauan.</p>' +

        '<div class="form-group" style="margin-bottom:16px">' +
          '<label class="form-label">Posisi</label>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap">' + tombolPosisi + '</div>' +
        '</div>' +

        '<div class="form-group" style="margin-bottom:20px">' +
          '<label class="form-label">Jenis Kelamin</label>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
            '<button type="button" class="btn btn-sm ' + (formDraf.jenisKelamin === 'Laki-laki' ? 'btn-primary' : 'btn-secondary') + '" data-jk="Laki-laki">Laki-laki</button>' +
            '<button type="button" class="btn btn-sm ' + (formDraf.jenisKelamin === 'Perempuan' ? 'btn-primary' : 'btn-secondary') + '" data-jk="Perempuan">Perempuan</button>' +
          '</div>' +
        '</div>' +

        '<div class="section-heading">Data Fisik</div>' +
        '<div class="info-grid-3" style="margin-bottom:20px">' +
          '<div class="form-group"><label class="form-label" for="pl07-tinggi">Tinggi Badan</label><div class="input-unit"><input id="pl07-tinggi" type="number" placeholder="185" value="' + formDraf.tinggi + '" /><span>cm</span></div></div>' +
          '<div class="form-group"><label class="form-label" for="pl07-berat">Berat Badan</label><div class="input-unit"><input id="pl07-berat" type="number" placeholder="78" value="' + formDraf.berat + '" /><span>kg</span></div></div>' +
          '<div class="form-group"><label class="form-label" for="pl07-wingspan">Wingspan</label><div class="input-unit"><input id="pl07-wingspan" type="number" placeholder="190" value="' + formDraf.wingspan + '" /><span>cm</span></div></div>' +
        '</div>' +

        '<div class="section-heading">Kemampuan Atletik</div>' +
        '<div class="info-grid-2" style="margin-bottom:0">' +
          '<div class="form-group"><label class="form-label" for="pl07-lari">Kecepatan Lari</label><div class="input-unit"><input id="pl07-lari" type="number" step="0.1" placeholder="4.2" value="' + formDraf.kecepatanLari + '" /><span>detik</span></div></div>' +
          '<div class="form-group"><label class="form-label" for="pl07-loncat">Tinggi Loncatan Maksimal</label><div class="input-unit"><input id="pl07-loncat" type="number" placeholder="70" value="' + formDraf.loncatanMaks + '" /><span>cm</span></div></div>' +
        '</div>' +
      '</div>' +

      '<div style="display:flex;justify-content:flex-end;gap:12px">' +
        '<button type="button" class="btn btn-secondary" id="pl07-batal">Batal</button>' +
        '<button type="button" class="btn btn-primary" id="pl07-lanjut-scout" ' + (wajibLengkap ? '' : 'disabled') + ' data-track="PL07 Lanjut Pilih Scout">Lanjut Pilih Scout</button>' +
      '</div>';

    // Sinkronkan input tanpa kehilangan fokus
    function updateTombolLanjut() {
      var ok = formDraf.nama.trim() !== '' && formDraf.timTerakhir.trim() !== '';
      var btn = document.getElementById('pl07-lanjut-scout');
      if (btn) btn.disabled = !ok;
    }

    document.getElementById('pl07-nama').addEventListener('input', function (e) { formDraf.nama = e.target.value; updateTombolLanjut(); });
    document.getElementById('pl07-tim').addEventListener('input', function (e) { formDraf.timTerakhir = e.target.value; updateTombolLanjut(); });
    document.getElementById('pl07-tinggi').addEventListener('input', function (e) { formDraf.tinggi = e.target.value; });
    document.getElementById('pl07-berat').addEventListener('input', function (e) { formDraf.berat = e.target.value; });
    document.getElementById('pl07-wingspan').addEventListener('input', function (e) { formDraf.wingspan = e.target.value; });
    document.getElementById('pl07-lari').addEventListener('input', function (e) { formDraf.kecepatanLari = e.target.value; });
    document.getElementById('pl07-loncat').addEventListener('input', function (e) { formDraf.loncatanMaks = e.target.value; });

    container.querySelectorAll('[data-pos]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var val = btn.getAttribute('data-pos');
        formDraf.posisi = formDraf.posisi === val ? '' : val;
        renderLangkah1(container);
      });
    });

    container.querySelectorAll('[data-jk]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var val = btn.getAttribute('data-jk');
        formDraf.jenisKelamin = formDraf.jenisKelamin === val ? '' : val;
        renderLangkah1(container);
      });
    });

    document.getElementById('pl07-batal').addEventListener('click', function () {
      window.Spiritz.navigate('pl07-daftar');
    });

    document.getElementById('pl07-lanjut-scout').addEventListener('click', function () {
      if (!formDraf.nama.trim() || !formDraf.timTerakhir.trim()) {
        formDraf.errorMsg = 'Nama dan Tim Terakhir wajib diisi.';
        renderLangkah1(container);
        return;
      }
      formDraf.errorMsg = '';
      stateScout.halaman = 1;
      window.Spiritz.navigate('pl07-scout');
    });
  }

  // PL07 — Langkah 2: Pilih Scout (diurutkan beban kerja terendah)
  function renderLangkah2(container) {
    var daftar = window.Spiritz.data.daftarScout.slice();
    var kata = stateScout.cari.trim().toLowerCase();
    if (kata) {
      daftar = daftar.filter(function (s) { return s.nama.toLowerCase().indexOf(kata) !== -1; });
    }
    daftar.sort(function (a, b) {
      if (stateScout.urut === 'nama-asc') return a.nama.localeCompare(b.nama, 'id');
      return a.bebanKerja - b.bebanKerja || a.nama.localeCompare(b.nama, 'id');
    });

    var total = daftar.length;
    var totalHal = Math.max(1, Math.ceil(total / stateScout.perHalaman));
    if (stateScout.halaman > totalHal) stateScout.halaman = totalHal;
    var mulai = (stateScout.halaman - 1) * stateScout.perHalaman;
    var potong = daftar.slice(mulai, mulai + stateScout.perHalaman);

    var barisHtml = potong.map(function (s) {
      var terpilih = formDraf.scoutId === s.id;
      return (
        '<tr style="cursor:pointer;background:' + (terpilih ? 'var(--primary-soft)' : '') + '" data-pilih-scout="' + s.id + '">' +
          '<td><input type="radio" name="scout_pick" ' + (terpilih ? 'checked' : '') + ' style="accent-color:var(--primary)" /></td>' +
          '<td><strong>' + s.nama + '</strong></td>' +
          '<td><span class="badge ' + (s.bebanKerja <= 2 ? 'badge-success' : 'badge-neutral') + '">' + s.bebanKerja + ' calon pemain</span></td>' +
        '</tr>'
      );
    }).join('');

    var tombolHal = '';
    for (var i = 1; i <= totalHal; i++) {
      tombolHal += '<button type="button" class="page-btn ' + (i === stateScout.halaman ? 'active' : '') + '" data-page="' + i + '">' + i + '</button>';
    }

    container.innerHTML =
      '<div class="page-header">' +
        '<div>' +
          '<h1 class="page-title">Tambah Calon Pemain</h1>' +
          '<p class="page-subtitle">Langkah 2 - Daftar Scout · Calon: <strong>' + formDraf.nama + '</strong> (' + formDraf.timTerakhir + ')</p>' +
        '</div>' +
      '</div>' +

      '<div class="stepper">' +
        '<div class="step-item done"><span class="step-num">✓</span><span>Data Calon Pemain</span></div>' +
        '<div class="step-divider"></div>' +
        '<div class="step-item active"><span class="step-num">2</span><span>Pilih Scout</span></div>' +
      '</div>' +

      '<div class="card" style="margin-bottom:20px">' +
        '<h2 class="card-title">Daftar Scout</h2>' +
        '<p class="card-subtitle">Diurutkan dari beban kerja terendah, supaya penugasan merata.</p>' +

        '<div class="filter-bar">' +
          '<div class="form-group grow">' +
            '<label class="form-label" for="pl07-scout-cari">Cari nama scout</label>' +
            '<input id="pl07-scout-cari" class="input" type="search" placeholder="Cari nama scout" value="' + stateScout.cari.replace(/"/g, '&quot;') + '" />' +
          '</div>' +
          '<div class="form-group" style="min-width:210px">' +
            '<label class="form-label" for="pl07-scout-urut">Urutkan</label>' +
            '<select id="pl07-scout-urut" class="select">' +
              '<option value="beban-asc" ' + (stateScout.urut === 'beban-asc' ? 'selected' : '') + '>Beban kerja terendah</option>' +
              '<option value="nama-asc" ' + (stateScout.urut === 'nama-asc' ? 'selected' : '') + '>Nama (A–Z)</option>' +
            '</select>' +
          '</div>' +
        '</div>' +

        '<div class="table-wrap">' +
          '<table class="data-table">' +
            '<thead><tr><th style="width:44px"></th><th>Nama Scout</th><th>Beban Kerja</th></tr></thead>' +
            '<tbody>' + barisHtml + '</tbody>' +
          '</table>' +
        '</div>' +

        '<div class="pagination-bar">' +
          '<div class="pagination-info">Menampilkan ' + (total === 0 ? 0 : mulai + 1) + '–' + (mulai + potong.length) + ' dari ' + total + ' scout</div>' +
          '<div class="pagination-controls">' +
            '<button type="button" class="page-btn" id="pl07-sc-prev" ' + (stateScout.halaman <= 1 ? 'disabled' : '') + '>‹ Sebelumnya</button>' +
            tombolHal +
            '<button type="button" class="page-btn" id="pl07-sc-next" ' + (stateScout.halaman >= totalHal ? 'disabled' : '') + '>Berikutnya ›</button>' +
          '</div>' +
        '</div>' +
      '</div>' +

      '<div style="display:flex;justify-content:flex-end;gap:12px">' +
        '<button type="button" class="btn btn-secondary" id="pl07-kembali-1">Kembali</button>' +
        '<button type="button" class="btn btn-primary" id="pl07-assign" ' + (formDraf.scoutId ? '' : 'disabled') + ' data-track="PL07 Assign Scout">Assign Scout</button>' +
      '</div>';

    document.getElementById('pl07-scout-cari').addEventListener('input', function (e) {
      stateScout.cari = e.target.value;
      stateScout.halaman = 1;
      renderLangkah2(container);
      var f = document.getElementById('pl07-scout-cari');
      if (f) { f.focus(); f.setSelectionRange(f.value.length, f.value.length); }
    });

    document.getElementById('pl07-scout-urut').addEventListener('change', function (e) {
      stateScout.urut = e.target.value;
      renderLangkah2(container);
    });

    container.querySelectorAll('[data-pilih-scout]').forEach(function (row) {
      row.addEventListener('click', function () {
        formDraf.scoutId = row.getAttribute('data-pilih-scout');
        renderLangkah2(container);
      });
    });

    container.querySelectorAll('[data-page]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        stateScout.halaman = parseInt(btn.getAttribute('data-page'), 10);
        renderLangkah2(container);
      });
    });

    document.getElementById('pl07-sc-prev').addEventListener('click', function () {
      if (stateScout.halaman > 1) { stateScout.halaman -= 1; renderLangkah2(container); }
    });
    document.getElementById('pl07-sc-next').addEventListener('click', function () {
      if (stateScout.halaman < totalHal) { stateScout.halaman += 1; renderLangkah2(container); }
    });

    document.getElementById('pl07-kembali-1').addEventListener('click', function () {
      window.Spiritz.navigate('pl07-tambah');
    });

    document.getElementById('pl07-assign').addEventListener('click', function () {
      var scout = window.Spiritz.data.daftarScout.find(function (s) { return s.id === formDraf.scoutId; });
      if (!scout) return;

      var baru = {
        id: 'c_baru_' + Date.now(),
        nama: formDraf.nama.trim(),
        timTerakhir: formDraf.timTerakhir.trim(),
        posisi: formDraf.posisi || '',
        jenisKelamin: formDraf.jenisKelamin || '',
        tinggi: formDraf.tinggi ? Number(formDraf.tinggi) : null,
        berat: formDraf.berat ? Number(formDraf.berat) : null,
        wingspan: formDraf.wingspan ? Number(formDraf.wingspan) : null,
        kecepatanLari: formDraf.kecepatanLari ? Number(formDraf.kecepatanLari) : null,
        loncatanMaks: formDraf.loncatanMaks ? Number(formDraf.loncatanMaks) : null,
        namaScout: scout.nama,
        statusLaporan: 'belum_dimulai',
        tanggalDitambahkan: new Date().toISOString().slice(0, 10),
        riwayatLaga: [],
        media: [],
        rekomendasi: null
      };

      window.Spiritz.data.calonPemain.unshift(baru);
      scout.bebanKerja += 1;
      calonBaruTersimpan = { calon: baru, scout: scout };
      window.Spiritz.navigate('pl07-sukses');
    });
  }

  // PL07 — Konfirmasi Berhasil Ditugaskan
  function renderSukses(container) {
    var info = calonBaruTersimpan || { calon: { nama: 'Rafi Pratama', timTerakhir: 'SMA Negeri 1 Yogyakarta' }, scout: { nama: 'Fajar Hidayat' } };
    container.innerHTML =
      '<div class="card empty-state" style="max-width:600px;margin:32px auto;border-style:solid">' +
        '<div style="width:64px;height:64px;border-radius:50%;background:var(--success-bg);color:var(--success);font-size:28px;font-weight:700;display:flex;align-items:center;justify-content:center;margin:0 auto 16px">✓</div>' +
        '<h3>Calon pemain berhasil ditugaskan</h3>' +
        '<p><strong>' + info.calon.nama + '</strong> (' + info.calon.timTerakhir + ') telah ditambahkan dan ditugaskan kepada scout <strong>' + info.scout.nama + '</strong>.</p>' +
        '<div style="display:flex;justify-content:center;gap:12px;flex-wrap:wrap">' +
          '<button type="button" class="btn btn-primary" id="pl07-lihat-daftar">Kembali ke Daftar Calon Pemain</button>' +
          '<button type="button" class="btn btn-secondary" id="pl07-tambah-lagi">Tambah Calon Lain</button>' +
        '</div>' +
      '</div>';

    document.getElementById('pl07-lihat-daftar').addEventListener('click', function () {
      window.Spiritz.navigate('pl07-daftar');
    });
    document.getElementById('pl07-tambah-lagi').addEventListener('click', function () {
      resetForm();
      window.Spiritz.navigate('pl07-tambah');
    });
  }

  window.Spiritz.pages.pl07 = {
    render: function (container, route) {
      if (route === 'pl07-tambah') renderLangkah1(container);
      else if (route === 'pl07-scout') renderLangkah2(container);
      else if (route === 'pl07-sukses') renderSukses(container);
      else renderDaftar(container);
    }
  };
})();
