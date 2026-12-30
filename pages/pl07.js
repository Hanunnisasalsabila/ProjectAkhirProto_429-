/* =========================================================
   HALAMAN PL07 — DAFTAR & TAMBAH CALON PEMAIN + PILIH SCOUT
   Mengacu pada board Skeleton & Hi-Fi PL07 (10 layar):
   Daftar 3 kolom (6/hal), Kosong, Gagal Dimuat, Langkah 1 Kosong & Terisi,
   Modal Buang Isian, Langkah 2 Daftar Scout, Gagal Muat Scout,
   Modal Gagal Disimpan, dan Modal Berhasil Ditugaskan.
   ========================================================= */

window.Spiritz = window.Spiritz || {};
window.Spiritz.pages = window.Spiritz.pages || {};

(function () {
  var stateDaftar = { cari: '', urut: 'terbaru', halaman: 1, perHalaman: 6 };
  var stateScout = { cari: '', urut: 'beban-asc', halaman: 1, perHalaman: 6 };

  var formDraf = {
    nama: '',
    timTerakhir: '',
    foto: '',
    posisi: '',
    jenisKelamin: '',
    tinggi: '',
    berat: '',
    wingspan: '',
    kecepatanLari: '',
    loncatanMaks: '',
    scoutId: null,
    errorMsg: '',
    fotoError: ''
  };

  var calonBaruTersimpan = null;

  function resetForm() {
    formDraf = {
      nama: '', timTerakhir: '', foto: '', posisi: '', jenisKelamin: '',
      tinggi: '', berat: '', wingspan: '', kecepatanLari: '', loncatanMaks: '',
      scoutId: null, errorMsg: '', fotoError: ''
    };
  }

  function cekKoneksiUnggah(onOnline, onOffline) {
    if (window.Spiritz.net && typeof window.Spiritz.net.cekKoneksi === 'function') {
      window.Spiritz.net.cekKoneksi(onOnline, onOffline);
      return;
    }
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      onOffline();
      return;
    }
    onOnline();
  }

  function adaIsianDraf() {
    return Boolean(
      formDraf.nama.trim() ||
      formDraf.timTerakhir.trim() ||
      formDraf.foto ||
      formDraf.posisi ||
      formDraf.jenisKelamin ||
      formDraf.tinggi ||
      formDraf.berat ||
      formDraf.wingspan ||
      formDraf.kecepatanLari ||
      formDraf.loncatanMaks
    );
  }

  function renderStepper(langkahAktif) {
    var ui = window.Spiritz.ui;
    var step1Cls = langkahAktif > 1 ? 'done' : 'active';
    var step2Cls = langkahAktif === 2 ? 'active' : '';
    return ui.Card({
      className: 'stepper-card',
      content:
        '<div class="stepper">' +
          '<div class="step-item text-body-small-semibold ' + step1Cls + '">' +
            '<span class="step-num text-caption-semibold">' + (langkahAktif > 1 ? '✓' : '1') + '</span>' +
            '<span>Data Calon Pemain</span>' +
          '</div>' +
          '<div class="step-divider' + (langkahAktif > 1 ? ' is-done' : '') + '"></div>' +
          '<div class="step-item text-body-small-semibold ' + step2Cls + '">' +
            '<span class="step-num text-caption-semibold">2</span>' +
            '<span>Pilih Scout</span>' +
          '</div>' +
        '</div>'
    });
  }

  // PL07 — Layar 1, 2, 3: Daftar Calon Pemain (3 kolom, 6 per halaman)
  function renderDaftar(container, params) {
    var ui = window.Spiritz.ui;
    var gagalDimuat = Boolean(params && (params.error === '1' || params.error === 1 || params.error === true)) || Boolean(window.Spiritz.net && window.Spiritz.net.isOffline());
    var simulasiKosong = Boolean(params && (params.empty === '1' || params.empty === 1 || params.empty === true));

    // Layar 3: Daftar calon pemain gagal dimuat (#pelatih/pl07-daftar?error=1)
    if (gagalDimuat) {
      container.innerHTML =
        '<div class="page-header">' +
          '<div class="page-header-copy">' +
            '<h1 class="page-title text-h3">Calon Pemain</h1>' +
            '<p class="page-subtitle text-body-small">Calon pemain yang sudah ditambahkan dan ditugaskan ke scout.</p>' +
          '</div>' +
        '</div>' +
        ui.Card({
          className: 'error-state-card',
          content:
            '<div class="pl07-state-circle text-h4">!</div>' +
            '<h2 class="card-title text-h4">Daftar calon pemain gagal dimuat</h2>' +
            '<p class="card-subtitle text-body-small">Terjadi kendala saat memuat daftar calon pemain.</p>' +
            ui.Button({
              label: 'Coba lagi',
              variant: 'primary',
              size: 'M',
              id: 'pl07-coba-lagi',
              testId: 'btn-coba-lagi',
              track: 'PL07 Coba Lagi Daftar'
            })
        });

      document.getElementById('pl07-coba-lagi').addEventListener('click', function () {
        window.Spiritz.navigate('pl07-daftar', {}, { replace: true });
      });
      return;
    }

    var semuaCalon = simulasiKosong ? [] : window.Spiritz.data.calonPemain.slice();

    // Layar 2: Daftar calon pemain kosong (#pelatih/pl07-daftar?empty=1 atau data kosong)
    if (semuaCalon.length === 0) {
      container.innerHTML =
        '<div class="page-header">' +
          '<div class="page-header-copy">' +
            '<h1 class="page-title text-h3">Calon Pemain</h1>' +
            '<p class="page-subtitle text-body-small">Calon pemain yang sudah ditambahkan dan ditugaskan ke scout.</p>' +
          '</div>' +
          ui.Button({
            label: '+ Tambah Calon Pemain',
            variant: 'primary',
            size: 'L',
            id: 'pl07-btn-tambah',
            testId: 'btn-tambah-calon',
            track: 'PL07 Tambah Calon Pemain'
          }) +
        '</div>' +
        ui.Card({
          className: 'error-state-card',
          content:
            '<div class="pl07-state-circle text-h4">0</div>' +
            '<h2 class="card-title text-h4">Belum ada calon pemain</h2>' +
            '<p class="card-subtitle text-body-small">Tambahkan calon pemain pertama, lalu tugaskan ke scout.</p>'
        });

      document.getElementById('pl07-btn-tambah').addEventListener('click', function () {
        resetForm();
        window.Spiritz.navigate('pl07-tambah');
      });
      return;
    }

    // Layar 1: Daftar calon pemain 3 kolom (6 per halaman)
    var daftar = semuaCalon;
    var kata = stateDaftar.cari.trim().toLowerCase();
    if (kata) {
      daftar = daftar.filter(function (c) {
        return c.nama.toLowerCase().indexOf(kata) !== -1 ||
          (c.timTerakhir || '').toLowerCase().indexOf(kata) !== -1;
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

    var gridHtml = potong.length === 0
      ? '<div class="empty-state">' +
          '<h3 class="text-h4">Calon pemain tidak ditemukan</h3>' +
          '<p class="text-body-small text-muted">Tidak ada calon pemain yang sesuai dengan kata kunci "' + stateDaftar.cari.trim() + '".</p>' +
          ui.Button({ label: 'Reset Pencarian', variant: 'primary', size: 'M', id: 'pl07-reset-cari', testId: 'btn-reset-pencarian' }) +
        '</div>'
      : '<div class="flex-grid-3">' + potong.map(function (c) {
          var tersedia = c.statusLaporan === 'terkirim';
          return ui.Card({
            tag: 'article',
            clickable: tersedia,
            className: 'player-card player-card-pl01',
            content:
              ui.PlayerAvatar(c, { size: 'banner' }) +
              '<div class="player-card-body">' +
                '<div class="pl07-card-meta">' +
                  '<div class="text-body-semibold">' + c.nama + '</div>' +
                  '<div>' + ui.Chip({ label: c.posisi || 'Posisi belum diisi', variant: 'default' }) + '</div>' +
                  '<div class="text-caption text-muted">Tim Terakhir: <strong class="text-body-small-semibold">' + (c.timTerakhir || '-') + '</strong></div>' +
                  '<div class="text-caption text-muted">Nama Scout: <strong class="text-body-small-semibold">' + (c.namaScout || '-') + '</strong></div>' +
                '</div>' +
                (tersedia
                  ? '<div>' + ui.Chip({ label: 'Laporan tersedia', variant: 'primary' }) + '</div>' +
                    '<div class="pl07-card-action">' +
                      ui.Button({
                        variant: 'secondary',
                        size: 'M',
                        fullWidth: true,
                        className: 'btn-between',
                        testId: 'btn-lihat-laporan-' + c.id,
                        attrs: { 'data-pl07-laporan': c.id },
                        track: 'PL07 Lihat Laporan ' + c.nama,
                        html: '<span>Lihat Laporan</span><span>→</span>'
                      }) +
                    '</div>'
                  : '<span class="pl07-wait-pill text-caption">Menunggu laporan</span>') +
              '</div>'
          });
        }).join('') + '</div>';

    var teksInfo = total === 0
      ? 'Menampilkan 0 calon pemain'
      : 'Menampilkan ' + (mulai + 1) + '–' + (mulai + potong.length) + ' dari ' + total + ' calon pemain';

    container.innerHTML =
      '<div class="page-header">' +
        '<div class="page-header-copy">' +
          '<h1 class="page-title text-h3">Calon Pemain</h1>' +
          '<p class="page-subtitle text-body-small">Calon pemain yang sudah Anda tambahkan dan tugaskan ke scout, terbaru di atas.</p>' +
        '</div>' +
        ui.Button({
          label: '+ Tambah Calon Pemain',
          variant: 'primary',
          size: 'L',
          id: 'pl07-btn-tambah',
          testId: 'btn-tambah-calon',
          track: 'PL07 Tambah Calon Pemain'
        }) +
      '</div>' +

      '<div class="pl07-filter-row">' +
        ui.Input({
          id: 'pl07-cari',
          type: 'search',
          icon: 'search',
          placeholder: 'Cari nama calon pemain',
          value: stateDaftar.cari,
          className: 'search-box-fixed',
          testId: 'input-cari-calon'
        }) +
        ui.Input({
          id: 'pl07-urut',
          label: 'Urutkan',
          inline: true,
          as: 'select',
          options: [
            { value: 'terbaru', label: 'Terbaru ditambahkan' },
            { value: 'nama-asc', label: 'Nama (A–Z)' }
          ],
          value: stateDaftar.urut,
          testId: 'select-urut-calon'
        }) +
      '</div>' +

      gridHtml +

      (total > 0 ? (
        '<div class="pagination-bottom">' +
          ui.Pagination({
            page: stateDaftar.halaman,
            totalPages: totalHal,
            infoText: teksInfo,
            prevId: 'pl07-prev',
            nextId: 'pl07-next'
          }) +
        '</div>'
      ) : '');

    document.getElementById('pl07-btn-tambah').addEventListener('click', function () {
      resetForm();
      window.Spiritz.navigate('pl07-tambah');
    });

    document.getElementById('pl07-cari').addEventListener('input', function (e) {
      stateDaftar.cari = e.target.value;
      stateDaftar.halaman = 1;
      renderDaftar(container, params);
      var f = document.getElementById('pl07-cari');
      if (f) { f.focus(); f.setSelectionRange(f.value.length, f.value.length); }
    });

    document.getElementById('pl07-urut').addEventListener('change', function (e) {
      stateDaftar.urut = e.target.value;
      renderDaftar(container, params);
    });

    var btnResetCari = document.getElementById('pl07-reset-cari');
    if (btnResetCari) {
      btnResetCari.addEventListener('click', function () {
        stateDaftar.cari = '';
        stateDaftar.halaman = 1;
        renderDaftar(container, params);
      });
    }

    container.querySelectorAll('[data-pl07-laporan]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        window.Spiritz.navigate('pl05-detail', { calonId: btn.getAttribute('data-pl07-laporan') });
      });
    });

    container.querySelectorAll('[data-page]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        stateDaftar.halaman = parseInt(btn.getAttribute('data-page'), 10);
        renderDaftar(container, params);
      });
    });

    var prevBtn = document.getElementById('pl07-prev');
    if (prevBtn) prevBtn.addEventListener('click', function () {
      if (stateDaftar.halaman > 1) { stateDaftar.halaman -= 1; renderDaftar(container, params); }
    });
    var nextBtn = document.getElementById('pl07-next');
    if (nextBtn) nextBtn.addEventListener('click', function () {
      if (stateDaftar.halaman < totalHal) { stateDaftar.halaman += 1; renderDaftar(container, params); }
    });
  }

  // Modal Konfirmasi Buang Isian (Layar 6)
  function bukaModalBuangIsian() {
    var ui = window.Spiritz.ui;
    ui.Modal.open({
      onMount: function (box, tutup) {
        box.innerHTML =
          '<div class="pl07-modal-center">' +
            '<h3 class="card-title text-h4">Buang isian?</h3>' +
            '<p class="card-subtitle text-body-small">Data calon pemain yang sudah diisi tidak akan disimpan.</p>' +
            '<div class="pl07-modal-stack">' +
              ui.Button({
                label: 'Lanjut Mengisi',
                variant: 'primary',
                size: 'L',
                fullWidth: true,
                id: 'pl07-lanjut-isi',
                testId: 'btn-lanjut-mengisi'
              }) +
              ui.Button({
                label: 'Buang',
                variant: 'secondary',
                size: 'L',
                fullWidth: true,
                id: 'pl07-buang-isi',
                testId: 'btn-buang-isian',
                track: 'PL07 Buang Isian'
              }) +
            '</div>' +
          '</div>';

        box.querySelector('#pl07-lanjut-isi').addEventListener('click', tutup);
        box.querySelector('#pl07-buang-isi').addEventListener('click', function () {
          tutup();
          resetForm();
          window.Spiritz.navigate('pl07-daftar');
        });
      }
    });
  }

  // PL07 — Layar 4, 5, 6: Langkah 1 — Data Calon Pemain Baru
  function renderLangkah1(container) {
    var ui = window.Spiritz.ui;
    var posisiList = ['Point Guard', 'Shooting Guard', 'Small Forward', 'Power Forward', 'Center'];
    var wajibLengkap = formDraf.nama.trim() !== '' && formDraf.timTerakhir.trim() !== '';

    var radioPosisiHtml = posisiList.map(function (pos) {
      var checked = formDraf.posisi === pos;
      return (
        '<div class="pl07-radio-item">' +
          ui.Radio({
            name: 'pl07_posisi',
            value: pos,
            label: checked ? '<strong>' + pos + '</strong>' : pos,
            checked: checked,
            testId: 'radio-pos-' + pos.toLowerCase().replace(/\s+/g, '-')
          }) +
        '</div>'
      );
    }).join('');

    var radioJkHtml = ['Laki-laki', 'Perempuan'].map(function (jk) {
      var checked = formDraf.jenisKelamin === jk;
      return ui.Radio({
        name: 'pl07_jk',
        value: jk,
        label: checked ? '<strong>' + jk + '</strong>' : jk,
        checked: checked,
        testId: 'radio-jk-' + jk.toLowerCase()
      });
    }).join('');

    var fotoPreviewHtml = formDraf.foto
      ? (formDraf.foto === '__demo__'
          ? '<span class="text-body-small text-muted">Foto</span>'
          : '<img class="pl07-photo-img" src="' + formDraf.foto + '" alt="Foto calon pemain" />')
      : ui.icon('user', 36);

    container.innerHTML =
      '<div class="page-header">' +
        '<div class="page-header-copy">' +
          '<h1 class="page-title text-h3">Tambah Calon Pemain</h1>' +
          '<p class="page-subtitle text-body-small">Langkah 1 - Data Calon Pemain Baru</p>' +
        '</div>' +
      '</div>' +

      renderStepper(1) +

      (formDraf.errorMsg ? ui.Banner({ message: formDraf.errorMsg, variant: 'error' }) : '') +

      ui.Card({
        title: 'Data Wajib',
        subtitle: 'Tombol Lanjut Pilih Scout aktif setelah Nama dan Tim Terakhir terisi.',
        content:
          '<div class="flex-grid-2">' +
            ui.Input({
              id: 'pl07-nama',
              label: 'Nama',
              required: true,
              placeholder: 'Nama calon pemain',
              value: formDraf.nama,
              testId: 'input-nama-calon'
            }) +
            ui.Input({
              id: 'pl07-tim',
              label: 'Tim Terakhir (Sekolah / Universitas / Club)',
              required: true,
              placeholder: 'Nama sekolah, universitas, atau club',
              value: formDraf.timTerakhir,
              testId: 'input-tim-terakhir'
            }) +
          '</div>'
      }) +

      ui.Card({
        content:
          '<div class="card-header-block">' +
            '<h2 class="card-title text-h4">Data Pelengkap <span class="text-body-small text-muted">(opsional, bisa dilengkapi scout nanti)</span></h2>' +
          '</div>' +
          '<div class="pl07-pelengkap-grid">' +
            '<div class="pl07-pelengkap-col">' +
              '<div class="text-body-small-semibold">Identitas Calon Pemain</div>' +
              '<div class="pl07-photo-block">' +
                '<div class="text-caption-semibold text-muted">Foto</div>' +
                '<div class="pl07-photo-circle">' + fotoPreviewHtml + '</div>' +
                ui.Button({
                  as: 'label',
                  variant: 'secondary',
                  size: 'S',
                  testId: 'btn-unggah-foto',
                  html: (formDraf.foto ? 'Ganti Foto' : 'Unggah Foto') + '<input id="pl07-foto-input" type="file" accept="image/*" hidden />'
                }) +
                (formDraf.fotoError ? '<span class="error-text text-caption">' + formDraf.fotoError + '</span>' : '') +
              '</div>' +
              '<div class="form-group">' +
                '<div class="text-caption-semibold text-muted">Posisi</div>' +
                '<div class="pl07-radio-grid">' + radioPosisiHtml + '</div>' +
              '</div>' +
              '<div class="form-group">' +
                '<div class="text-caption-semibold text-muted">Jenis Kelamin</div>' +
                '<div class="flex-row-wrap">' + radioJkHtml + '</div>' +
              '</div>' +
            '</div>' +

            '<div class="pl07-pelengkap-col">' +
              '<div class="text-body-small-semibold">Data Fisik</div>' +
              ui.Input({ id: 'pl07-tinggi', label: 'Tinggi Badan', as: 'unit', unit: 'cm', value: formDraf.tinggi, testId: 'input-tinggi' }) +
              ui.Input({ id: 'pl07-berat', label: 'Berat Badan', as: 'unit', unit: 'kg', value: formDraf.berat, testId: 'input-berat' }) +
              ui.Input({ id: 'pl07-wingspan', label: 'Wingspan', as: 'unit', unit: 'cm', value: formDraf.wingspan, testId: 'input-wingspan' }) +
            '</div>' +

            '<div class="pl07-pelengkap-col">' +
              '<div class="text-body-small-semibold">Kemampuan Atletik</div>' +
              ui.Input({ id: 'pl07-lari', label: 'Kecepatan Lari', as: 'unit', unit: 'detik', step: '0.1', value: formDraf.kecepatanLari, testId: 'input-kecepatan' }) +
              ui.Input({ id: 'pl07-loncat', label: 'Tinggi Loncatan Maksimal', as: 'unit', unit: 'cm', value: formDraf.loncatanMaks, testId: 'input-loncatan' }) +
            '</div>' +
          '</div>'
      }) +

      '<div class="flex-between">' +
        ui.Button({ label: 'Batal', variant: 'secondary', size: 'L', id: 'pl07-batal', testId: 'btn-batal' }) +
        ui.Button({
          label: 'Lanjut Pilih Scout',
          variant: 'primary',
          size: 'L',
          id: 'pl07-lanjut-scout',
          testId: 'btn-lanjut-scout',
          disabled: !wajibLengkap,
          track: 'PL07 Lanjut Pilih Scout'
        }) +
      '</div>';

    function updateTombolLanjut() {
      var ok = formDraf.nama.trim() !== '' && formDraf.timTerakhir.trim() !== '';
      var btn = document.getElementById('pl07-lanjut-scout');
      if (btn) {
        btn.disabled = !ok;
        btn.classList.toggle('is-disabled', !ok);
      }
    }

    document.getElementById('pl07-nama').addEventListener('input', function (e) { formDraf.nama = e.target.value; updateTombolLanjut(); });
    document.getElementById('pl07-tim').addEventListener('input', function (e) { formDraf.timTerakhir = e.target.value; updateTombolLanjut(); });
    document.getElementById('pl07-tinggi').addEventListener('input', function (e) { formDraf.tinggi = e.target.value; });
    document.getElementById('pl07-berat').addEventListener('input', function (e) { formDraf.berat = e.target.value; });
    document.getElementById('pl07-wingspan').addEventListener('input', function (e) { formDraf.wingspan = e.target.value; });
    document.getElementById('pl07-lari').addEventListener('input', function (e) { formDraf.kecepatanLari = e.target.value; });
    document.getElementById('pl07-loncat').addEventListener('input', function (e) { formDraf.loncatanMaks = e.target.value; });

    var fotoInput = document.getElementById('pl07-foto-input');
    if (fotoInput) {
      fotoInput.addEventListener('change', function (e) {
        var file = e.target.files && e.target.files[0];
        if (!file) return;
        e.target.value = '';
        cekKoneksiUnggah(function () {
          if (file.size > 2 * 1024 * 1024) {
            formDraf.fotoError = file.name + ' gagal diunggah karena ukuran file terlalu besar (maks. 2 MB). Pilih foto yang lebih kecil, lalu unggah ulang.';
            renderLangkah1(container);
            return;
          }
          formDraf.fotoError = '';
          if (typeof FileReader !== 'undefined') {
            var reader = new FileReader();
            reader.onload = function (ev) {
              formDraf.foto = ev.target.result || '__demo__';
              renderLangkah1(container);
            };
            reader.readAsDataURL(file);
          } else {
            formDraf.foto = '__demo__';
            renderLangkah1(container);
          }
        }, function () {
          formDraf.fotoError = file.name + ' gagal diunggah karena koneksi terputus. Periksa koneksi, lalu unggah ulang.';
          renderLangkah1(container);
        });
      });
    }

    container.querySelectorAll('input[name="pl07_posisi"]').forEach(function (radio) {
      radio.addEventListener('change', function (e) {
        formDraf.posisi = e.target.value;
        renderLangkah1(container);
      });
    });

    container.querySelectorAll('input[name="pl07_jk"]').forEach(function (radio) {
      radio.addEventListener('change', function (e) {
        formDraf.jenisKelamin = e.target.value;
        renderLangkah1(container);
      });
    });

    document.getElementById('pl07-batal').addEventListener('click', function () {
      if (adaIsianDraf()) {
        bukaModalBuangIsian();
      } else {
        window.Spiritz.navigate('pl07-daftar');
      }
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

  // Modal Berhasil Ditugaskan (Layar 10)
  function bukaModalBerhasilDitugaskan(info) {
    var ui = window.Spiritz.ui;
    ui.Modal.open({
      closable: false,
      onMount: function (box, tutup) {
        box.innerHTML =
          '<div class="pl07-modal-center">' +
            '<button type="button" class="pl07-modal-close text-h5" id="pl07-modal-tutup" data-testid="btn-tutup-sukses" aria-label="Tutup">✕</button>' +
            '<div class="success-icon-light text-h4">✓</div>' +
            '<div class="flex-col-sm">' +
              '<h3 class="card-title text-h4">Berhasil Ditugaskan</h3>' +
              '<p class="card-subtitle text-body-small">' + info.calon.nama + ' ditugaskan ke ' + info.scout.nama + '.</p>' +
            '</div>' +
            '<div class="pl07-modal-stack">' +
              ui.Button({
                label: 'Lihat Daftar Calon Pemain',
                variant: 'primary',
                size: 'L',
                fullWidth: true,
                id: 'pl07-lihat-daftar',
                testId: 'btn-lihat-daftar-calon'
              }) +
              ui.Button({
                label: 'Tambah Calon Pemain Lagi',
                variant: 'secondary',
                size: 'L',
                fullWidth: true,
                id: 'pl07-tambah-lagi',
                testId: 'btn-tambah-calon-lagi'
              }) +
            '</div>' +
          '</div>';

        function keDaftar() {
          tutup();
          resetForm();
          window.Spiritz.navigate('pl07-daftar');
        }

        box.querySelector('#pl07-modal-tutup').addEventListener('click', keDaftar);
        box.querySelector('#pl07-lihat-daftar').addEventListener('click', keDaftar);
        box.querySelector('#pl07-tambah-lagi').addEventListener('click', function () {
          tutup();
          resetForm();
          window.Spiritz.navigate('pl07-tambah');
        });
      }
    });
  }

  // Simpan calon pemain & tugaskan ke scout (dipakai oleh Assign Scout & Coba Lagi modal gagal simpan)
  function simpanPenugasanScout(scout) {
    var baru = {
      id: 'c_baru_' + Date.now(),
      nama: formDraf.nama.trim(),
      foto: formDraf.foto && formDraf.foto !== '__demo__' ? formDraf.foto : '',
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
    if (window.Spiritz.storage) window.Spiritz.storage.save();
    calonBaruTersimpan = { calon: baru, scout: scout };
    bukaModalBerhasilDitugaskan(calonBaruTersimpan);
  }

  // Modal Gagal Menyimpan (Layar 7 — aktif saat ?saveError=1)
  function bukaModalGagalSimpan(scout) {
    var ui = window.Spiritz.ui;
    ui.Modal.open({
      onMount: function (box, tutup) {
        box.innerHTML =
          '<div class="pl07-modal-center">' +
            '<div class="pl07-state-circle text-h4">!</div>' +
            '<h3 class="card-title text-h4">Data calon pemain gagal disimpan</h3>' +
            ui.Button({
              label: 'Coba Lagi',
              variant: 'primary',
              size: 'M',
              id: 'pl07-simpan-coba-lagi',
              testId: 'btn-coba-lagi-simpan'
            }) +
          '</div>';

        box.querySelector('#pl07-simpan-coba-lagi').addEventListener('click', function () {
          tutup();
          cekKoneksiUnggah(function () {
            simpanPenugasanScout(scout);
          }, function () {
            bukaModalGagalSimpan(scout);
          });
        });
      }
    });
  }

  // PL07 — Layar 7, 8, 9, 10: Langkah 2 — Pilih Scout (beban kerja terendah)
  function renderLangkah2(container, params) {
    var ui = window.Spiritz.ui;
    var gagalMuatScout = Boolean(params && (params.error === '1' || params.error === 1 || params.error === true)) || Boolean(window.Spiritz.net && window.Spiritz.net.isOffline());
    var simulasiGagalSimpan = Boolean(params && (params.saveError === '1' || params.saveError === 1 || params.saveError === true));

    // Layar 9: Data scout gagal dimuat (#pelatih/pl07-scout?error=1)
    if (gagalMuatScout) {
      container.innerHTML =
        '<div class="page-header">' +
          '<div class="page-header-copy">' +
            '<h1 class="page-title text-h3">Tambah Calon Pemain</h1>' +
            '<p class="page-subtitle text-body-small">Langkah 2 - Daftar Scout</p>' +
          '</div>' +
        '</div>' +
        renderStepper(2) +
        '<div class="pl07-scout-shell">' +
          ui.Card({
            className: 'error-state-card',
            content:
              '<div class="pl07-state-circle text-h4">!</div>' +
              '<h2 class="card-title text-h4">Data scout gagal dimuat</h2>' +
              '<p class="card-subtitle text-body-small">Terjadi kendala saat memuat daftar scout.</p>' +
              ui.Button({
                label: 'Coba lagi',
                variant: 'primary',
                size: 'M',
                id: 'pl07-scout-coba-lagi',
                testId: 'btn-coba-lagi',
                track: 'PL07 Coba Lagi Scout'
              })
          }) +
        '</div>';

      document.getElementById('pl07-scout-coba-lagi').addEventListener('click', function () {
        window.Spiritz.navigate('pl07-scout', {}, { replace: true });
      });
      return;
    }

    var semuaScout = window.Spiritz.data.daftarScout.slice();
    if (!formDraf.scoutId && semuaScout.length > 0) {
      var urutBeban = semuaScout.slice().sort(function (a, b) {
        return a.bebanKerja - b.bebanKerja || a.nama.localeCompare(b.nama, 'id');
      });
      formDraf.scoutId = urutBeban[0].id;
    }

    var daftar = semuaScout;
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

    var listScoutHtml = potong.length === 0
      ? '<div class="empty-state">' +
          '<h3 class="text-h4">Scout tidak ditemukan</h3>' +
          '<p class="text-body-small text-muted">Tidak ada scout dengan nama "' + stateScout.cari.trim() + '".</p>' +
        '</div>'
      : '<div class="pl07-scout-list">' + potong.map(function (s) {
          var terpilih = formDraf.scoutId === s.id;
          return (
            '<button type="button" class="pl07-scout-row' + (terpilih ? ' is-selected' : '') + '" data-pilih-scout="' + s.id + '" data-testid="row-scout-' + s.id + '">' +
              '<span class="flex-row">' +
                '<input type="radio" class="choice-input" name="scout_pick" tabindex="-1"' + (terpilih ? ' checked' : '') + ' />' +
                '<span class="text-body-small-semibold">' + s.nama + '</span>' +
              '</span>' +
              '<span class="text-body-small text-muted tabular-nums"><strong class="text-body-small-semibold">' + s.bebanKerja + '</strong> calon pemain</span>' +
            '</button>'
          );
        }).join('') + '</div>';

    container.innerHTML =
      '<div class="page-header">' +
        '<div class="page-header-copy">' +
          '<h1 class="page-title text-h3">Tambah Calon Pemain</h1>' +
          '<p class="page-subtitle text-body-small">Langkah 2 - Daftar Scout</p>' +
        '</div>' +
      '</div>' +

      renderStepper(2) +

      '<div class="pl07-scout-shell">' +
        ui.Card({
          title: 'Daftar Scout',
          subtitle: 'Diurutkan dari beban kerja terendah, supaya penugasan merata.',
          content:
            '<div class="pl07-filter-row">' +
              ui.Input({
                id: 'pl07-scout-cari',
                type: 'search',
                icon: 'search',
                placeholder: 'Cari nama scout',
                value: stateScout.cari,
                className: 'search-box-fixed',
                testId: 'input-cari-scout'
              }) +
              ui.Input({
                id: 'pl07-scout-urut',
                label: 'Urutkan',
                inline: true,
                as: 'select',
                options: [
                  { value: 'beban-asc', label: 'Beban kerja terendah' },
                  { value: 'nama-asc', label: 'Nama (A–Z)' }
                ],
                value: stateScout.urut,
                testId: 'select-urut-scout'
              }) +
            '</div>' +

            '<div class="pl07-scout-head text-caption-semibold text-muted">' +
              '<span>Nama Scout</span>' +
              '<span>Beban Kerja</span>' +
            '</div>' +

            listScoutHtml +

            (total > 0 ? ui.Pagination({
              page: stateScout.halaman,
              totalPages: totalHal,
              infoText: 'Menampilkan ' + (mulai + 1) + '–' + (mulai + potong.length) + ' dari ' + total + ' scout',
              prevId: 'pl07-sc-prev',
              nextId: 'pl07-sc-next'
            }) : '')
        }) +

        '<div class="flex-between">' +
          ui.Button({ label: 'Kembali', variant: 'secondary', size: 'L', id: 'pl07-kembali-1', testId: 'btn-kembali-langkah1' }) +
          ui.Button({
            label: 'Assign Scout',
            variant: 'primary',
            size: 'L',
            id: 'pl07-assign',
            testId: 'btn-assign-scout',
            disabled: !formDraf.scoutId,
            track: 'PL07 Assign Scout'
          }) +
        '</div>' +
      '</div>';

    document.getElementById('pl07-scout-cari').addEventListener('input', function (e) {
      stateScout.cari = e.target.value;
      stateScout.halaman = 1;
      renderLangkah2(container, params);
      var f = document.getElementById('pl07-scout-cari');
      if (f) { f.focus(); f.setSelectionRange(f.value.length, f.value.length); }
    });

    document.getElementById('pl07-scout-urut').addEventListener('change', function (e) {
      stateScout.urut = e.target.value;
      renderLangkah2(container, params);
    });

    container.querySelectorAll('[data-pilih-scout]').forEach(function (row) {
      row.addEventListener('click', function () {
        formDraf.scoutId = row.getAttribute('data-pilih-scout');
        renderLangkah2(container, params);
      });
    });

    container.querySelectorAll('[data-page]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        stateScout.halaman = parseInt(btn.getAttribute('data-page'), 10);
        renderLangkah2(container, params);
      });
    });

    var prevBtn = document.getElementById('pl07-sc-prev');
    if (prevBtn) prevBtn.addEventListener('click', function () {
      if (stateScout.halaman > 1) { stateScout.halaman -= 1; renderLangkah2(container, params); }
    });
    var nextBtn = document.getElementById('pl07-sc-next');
    if (nextBtn) nextBtn.addEventListener('click', function () {
      if (stateScout.halaman < totalHal) { stateScout.halaman += 1; renderLangkah2(container, params); }
    });

    document.getElementById('pl07-kembali-1').addEventListener('click', function () {
      window.Spiritz.navigate('pl07-tambah');
    });

    document.getElementById('pl07-assign').addEventListener('click', function () {
      var scout = window.Spiritz.data.daftarScout.find(function (s) { return s.id === formDraf.scoutId; });
      if (!scout) return;

      if (simulasiGagalSimpan) {
        bukaModalGagalSimpan(scout);
        return;
      }
      cekKoneksiUnggah(function () {
        simpanPenugasanScout(scout);
      }, function () {
        bukaModalGagalSimpan(scout);
      });
    });
  }

  // Fallback jika route #pelatih/pl07-sukses diakses langsung
  function renderSukses(container) {
    var info = calonBaruTersimpan || { calon: { nama: 'Rafi Pratama', timTerakhir: 'SMA Negeri 1 Yogyakarta' }, scout: { nama: 'Fajar Hidayat' } };
    renderLangkah2(container, {});
    bukaModalBerhasilDitugaskan(info);
  }

  window.Spiritz.pages.pl07 = {
    render: function (container, route, params) {
      if (route === 'pl07-tambah') renderLangkah1(container, params);
      else if (route === 'pl07-scout') renderLangkah2(container, params);
      else if (route === 'pl07-sukses') renderSukses(container);
      else renderDaftar(container, params);
    }
  };
})();
