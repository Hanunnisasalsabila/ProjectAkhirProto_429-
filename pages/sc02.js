/* =========================================================
   HALAMAN SC02 — DAFTAR TUGAS PANTAUAN & PROFIL CALON PEMAIN
   Mengacu pada board Skeleton SC02 (Filter Status, Pencarian,
   Profil Calon dengan aksi sesuai status laporan)
   ========================================================= */

window.Spiritz = window.Spiritz || {};
window.Spiritz.pages = window.Spiritz.pages || {};

(function () {
  var state = {
    cari: '',
    status: 'Semua',
    urut: 'terbaru',
    halaman: 1,
    perHalaman: 6
  };

  function labelStatus(kode) {
    if (kode === 'terkirim') return { teks: 'Laporan Terkirim', cls: 'badge-success' };
    if (kode === 'draf') return { teks: 'Draf', cls: 'badge-warning' };
    return { teks: 'Belum Dimulai', cls: 'badge-neutral' };
  }

  // SC02 — Daftar Tugas Pantauan Calon Pemain
  function renderDaftar(container) {
    var utils = window.Spiritz.utils;
    var daftar = window.Spiritz.data.calonPemain.slice();
    var kata = state.cari.trim().toLowerCase();

    if (kata) {
      daftar = daftar.filter(function (c) {
        return c.nama.toLowerCase().indexOf(kata) !== -1 ||
          c.timTerakhir.toLowerCase().indexOf(kata) !== -1;
      });
    }
    if (state.status !== 'Semua') {
      daftar = daftar.filter(function (c) { return c.statusLaporan === state.status; });
    }

    daftar.sort(function (a, b) {
      if (state.urut === 'nama-asc') return a.nama.localeCompare(b.nama, 'id');
      return (b.tanggalDitambahkan || '').localeCompare(a.tanggalDitambahkan || '');
    });

    var total = daftar.length;
    var totalHal = Math.max(1, Math.ceil(total / state.perHalaman));
    if (state.halaman > totalHal) state.halaman = totalHal;
    var mulai = (state.halaman - 1) * state.perHalaman;
    var potong = daftar.slice(mulai, mulai + state.perHalaman);

    var daftarHtml = '';
    if (potong.length === 0) {
      daftarHtml =
        '<div class="empty-state">' +
          '<h3>Tidak ada tugas pantauan yang cocok</h3>' +
          '<p>Ubah kata kunci pencarian atau filter status untuk melihat calon pemain lain.</p>' +
          '<button type="button" class="btn btn-secondary" id="sc02-reset">Atur Ulang Filter</button>' +
        '</div>';
    } else {
      daftarHtml = '<div style="display:flex;flex-direction:column;gap:12px">' + potong.map(function (c) {
        var st = labelStatus(c.statusLaporan);
        return (
          '<article class="card" style="padding:18px 20px;display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap">' +
            '<div class="player-card-head">' +
              '<div class="avatar">' + utils.buatInisial(c.nama) + '</div>' +
              '<div>' +
                '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">' +
                  '<span class="player-name">' + c.nama + '</span>' +
                  '<span class="badge ' + st.cls + '">' + st.teks + '</span>' +
                '</div>' +
                '<div class="player-meta" style="margin-top:4px">' + c.timTerakhir + ' · Posisi: ' + (c.posisi || 'Belum diisi') + '</div>' +
              '</div>' +
            '</div>' +
            '<button type="button" class="btn btn-primary btn-sm" data-sc02-profil="' + c.id + '" data-track="SC02 Lihat Profil ' + c.nama + '">Lihat Profil</button>' +
          '</article>'
        );
      }).join('') + '</div>';
    }

    var tombolHal = '';
    for (var i = 1; i <= totalHal; i++) {
      tombolHal += '<button type="button" class="page-btn ' + (i === state.halaman ? 'active' : '') + '" data-page="' + i + '">' + i + '</button>';
    }

    container.innerHTML =
      '<div class="page-header">' +
        '<div>' +
          '<h1 class="page-title">Daftar Tugas Pantauan Calon Pemain</h1>' +
          '<p class="page-subtitle">Calon pemain yang ditugaskan kepada Anda, terbaru di atas.</p>' +
        '</div>' +
      '</div>' +

      '<div class="filter-bar">' +
        '<div class="form-group grow">' +
          '<label class="form-label" for="sc02-cari">Cari nama calon pemain</label>' +
          '<input id="sc02-cari" class="input" type="search" placeholder="Cari nama calon pemain" value="' + state.cari.replace(/"/g, '&quot;') + '" />' +
        '</div>' +
        '<div class="form-group" style="min-width:190px">' +
          '<label class="form-label" for="sc02-status">Status</label>' +
          '<select id="sc02-status" class="select">' +
            '<option value="Semua" ' + (state.status === 'Semua' ? 'selected' : '') + '>Semua Status</option>' +
            '<option value="belum_dimulai" ' + (state.status === 'belum_dimulai' ? 'selected' : '') + '>Belum Dimulai</option>' +
            '<option value="draf" ' + (state.status === 'draf' ? 'selected' : '') + '>Draf</option>' +
            '<option value="terkirim" ' + (state.status === 'terkirim' ? 'selected' : '') + '>Laporan Terkirim</option>' +
          '</select>' +
        '</div>' +
        '<div class="form-group" style="min-width:190px">' +
          '<label class="form-label" for="sc02-urut">Urutkan</label>' +
          '<select id="sc02-urut" class="select">' +
            '<option value="terbaru" ' + (state.urut === 'terbaru' ? 'selected' : '') + '>Terbaru ditugaskan</option>' +
            '<option value="nama-asc" ' + (state.urut === 'nama-asc' ? 'selected' : '') + '>Nama (A–Z)</option>' +
          '</select>' +
        '</div>' +
      '</div>' +

      daftarHtml +

      (total > 0 ? (
        '<div class="pagination-bar">' +
          '<div class="pagination-info">Menampilkan ' + (mulai + 1) + '–' + (mulai + potong.length) + ' dari ' + total + ' calon pemain</div>' +
          '<div class="pagination-controls">' +
            '<button type="button" class="page-btn" id="sc02-prev" ' + (state.halaman <= 1 ? 'disabled' : '') + '>‹ Sebelumnya</button>' +
            tombolHal +
            '<button type="button" class="page-btn" id="sc02-next" ' + (state.halaman >= totalHal ? 'disabled' : '') + '>Berikutnya ›</button>' +
          '</div>' +
        '</div>'
      ) : '');

    document.getElementById('sc02-cari').addEventListener('input', function (e) {
      state.cari = e.target.value;
      state.halaman = 1;
      renderDaftar(container);
      var f = document.getElementById('sc02-cari');
      if (f) { f.focus(); f.setSelectionRange(f.value.length, f.value.length); }
    });

    document.getElementById('sc02-status').addEventListener('change', function (e) {
      state.status = e.target.value;
      state.halaman = 1;
      renderDaftar(container);
    });

    document.getElementById('sc02-urut').addEventListener('change', function (e) {
      state.urut = e.target.value;
      renderDaftar(container);
    });

    var btnReset = document.getElementById('sc02-reset');
    if (btnReset) btnReset.addEventListener('click', function () {
      state.cari = ''; state.status = 'Semua'; state.halaman = 1;
      renderDaftar(container);
    });

    container.querySelectorAll('[data-sc02-profil]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        window.Spiritz.navigate('sc02-profil', { calonId: btn.getAttribute('data-sc02-profil') });
      });
    });

    container.querySelectorAll('[data-page]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.halaman = parseInt(btn.getAttribute('data-page'), 10);
        renderDaftar(container);
      });
    });

    var prevBtn = document.getElementById('sc02-prev');
    if (prevBtn) prevBtn.addEventListener('click', function () {
      if (state.halaman > 1) { state.halaman -= 1; renderDaftar(container); }
    });
    var nextBtn = document.getElementById('sc02-next');
    if (nextBtn) nextBtn.addEventListener('click', function () {
      if (state.halaman < totalHal) { state.halaman += 1; renderDaftar(container); }
    });
  }

  // SC02 — Profil Calon Pemain
  function renderProfil(container, params) {
    var utils = window.Spiritz.utils;
    var calon = window.Spiritz.data.calonPemain.find(function (c) {
      return c.id === (params && params.calonId);
    }) || window.Spiritz.data.calonPemain[0];

    var bannerHtml = '';
    var ctaHtml = '';

    if (calon.statusLaporan === 'terkirim') {
      bannerHtml = calon.rekomendasi
        ? '<div class="alert alert-success"><span>Laporan dan rekomendasi (Grade ' + calon.rekomendasi.grade + ') sudah dikirim ke pelatih.</span></div>'
        : '<div class="alert alert-info"><span>Laporan sudah dikirim ke pelatih. Rekomendasi belum diberikan.</span></div>';

      ctaHtml =
        '<div style="display:flex;gap:10px;flex-wrap:wrap">' +
          '<button type="button" class="btn btn-primary" id="sc02-ke-rekom" data-track="SC02 Beri Rekomendasi">' +
            (calon.rekomendasi ? 'Lihat Rekomendasi' : 'Beri Rekomendasi') +
          '</button>' +
          '<button type="button" class="btn btn-secondary" id="sc02-ke-banding">Bandingkan dengan Pemain Tim</button>' +
        '</div>';
    } else {
      var teksTombol = calon.statusLaporan === 'draf' ? 'Lanjutkan Laporan' : 'Mulai Membuat Laporan';
      ctaHtml =
        '<div style="text-align:right">' +
          '<button type="button" class="btn btn-primary" id="sc02-ke-sc01" data-track="SC02 ' + teksTombol + '">' + teksTombol + '</button>' +
          '<div class="helper-text" style="margin-top:6px">Isian tersimpan otomatis, bisa dilanjutkan kapan saja.</div>' +
        '</div>';
    }

    container.innerHTML =
      '<button type="button" class="page-back" id="sc02-kembali">‹ Kembali ke Daftar</button>' +
      bannerHtml +

      '<div class="card" style="margin-bottom:20px">' +
        '<div class="page-header" style="margin-bottom:0">' +
          '<div class="player-card-head">' +
            '<div class="avatar avatar-lg">' + utils.buatInisial(calon.nama) + '</div>' +
            '<div>' +
              '<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">' +
                '<h1 class="page-title" style="font-size:24px">' + calon.nama + '</h1>' +
                '<span class="badge badge-primary">' + (calon.posisi || 'Posisi belum diisi') + '</span>' +
              '</div>' +
              '<p class="page-subtitle">Tim Terakhir: <strong>' + calon.timTerakhir + '</strong> · Jenis Kelamin: ' + (calon.jenisKelamin || 'Belum diisi') + '</p>' +
            '</div>' +
          '</div>' +
          ctaHtml +
        '</div>' +
      '</div>' +

      '<div class="info-grid-2">' +
        '<div class="card">' +
          '<div class="section-heading">Data Fisik</div>' +
          '<div class="kv-row"><span class="kv-key">Tinggi Badan</span><span class="kv-val">' + (calon.tinggi ? calon.tinggi + ' cm' : '<span style="color:var(--text-muted)">Belum diisi</span>') + '</span></div>' +
          '<div class="kv-row"><span class="kv-key">Berat Badan</span><span class="kv-val">' + (calon.berat ? calon.berat + ' kg' : '<span style="color:var(--text-muted)">Belum diisi</span>') + '</span></div>' +
          '<div class="kv-row"><span class="kv-key">Wingspan</span><span class="kv-val">' + (calon.wingspan ? calon.wingspan + ' cm' : '<span style="color:var(--text-muted)">Belum diisi</span>') + '</span></div>' +
        '</div>' +
        '<div class="card">' +
          '<div class="section-heading">Kemampuan Atletik</div>' +
          '<div class="kv-row"><span class="kv-key">Kecepatan Lari</span><span class="kv-val">' + (calon.kecepatanLari ? utils.formatAngka(calon.kecepatanLari, 1) + ' detik' : '<span style="color:var(--text-muted)">Belum dites</span>') + '</span></div>' +
          '<div class="kv-row"><span class="kv-key">Tinggi Loncatan Maksimal</span><span class="kv-val">' + (calon.loncatanMaks ? calon.loncatanMaks + ' cm' : '<span style="color:var(--text-muted)">Belum dites</span>') + '</span></div>' +
        '</div>' +
      '</div>';

    document.getElementById('sc02-kembali').addEventListener('click', function () {
      window.Spiritz.navigate('sc02-daftar');
    });

    var btnSc01 = document.getElementById('sc02-ke-sc01');
    if (btnSc01) {
      btnSc01.addEventListener('click', function () {
        if (calon.statusLaporan === 'belum_dimulai') calon.statusLaporan = 'draf';
        window.Spiritz.navigate('sc01-laporan', { calonId: calon.id, tab: 'profil' });
      });
    }

    var btnRekom = document.getElementById('sc02-ke-rekom');
    if (btnRekom) {
      btnRekom.addEventListener('click', function () {
        window.Spiritz.navigate('sc04-form', { calonId: calon.id });
      });
    }

    var btnBanding = document.getElementById('sc02-ke-banding');
    if (btnBanding) {
      btnBanding.addEventListener('click', function () {
        window.Spiritz.navigate('sc03-pilih-tim', { calonId: calon.id });
      });
    }
  }

  window.Spiritz.pages.sc02 = {
    renderDaftar: renderDaftar,
    renderProfil: renderProfil
  };
})();
