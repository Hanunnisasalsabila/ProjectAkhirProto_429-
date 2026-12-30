/* =========================================================
   HALAMAN SC01 — BUAT & KIRIM LAPORAN CALON PEMAIN (3 TAB)
   Mengacu pada seluruh board Skeleton & Hi-Fi SC01 (25 layar):
   - Header + Tab Underline (Profil, Statistik, Foto dan Video)
   - Tab Profil (kosong, terisi, validasi real-time, mode Perbaiki + Batalkan/Simpan Perbaikan)
   - Tab Statistik (Per Pertandingan kosong/terisi, Catat Pertandingan, Statistik Umum 6+3 tile)
   - Tab Foto dan Video (kosong, daftar file + filter + paginasi + Hapus modal, gagal koneksi/ukuran)
   - Periksa Laporan (belum lengkap, sebagian lengkap, lengkap, banner Perbaikan disimpan + chip Diperbarui)
   - Laporan Berhasil Dikirim (Buat Laporan Scout + Beri Rekomendasi untuk <Nama>)
   ========================================================= */

window.Spiritz = window.Spiritz || {};
window.Spiritz.pages = window.Spiritz.pages || {};

(function () {
  function jamSekarang() {
    var d = new Date();
    return String(d.getHours()).padStart(2, '0') + '.' + String(d.getMinutes()).padStart(2, '0');
  }

  var state = {
    calonId: 'c3',
    tab: 'profil',
    subStat: 'per_laga',
    waktuSimpan: jamSekarang(),
    filterMedia: 'Semua',
    halMedia: 1,
    perHalMedia: 6,
    pesanUpload: '',
    uploadError: null, // null | { jenis: 'ukuran' | 'koneksi', namaFile: string }
    draftProfil: null,
    profilErrors: {},
    catatLaga: null,
    modePerbaiki: '', // '' | 'profil' | 'statistik' | 'media'
    snapshotProfil: null,
    perbaikanDisimpan: false,
    fieldDiperbarui: {},
    tampilkanBelumLengkap: false,
    perluFokusKosong: false,
    kirimGagal: false
  };

  var POSISI_LIST = ['Point Guard', 'Shooting Guard', 'Small Forward', 'Power Forward', 'Center'];
  var JK_LIST = ['Laki-laki', 'Perempuan'];

  function renderThumbSvg(adalahVideo, ukuranBesar) {
    var courtSvg =
      '<svg width="100%" height="100%" viewBox="0 0 160 84" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
        '<rect width="160" height="84" fill="var(--warna-white-200)"/>' +
        '<rect x="64" y="10" width="32" height="22" rx="2" fill="var(--warna-white-50)" stroke="var(--warna-white-700)" stroke-width="1.5"/>' +
        '<line x1="72" y1="24" x2="88" y2="24" stroke="var(--warna-orange-600)" stroke-width="2"/>' +
        '<path d="M74 24 L76 34 L84 34 L86 24" fill="none" stroke="var(--warna-white-700)" stroke-width="1.2"/>' +
        '<line x1="0" y1="60" x2="160" y2="60" stroke="var(--warna-white-400)" stroke-width="1.5"/>' +
        '<path d="M40 84 A42 32 0 0 1 120 84" fill="none" stroke="var(--warna-white-500)" stroke-width="1.5"/>' +
        '<circle cx="114" cy="48" r="10" fill="var(--warna-orange-600)"/>' +
        '<path d="M104 48 H124 M114 38 V58" stroke="var(--warna-orange-800)" stroke-width="1.2"/>' +
      '</svg>';
    var playCls = ukuranBesar ? 'sc01-play-lg text-h4' : 'sc01-play-sm text-caption-semibold';
    var playHtml = adalahVideo ? '<span class="' + playCls + '" aria-hidden="true">▶</span>' : '';
    return courtSvg + playHtml;
  }

  function renderMediaVisual(m, ukuranBesar) {
    var playCls = ukuranBesar ? 'sc01-play-lg text-h4' : 'sc01-play-sm text-caption-semibold';
    if (m.jenis === 'Foto' && m.dataUrl) {
      return '<img class="sc01-media-thumb-img" src="' + m.dataUrl + '" alt="' + m.nama + '" />';
    }
    if (m.jenis === 'Video' && m.thumbUrl) {
      return '<img class="sc01-media-thumb-img" src="' + m.thumbUrl + '" alt="' + m.nama + '" /><span class="' + playCls + '" aria-hidden="true">▶</span>';
    }
    return renderThumbSvg(m.jenis === 'Video', ukuranBesar);
  }

  function bukaPratinjauMedia(item) {
    var ui = window.Spiritz.ui;
    if (!item) return;
    window.Spiritz.mediaUrls = window.Spiritz.mediaUrls || {};
    var videoSrc = window.Spiritz.mediaUrls[item.id] || item.videoUrl || '';
    var isiHtml = '';
    if (item.jenis === 'Foto' && item.dataUrl) {
      isiHtml = '<div class="media-preview-stage"><img class="media-preview-img" src="' + item.dataUrl + '" alt="' + item.nama + '" /></div>';
    } else if (item.jenis === 'Video' && videoSrc) {
      isiHtml = '<div class="media-preview-stage"><video class="media-preview-video" src="' + videoSrc + '"' + (item.thumbUrl ? ' poster="' + item.thumbUrl + '"' : '') + ' controls playsinline></video></div>';
    } else if (item.jenis === 'Video' && item.thumbUrl) {
      isiHtml = '<div class="media-preview-stage"><img class="media-preview-img" src="' + item.thumbUrl + '" alt="' + item.nama + '" /></div>';
    } else {
      isiHtml = '<div class="media-preview-stage">' + renderThumbSvg(item.jenis === 'Video', true) + '</div>';
    }
    ui.Modal.open({
      wide: true,
      title: item.nama,
      subtitle: item.jenis + (item.ukuran ? ' · ' + item.ukuran : ''),
      bodyHtml: isiHtml,
      actionsHtml: ui.Button({ label: 'Tutup', variant: 'primary', size: 'M', id: 'sc01-tutup-pratinjau', testId: 'btn-tutup-pratinjau' }),
      onMount: function (box, tutup) {
        var btn = box.querySelector('#sc01-tutup-pratinjau');
        if (btn) btn.addEventListener('click', tutup);
      }
    });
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

  function bacaFotoTerkompres(file, cb) {
    var reader = new FileReader();
    reader.onload = function (ev) {
      var raw = ev.target.result;
      var img = new Image();
      img.onload = function () {
        try {
          var maxW = 960;
          var w = img.naturalWidth || img.width;
          var h = img.naturalHeight || img.height;
          if (w > maxW) {
            h = Math.round(h * (maxW / w));
            w = maxW;
          }
          var canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          canvas.getContext('2d').drawImage(img, 0, 0, w, h);
          cb(canvas.toDataURL('image/jpeg', 0.8));
        } catch (err) {
          cb(raw);
        }
      };
      img.onerror = function () { cb(raw); };
      img.src = raw;
    };
    reader.onerror = function () { cb(''); };
    reader.readAsDataURL(file);
  }

  function buatThumbVideo(file, itemId, cb) {
    window.Spiritz.mediaUrls = window.Spiritz.mediaUrls || {};
    var blobUrl = '';
    try {
      blobUrl = URL.createObjectURL(file);
      window.Spiritz.mediaUrls[itemId] = blobUrl;
    } catch (e) {
      cb('');
      return;
    }
    var video = document.createElement('video');
    video.preload = 'metadata';
    video.muted = true;
    video.playsInline = true;
    var selesai = false;
    function akhiri(thumb) {
      if (selesai) return;
      selesai = true;
      video.removeAttribute('src');
      cb(thumb || '');
    }
    video.onloadeddata = function () {
      try {
        var vw = video.videoWidth || 640;
        var vh = video.videoHeight || 360;
        var maxW = 640;
        if (vw > maxW) {
          vh = Math.round(vh * (maxW / vw));
          vw = maxW;
        }
        var canvas = document.createElement('canvas');
        canvas.width = vw;
        canvas.height = vh;
        canvas.getContext('2d').drawImage(video, 0, 0, vw, vh);
        akhiri(canvas.toDataURL('image/jpeg', 0.72));
      } catch (err) {
        akhiri('');
      }
    };
    video.onerror = function () { akhiri(''); };
    setTimeout(function () { akhiri(''); }, 2500);
    video.src = blobUrl;
  }

  function perbaruiWaktuSimpan(calon) {
    state.waktuSimpan = jamSekarang();
    if (calon) calon.waktuSimpan = state.waktuSimpan;
    var el = document.getElementById('sc01-saved-time');
    if (el && el.classList.contains('text-success')) {
      el.textContent = '✓ Tersimpan otomatis · ' + state.waktuSimpan;
    }
  }

  function formatAngkaInput(val) {
    if (val === null || val === undefined || val === '') return '';
    return String(val).replace('.', ',');
  }

  function muatDraftProfil(calon) {
    state.draftProfil = {
      calonId: calon.id,
      tinggi: formatAngkaInput(calon.tinggi),
      berat: formatAngkaInput(calon.berat),
      wingspan: formatAngkaInput(calon.wingspan),
      kecepatanLari: formatAngkaInput(calon.kecepatanLari),
      loncatanMaks: formatAngkaInput(calon.loncatanMaks)
    };
    state.profilErrors = {};
  }

  function buatSnapshotProfil(calon) {
    return {
      foto: calon.foto || '',
      posisi: calon.posisi || '',
      jenisKelamin: calon.jenisKelamin || '',
      tinggi: calon.tinggi,
      berat: calon.berat,
      wingspan: calon.wingspan,
      kecepatanLari: calon.kecepatanLari,
      loncatanMaks: calon.loncatanMaks
    };
  }

  var ATURAN_ANGKA_PROFIL = {
    tinggi: {
      nama: 'Tinggi badan',
      desimal: false,
      min: 120,
      maks: 250,
      rentangTeks: '120–250 cm',
      pesanKosong: 'Tinggi badan belum diisi',
      pesanFormat: 'Tinggi badan harus berupa angka'
    },
    berat: {
      nama: 'Berat badan',
      desimal: false,
      min: 30,
      maks: 200,
      rentangTeks: '30–200 kg',
      pesanKosong: 'Berat badan belum diisi',
      pesanFormat: 'Berat badan harus berupa angka'
    },
    wingspan: {
      nama: 'Wingspan',
      desimal: false,
      min: 120,
      maks: 260,
      rentangTeks: '120–260 cm',
      pesanKosong: 'Wingspan belum diisi',
      pesanFormat: 'Wingspan harus berupa angka'
    },
    kecepatanLari: {
      nama: 'Kecepatan Lari',
      desimal: true,
      min: 2.0,
      maks: 10.0,
      rentangTeks: '2,0–10,0 detik',
      pesanKosong: 'Kecepatan Lari belum diisi',
      pesanFormat: 'Kecepatan Lari harus berupa angka'
    },
    loncatanMaks: {
      nama: 'Tinggi loncatan maksimal',
      desimal: false,
      min: 10,
      maks: 150,
      rentangTeks: '10–150 cm',
      pesanKosong: 'Tinggi loncatan maksimal belum diisi',
      pesanFormat: 'Tinggi loncatan maksimal harus berupa angka'
    }
  };

  function cekFormatFieldAngka(key, raw) {
    var aturan = ATURAN_ANGKA_PROFIL[key];
    var s = String(raw === undefined || raw === null ? '' : raw).trim();
    if (!s) return { kosong: true, valid: true, angka: null, pesan: '' };

    var cocokFormat = aturan.desimal
      ? /^\d+([.,]\d+)?$/.test(s)
      : /^\d+$/.test(s);
    if (!cocokFormat) {
      return { kosong: false, valid: false, angka: null, pesan: aturan.pesanFormat };
    }

    var n = Number(s.replace(',', '.'));
    if (isNaN(n) || n <= 0) {
      return { kosong: false, valid: false, angka: null, pesan: aturan.pesanFormat };
    }
    return { kosong: false, valid: true, angka: n, pesan: '' };
  }

  function validasiFieldAngka(key, raw) {
    var hasil = cekFormatFieldAngka(key, raw);
    if (!hasil.valid) {
      state.profilErrors[key] = hasil.pesan;
      return { ok: false, kosong: false, angka: null, pesan: hasil.pesan };
    }
    delete state.profilErrors[key];
    return { ok: true, kosong: hasil.kosong, angka: hasil.angka, pesan: '' };
  }

  function hitungJumlahErrorProfil() {
    return Object.keys(state.profilErrors || {}).length;
  }

  function hitungDaftarKosongProfil(calon, dp, pe) {
    var list = [];
    if (!(calon.foto && calon.foto.trim())) list.push('foto');
    if (!calon.posisi) list.push('posisi');
    if (!calon.jenisKelamin) list.push('jenisKelamin');
    ['tinggi', 'berat', 'wingspan', 'kecepatanLari', 'loncatanMaks'].forEach(function (k) {
      var raw = dp ? String(dp[k] || '').trim() : '';
      if (!pe[k] && !raw) list.push(k);
    });
    return list;
  }

  function mulaiCatatBaru() {
    state.catatLaga = {
      tanggal: new Date().toISOString().slice(0, 10),
      lawan: '',
      tempat: '',
      jenis: 'Liga',
      fg: 0, fga: 0, p3: 0, p3a: 0, ft: 0, fta: 0,
      ast: 0, reb: 0, stl: 0, blk: 0, to: 0,
      riwayatAksi: [],
      error: ''
    };
  }

  function cekKelengkapan(c) {
    var adaErrorProfil = hitungJumlahErrorProfil() > 0 && state.draftProfil && state.draftProfil.calonId === c.id;
    var profilOk = !adaErrorProfil && Boolean(
      c.foto && c.posisi && c.jenisKelamin &&
      c.tinggi > 0 && c.berat > 0 && c.wingspan > 0 &&
      c.kecepatanLari > 0 && c.loncatanMaks > 0
    );
    var statOk = (c.riwayatLaga || []).length > 0;
    var mediaOk = (c.media || []).length > 0;
    var adaIsian = Boolean(
      c.foto || c.posisi || c.jenisKelamin ||
      c.tinggi > 0 || c.berat > 0 || c.wingspan > 0 ||
      c.kecepatanLari > 0 || c.loncatanMaks > 0 ||
      statOk || mediaOk
    );
    return {
      profilOk: profilOk,
      statOk: statOk,
      mediaOk: mediaOk,
      adaIsian: adaIsian,
      semuaOk: profilOk && statOk && mediaOk
    };
  }

  function simpanPerubahan(calon) {
    if (calon.statusLaporan === 'belum_dimulai') {
      calon.statusLaporan = 'draf';
    }
    perbaruiWaktuSimpan(calon);
    if (window.Spiritz.storage) {
      window.Spiritz.storage.save();
    }
  }

  function renderIkonTabCek(lengkap, aktif, tampilkanTitikMerah) {
    if (lengkap) {
      return '<span class="sc01-tab-check text-overline' + (aktif ? ' is-active-done' : '') + '" aria-hidden="true">✓</span>';
    }
    if (tampilkanTitikMerah) {
      return '<span class="sc01-tab-dot" aria-hidden="true"></span>';
    }
    return '';
  }

  function renderPeringatanField(teks) {
    if (!teks) return '';
    return '<div class="sc01-field-warn text-caption-semibold"><span class="sc01-err-bang text-overline" aria-hidden="true">!</span><span>' + teks + '</span></div>';
  }

  function renderBadgeDiperbarui(key) {
    if (!state.fieldDiperbarui || !state.fieldDiperbarui[key]) return '';
    return ' <span class="sc01-updated-chip text-caption-semibold">Diperbarui</span>';
  }

  function renderLaporan(container, params) {
    var utils = window.Spiritz.utils;
    var ui = window.Spiritz.ui;
    if (params && params.calonId && params.calonId !== state.calonId) {
      state.calonId = params.calonId;
      state.draftProfil = null;
      state.profilErrors = {};
      state.catatLaga = null;
      state.subStat = 'per_laga';
      state.filterMedia = 'Semua';
      state.halMedia = 1;
      state.pesanUpload = '';
      state.uploadError = null;
      state.modePerbaiki = '';
      state.snapshotProfil = null;
      state.perbaikanDisimpan = false;
      state.fieldDiperbarui = {};
      state.tampilkanBelumLengkap = false;
      state.perluFokusKosong = false;
    }
    if (params && params.tab) state.tab = params.tab;
    if (params && (params.lengkapi === '1' || params.lengkapi === true)) {
      state.tampilkanBelumLengkap = true;
      state.perluFokusKosong = true;
    }
    if (params && params.uploadError) {
      state.uploadError = {
        jenis: params.uploadError === 'ukuran' ? 'ukuran' : 'koneksi',
        namaFile: params.namaFile || 'Aksi_Satria_Liga.mp4'
      };
    }

    var calon = window.Spiritz.data.calonPemain.find(function (c) { return c.id === state.calonId; }) || window.Spiritz.data.calonPemain[0];
    if (!state.waktuSimpan) {
      state.waktuSimpan = calon.waktuSimpan || jamSekarang();
    } else if (params && params.calonId) {
      state.waktuSimpan = calon.waktuSimpan || jamSekarang();
    }

    if (params && params.modePerbaiki) {
      state.modePerbaiki = String(params.modePerbaiki);
      if (state.modePerbaiki === 'profil' && !state.snapshotProfil) {
        state.snapshotProfil = buatSnapshotProfil(calon);
      }
    } else if (params && params.modePerbaiki === '') {
      state.modePerbaiki = '';
      state.snapshotProfil = null;
    }

    if (!state.draftProfil || state.draftProfil.calonId !== calon.id) {
      muatDraftProfil(calon);
    }

    var cek = cekKelengkapan(calon);
    var jmlErr = hitungJumlahErrorProfil();
    var sedangPerbaikiProfil = state.tab === 'profil' && state.modePerbaiki === 'profil';
    var kontenTab = '';

    // =========================================================
    // TAB 1: PROFIL (2 KOLOM SESUAI HI-FI FIGMA)
    // =========================================================
    if (state.tab === 'profil') {
      var dp = state.draftProfil;
      var pe = state.profilErrors;
      var bintangHtml = sedangPerbaikiProfil ? '' : '<span class="req-star">*</span>';
      var daftarKosongProfil = hitungDaftarKosongProfil(calon, dp, pe);
      var jmlKosongProfil = daftarKosongProfil.length;
      var modeKosong = state.tampilkanBelumLengkap && !sedangPerbaikiProfil;

      var errFoto = pe.foto || (modeKosong && daftarKosongProfil.indexOf('foto') !== -1 ? 'Foto belum diunggah' : '');
      var errPosisi = pe.posisi || (modeKosong && daftarKosongProfil.indexOf('posisi') !== -1 ? 'Posisi belum dipilih' : '');
      var errJk = pe.jenisKelamin || (modeKosong && daftarKosongProfil.indexOf('jenisKelamin') !== -1 ? 'Jenis Kelamin belum dipilih' : '');

      var fotoPreviewHtml = (calon.foto && calon.foto.trim())
        ? '<img class="sc01-foto-img" src="' + calon.foto.trim() + '" alt="' + calon.nama + '" />'
        : '<svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="var(--warna-white-700)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
            '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>' +
            '<circle cx="12" cy="7" r="4"/>' +
          '</svg>';

      var posisiHtml =
        '<div class="sc01-radio-grid-2" role="radiogroup" aria-label="Posisi">' +
          POSISI_LIST.map(function (pos) {
            var aktif = calon.posisi === pos;
            return (
              '<button type="button" class="sc01-radio-item text-body-small' + (aktif ? ' is-selected' : '') + '" data-sc01-pos="' + pos + '" data-testid="radio-posisi-' + pos.toLowerCase().replace(/\s+/g, '-') + '" role="radio" aria-checked="' + (aktif ? 'true' : 'false') + '">' +
                '<span class="sc04-radio-dot' + (aktif ? ' is-checked' : '') + '" aria-hidden="true"></span>' +
                '<span>' + pos + '</span>' +
              '</button>'
            );
          }).join('') +
        '</div>';

      var jkHtml =
        '<div class="sc01-radio-row" role="radiogroup" aria-label="Jenis Kelamin">' +
          JK_LIST.map(function (jk) {
            var aktif = calon.jenisKelamin === jk;
            return (
              '<button type="button" class="sc01-radio-item text-body-small' + (aktif ? ' is-selected' : '') + '" data-sc01-jk="' + jk + '" data-testid="radio-jk-' + jk.toLowerCase() + '" role="radio" aria-checked="' + (aktif ? 'true' : 'false') + '">' +
                '<span class="sc04-radio-dot' + (aktif ? ' is-checked' : '') + '" aria-hidden="true"></span>' +
                '<span>' + jk + '</span>' +
              '</button>'
            );
          }).join('') +
        '</div>';

      function renderUnitField(id, key, label, unit, val, testId) {
        var pesanKosong = ATURAN_ANGKA_PROFIL[key] ? ATURAN_ANGKA_PROFIL[key].pesanKosong : 'Belum diisi';
        var pesanErr = pe[key] || (modeKosong && daftarKosongProfil.indexOf(key) !== -1 ? pesanKosong : '');
        return (
          '<div class="form-group">' +
            '<label class="form-label text-body-small-semibold" for="' + id + '">' + label + bintangHtml + '</label>' +
            '<div class="input-unit' + (pesanErr ? ' is-error' : '') + '">' +
              '<input id="' + id + '" type="text" inputmode="decimal" class="text-body" value="' + String(val || '').replace(/"/g, '&quot;') + '" data-testid="' + testId + '" />' +
              '<span class="input-unit-suffix text-body-small">' + unit + '</span>' +
            '</div>' +
            renderPeringatanField(pesanErr) +
          '</div>'
        );
      }

      var jmlKosongAktif = modeKosong ? jmlKosongProfil : 0;
      var totalPerbaikiProfil = jmlErr + jmlKosongAktif;
      var pesanBannerProfil = '';
      if (jmlErr > 0 && jmlKosongAktif === 0) {
        pesanBannerProfil = '<strong>' + jmlErr + ' isian belum tersimpan karena formatnya salah.</strong>';
      } else if (totalPerbaikiProfil > 0) {
        pesanBannerProfil = '<strong>' + totalPerbaikiProfil + ' isian perlu diperbaiki sebelum profil disimpan.</strong>';
      }
      var bannerPerbaikiHtml = pesanBannerProfil
        ? ui.Banner({
            variant: 'notice',
            message: pesanBannerProfil
          })
        : '';

      kontenTab =
        (sedangPerbaikiProfil ? '<div class="text-body-small-semibold">Perbaiki Profil Calon Pemain</div>' : '') +
        bannerPerbaikiHtml +

        '<div class="sc01-profil-grid">' +
          ui.Card({
            className: 'sc01-id-card',
            content:
              '<div class="text-body-semibold">Identitas Calon Pemain</div>' +
              '<div class="sc01-id-split">' +
                '<div class="sc01-foto-col">' +
                  '<div class="text-body-small-semibold">Foto' + bintangHtml + '</div>' +
                  '<div class="sc01-foto-circle' + (errFoto ? ' is-error' : '') + '">' + fotoPreviewHtml + '</div>' +
                  ui.Button({
                    as: 'label',
                    variant: 'secondary',
                    size: 'M',
                    fullWidth: true,
                    id: 'sc01-foto-btn',
                    testId: 'btn-unggah-foto',
                    track: 'SC01 Unggah Foto',
                    attrs: { tabindex: '0' },
                    html: 'Unggah Foto<input id="sc01-foto-input" type="file" accept="image/*" hidden />'
                  }) +
                  renderPeringatanField(errFoto) +
                '</div>' +

                '<div class="sc01-id-fields">' +
                  '<div class="form-group">' +
                    '<div class="sc01-label-row">' +
                      '<span class="text-body-small-semibold">Nama</span>' +
                      '<span class="sc01-pill-pelatih text-caption">Diisi pelatih</span>' +
                    '</div>' +
                    '<div class="sc01-readonly-box text-body">' + calon.nama + '</div>' +
                  '</div>' +

                  '<div class="form-group">' +
                    '<div class="sc01-label-row">' +
                      '<span class="text-body-small-semibold">Tim Terakhir</span>' +
                      '<span class="sc01-pill-pelatih text-caption">Diisi pelatih</span>' +
                    '</div>' +
                    '<div class="sc01-readonly-box text-body">' + calon.timTerakhir + '</div>' +
                  '</div>' +

                  '<div class="form-group">' +
                    '<div class="text-body-small-semibold">Posisi' + bintangHtml + '</div>' +
                    posisiHtml +
                    renderPeringatanField(errPosisi) +
                  '</div>' +

                  '<div class="form-group">' +
                    '<div class="text-body-small-semibold">Jenis Kelamin' + bintangHtml + '</div>' +
                    jkHtml +
                    renderPeringatanField(errJk) +
                  '</div>' +
                '</div>' +
              '</div>'
          }) +

          '<div class="sc01-right-stack">' +
            ui.Card({
              content:
                '<div class="text-body-semibold">Data Fisik</div>' +
                renderUnitField('sc01-tinggi', 'tinggi', 'Tinggi Badan', 'cm', dp.tinggi, 'input-tinggi-badan') +
                renderUnitField('sc01-berat', 'berat', 'Berat Badan', 'kg', dp.berat, 'input-berat-badan') +
                renderUnitField('sc01-wingspan', 'wingspan', 'Wingspan', 'cm', dp.wingspan, 'input-wingspan')
            }) +
            ui.Card({
              content:
                '<div class="text-body-semibold">Kemampuan Atletik</div>' +
                renderUnitField('sc01-lari', 'kecepatanLari', 'Kecepatan Lari', 'detik', dp.kecepatanLari, 'input-kecepatan-lari') +
                renderUnitField('sc01-loncat', 'loncatanMaks', 'Tinggi Loncatan Maksimal', 'cm', dp.loncatanMaks, 'input-tinggi-loncatan')
            }) +
          '</div>' +
        '</div>' +

        (sedangPerbaikiProfil
          ? '<div class="sc01-footer-bar">' +
              ui.Button({ label: 'Batalkan', variant: 'link', id: 'sc01-batal-perbaikan', testId: 'btn-batal-perbaikan' }) +
              ui.Button({
                label: 'Simpan Perbaikan',
                variant: 'primary',
                size: 'M',
                id: 'sc01-simpan-perbaikan',
                disabled: jmlErr > 0,
                testId: 'btn-simpan-perbaikan',
                track: 'SC01 Simpan Perbaikan Profil'
              }) +
            '</div>'
          : '');
    }

    // =========================================================
    // TAB 2: STATISTIK (PER PERTANDINGAN, CATAT, STATISTIK UMUM)
    // =========================================================
    else if (state.tab === 'statistik') {
      if (state.subStat === 'catat' && state.catatLaga) {
        var cl = state.catatLaga;
        var jumlahTercatat = (calon.riwayatLaga || []).length;
        var noKe = jumlahTercatat + 1;
        var poinLive = utils.hitungPoin(cl);

        kontenTab =
          (cl.error ? ui.Banner({ message: cl.error, variant: 'error' }) : '') +

          ui.Card({
            content:
              '<div class="flex-col-sm">' +
                '<div class="text-body-small-semibold">Informasi Pertandingan</div>' +
                '<div class="text-caption text-muted">Dipakai pelatih untuk membaca konteks statistik pertandingan ini.</div>' +
              '</div>' +
              '<div class="sc01-match-info-4">' +
                ui.Input({ id: 'cl-tgl', label: 'Tanggal Pertandingan', type: 'date', value: cl.tanggal, testId: 'input-tanggal-laga' }) +
                ui.Input({ id: 'cl-lawan', label: 'Tim Lawan', placeholder: 'Contoh: Pelita Jaya Muda', value: cl.lawan, testId: 'input-tim-lawan' }) +
                ui.Input({ id: 'cl-tempat', label: 'Tempat', placeholder: 'Contoh: GOR Amongrogo', value: cl.tempat, testId: 'input-tempat-laga' }) +
                ui.Input({
                  id: 'cl-jenis',
                  label: 'Kategori',
                  as: 'select',
                  options: ['Liga', 'Turnamen', 'Friendly/Sparring'],
                  value: cl.jenis,
                  testId: 'select-kategori-laga'
                }) +
              '</div>'
          }) +

          '<div class="sc01-catat-split">' +
            ui.Card({
              className: 'sc01-catat-left',
              content:
                '<div class="flex-col-sm">' +
                  '<div class="text-body-small-semibold">Pencatatan · Pertandingan ke-' + noKe + ' <span class="text-caption text-muted">(nomor otomatis, sudah ada ' + jumlahTercatat + ' pertandingan tercatat)</span></div>' +
                  '<div class="text-caption text-muted">Pilih kejadian yang dilakukan <strong>' + calon.nama + '</strong>.</div>' +
                '</div>' +
                '<div class="sc01-event-cols">' +
                  '<div class="sc01-event-serangan">' +
                    '<div class="text-caption text-muted">Serangan</div>' +
                    '<div class="aksi-flex-2">' +
                      ['FG Masuk', 'FG Gagal', '3P Masuk', '3P Gagal', 'FT Masuk', 'FT Gagal'].map(function (k) {
                        return ui.Button({
                          label: k,
                          variant: 'secondary',
                          size: 'M',
                          testId: 'btn-aksi-' + k.toLowerCase().replace(/\s+/g, '-'),
                          attrs: { 'data-cl-aksi': k },
                          track: 'SC01 Catat ' + k
                        });
                      }).join('') +
                    '</div>' +
                    ui.Button({
                      label: 'Assist',
                      variant: 'secondary',
                      size: 'M',
                      fullWidth: true,
                      testId: 'btn-aksi-assist',
                      attrs: { 'data-cl-aksi': 'Assist' },
                      track: 'SC01 Catat Assist'
                    }) +
                  '</div>' +
                  '<div class="sc01-event-bertahan">' +
                    '<div class="flex-col-sm">' +
                      '<div class="text-caption text-muted">Pertahanan</div>' +
                      ['Rebound', 'Steal', 'Block'].map(function (k) {
                        return ui.Button({
                          label: k,
                          variant: 'secondary',
                          size: 'M',
                          fullWidth: true,
                          testId: 'btn-aksi-' + k.toLowerCase(),
                          attrs: { 'data-cl-aksi': k },
                          track: 'SC01 Catat ' + k
                        });
                      }).join('') +
                    '</div>' +
                    '<div class="flex-col-sm">' +
                      '<div class="text-caption text-muted">Kesalahan</div>' +
                      ui.Button({
                        label: 'Turnover',
                        variant: 'secondary',
                        size: 'M',
                        fullWidth: true,
                        testId: 'btn-aksi-turnover',
                        attrs: { 'data-cl-aksi': 'Turnover' },
                        track: 'SC01 Catat Turnover'
                      }) +
                    '</div>' +
                  '</div>' +
                '</div>'
            }) +

            ui.Card({
              className: 'sc01-catat-right',
              content:
                '<div class="text-body-small-semibold">Statistik Pertandingan Ini</div>' +
                '<div class="sc01-live-group">' +
                  '<div class="text-caption-semibold">Serangan</div>' +
                  '<div class="kv-row text-body-small"><span class="text-muted">Point</span><strong class="tabular-nums">' + poinLive + '</strong></div>' +
                  '<div class="kv-row text-body-small"><span class="text-muted">Assist</span><strong class="tabular-nums">' + cl.ast + '</strong></div>' +
                  '<div class="kv-row text-body-small"><span class="text-muted">FG</span><strong class="tabular-nums">' + cl.fg + '</strong></div>' +
                  '<div class="kv-row text-body-small"><span class="text-muted">FGA</span><strong class="tabular-nums">' + cl.fga + '</strong></div>' +
                  '<div class="kv-row text-body-small"><span class="text-muted">3P</span><strong class="tabular-nums">' + cl.p3 + '</strong></div>' +
                  '<div class="kv-row text-body-small"><span class="text-muted">3PA</span><strong class="tabular-nums">' + cl.p3a + '</strong></div>' +
                  '<div class="kv-row text-body-small"><span class="text-muted">FT</span><strong class="tabular-nums">' + cl.ft + '</strong></div>' +
                  '<div class="kv-row text-body-small"><span class="text-muted">FTA</span><strong class="tabular-nums">' + cl.fta + '</strong></div>' +
                '</div>' +
                '<div class="sc01-live-group">' +
                  '<div class="text-caption-semibold">Pertahanan</div>' +
                  '<div class="kv-row text-body-small"><span class="text-muted">Rebound</span><strong class="tabular-nums">' + cl.reb + '</strong></div>' +
                  '<div class="kv-row text-body-small"><span class="text-muted">Steal</span><strong class="tabular-nums">' + cl.stl + '</strong></div>' +
                  '<div class="kv-row text-body-small"><span class="text-muted">Block</span><strong class="tabular-nums">' + cl.blk + '</strong></div>' +
                '</div>' +
                '<div class="sc01-live-group">' +
                  '<div class="text-caption-semibold">Kesalahan</div>' +
                  '<div class="kv-row text-body-small"><span class="text-muted">Turnover</span><strong class="tabular-nums">' + cl.to + '</strong></div>' +
                '</div>'
            }) +
          '</div>' +

          '<div class="sc01-footer-bar">' +
            ui.Button({ label: 'Batalkan', variant: 'link', id: 'cl-batal', testId: 'btn-batal-catat' }) +
            ui.Button({ label: 'Simpan Statistik Pertandingan', variant: 'primary', size: 'M', id: 'cl-simpan', testId: 'btn-simpan-pertandingan', track: 'SC01 Simpan Statistik Pertandingan' }) +
          '</div>';
      } else {
        var subTabHtml =
          '<div class="sc01-seg-wrap">' +
            '<div class="sc01-seg-tabs" role="tablist">' +
              '<button type="button" role="tab" aria-selected="' + (state.subStat === 'per_laga' ? 'true' : 'false') + '" class="sc01-seg-btn text-body-small-semibold' + (state.subStat === 'per_laga' ? ' is-active' : '') + '" data-substat="per_laga" data-testid="subtab-per-pertandingan">Per Pertandingan</button>' +
              '<button type="button" role="tab" aria-selected="' + (state.subStat === 'umum' ? 'true' : 'false') + '" class="sc01-seg-btn text-body-small-semibold' + (state.subStat === 'umum' ? ' is-active' : '') + '" data-substat="umum" data-testid="subtab-statistik-umum">Statistik Umum</button>' +
            '</div>' +
          '</div>';

        var laga = calon.riwayatLaga || [];
        var noBerikut = laga.length + 1;

        var bannerStatKosongHtml = (state.tampilkanBelumLengkap && laga.length === 0)
          ? ui.Banner({
              variant: 'error',
              message: '1 isian wajib belum diisi di bagian ini.'
            })
          : '';
        var pesanStatKosongHtml = (state.tampilkanBelumLengkap && laga.length === 0)
          ? renderPeringatanField('Catat minimal satu pertandingan sebelum laporan dikirim.')
          : '';

        if (state.subStat === 'per_laga') {
          if (laga.length === 0) {
            kontenTab =
              bannerStatKosongHtml +
              subTabHtml +
              ui.Card({
                content:
                  '<div class="sc01-card-title-row">' +
                    '<span class="text-body-small-semibold">Statistik per Pertandingan</span>' +
                    '<span class="sc01-wajib-chip text-caption-semibold">Wajib diisi</span>' +
                  '</div>' +
                  '<div class="sc01-empty-dashed' + (state.tampilkanBelumLengkap ? ' is-error' : '') + '">' +
                    '<div class="text-body-small-semibold">Belum ada pertandingan tercatat</div>' +
                    '<div class="text-caption text-muted">Catat minimal satu pertandingan. Statistik umum dihitung sistem dari pertandingan yang dicatat.</div>' +
                    ui.Button({
                      label: '+ Catat Pertandingan ke-1',
                      variant: 'primary',
                      size: 'M',
                      id: 'sc01-catat-baru',
                      testId: 'btn-catat-pertandingan',
                      track: 'SC01 Catat Pertandingan ke-1'
                    }) +
                    pesanStatKosongHtml +
                  '</div>'
              });
          } else {
            kontenTab =
              subTabHtml +
              ui.Card({
                content:
                  '<div class="flex-between">' +
                    '<div class="flex-col-sm">' +
                      '<div class="text-body-small-semibold">Statistik per Pertandingan</div>' +
                      '<div class="text-caption text-muted">Pertandingan dinomori otomatis sesuai urutan pencatatan. Sudah dicatat: ' + laga.length + ' pertandingan. Persentase dihitung sistem.</div>' +
                    '</div>' +
                    ui.Button({
                      label: '+ Catat Pertandingan ke-' + noBerikut,
                      variant: 'secondary',
                      size: 'M',
                      id: 'sc01-catat-baru',
                      testId: 'btn-catat-pertandingan',
                      track: 'SC01 Catat Pertandingan ke-' + noBerikut
                    }) +
                  '</div>' +
                  '<div class="pl04-table-scroll">' +
                    '<table class="sc01-stat-table">' +
                      '<thead>' +
                        '<tr class="text-caption">' +
                          '<th rowspan="2" class="sc01-th-left">Pertandingan</th>' +
                          '<th colspan="2">Point dan Assist</th>' +
                          '<th colspan="3">Tembakan Lapangan (FG)</th>' +
                          '<th colspan="3">Tembakan 3 Poin (3P)</th>' +
                          '<th colspan="3">Lemparan Bebas (FT)</th>' +
                          '<th colspan="3">Pertahanan</th>' +
                          '<th>Kesalahan</th>' +
                        '</tr>' +
                        '<tr class="text-caption">' +
                          '<th class="num">Point</th><th class="num">Assist</th>' +
                          '<th class="num">FG</th><th class="num">FGA</th><th class="num">FG%</th>' +
                          '<th class="num">3P</th><th class="num">3PA</th><th class="num">3P%</th>' +
                          '<th class="num">FT</th><th class="num">FTA</th><th class="num">FT%</th>' +
                          '<th class="num">Rebound</th><th class="num">Steal</th><th class="num">Block</th>' +
                          '<th class="num">Turnover</th>' +
                        '</tr>' +
                      '</thead>' +
                      '<tbody>' +
                        laga.map(function (g, idx) {
                          return (
                            '<tr>' +
                              '<td class="sc01-td-match">' +
                                '<div class="text-body-small-semibold">Pertandingan ke-' + (g.nomorLaga || (idx + 1)) + '</div>' +
                                '<div class="text-caption text-muted">' + utils.formatTanggal(g.tanggal, true) + ' · ' + g.lawan + '</div>' +
                                '<div class="text-caption text-muted">' + g.tempat + ' · ' + g.jenis + '</div>' +
                              '</td>' +
                              '<td class="num text-body-small">' + utils.hitungPoin(g) + '</td>' +
                              '<td class="num text-body-small">' + g.ast + '</td>' +
                              '<td class="num text-body-small">' + g.fg + '</td>' +
                              '<td class="num text-body-small">' + g.fga + '</td>' +
                              '<td class="num text-body-small"><strong>' + utils.formatPersen(g.fg, g.fga, 1) + '</strong></td>' +
                              '<td class="num text-body-small">' + g.p3 + '</td>' +
                              '<td class="num text-body-small">' + g.p3a + '</td>' +
                              '<td class="num text-body-small"><strong>' + utils.formatPersen(g.p3, g.p3a, 1) + '</strong></td>' +
                              '<td class="num text-body-small">' + g.ft + '</td>' +
                              '<td class="num text-body-small">' + g.fta + '</td>' +
                              '<td class="num text-body-small"><strong>' + utils.formatPersen(g.ft, g.fta, 1) + '</strong></td>' +
                              '<td class="num text-body-small">' + g.reb + '</td>' +
                              '<td class="num text-body-small">' + g.stl + '</td>' +
                              '<td class="num text-body-small">' + g.blk + '</td>' +
                              '<td class="num text-body-small">' + g.to + '</td>' +
                            '</tr>'
                          );
                        }).join('') +
                      '</tbody>' +
                    '</table>' +
                  '</div>' +
                  '<div class="text-caption text-muted">Menampilkan ' + laga.length + ' dari ' + laga.length + ' pertandingan. Tabel bisa digulir kalau pertandingan lebih banyak.</div>'
              });
          }
        } else {
          // Sub-tab Statistik Umum (Layar 1 Tahap 2: 6 tile Statistik Utama + 3 tile Tembakan)
          var stat = utils.hitungStatUmum(calon.riwayatLaga);
          kontenTab =
            bannerStatKosongHtml +
            subTabHtml +
            (stat.jumlahLaga === 0
              ? ui.Card({
                  content:
                    '<div class="sc01-empty-dashed' + (state.tampilkanBelumLengkap ? ' is-error' : '') + '">' +
                      '<div class="text-body-small-semibold">Belum ada statistik umum</div>' +
                      '<div class="text-caption text-muted">Statistik umum dihitung otomatis setelah minimal satu pertandingan dicatat.</div>' +
                      ui.Button({
                        label: '+ Catat Pertandingan ke-1',
                        variant: 'primary',
                        size: 'M',
                        id: 'sc01-catat-baru',
                        testId: 'btn-catat-pertandingan'
                      }) +
                      pesanStatKosongHtml +
                    '</div>'
                })
              : ui.Card({
                  content:
                    '<div class="flex-col-sm">' +
                      '<div class="text-body-small-semibold">Statistik Umum</div>' +
                      '<div class="text-caption text-muted">Dihitung sistem dari statistik per pertandingan.</div>' +
                    '</div>' +
                    '<div class="flex-col-sm">' +
                      '<div class="text-caption-semibold">Statistik Utama</div>' +
                      '<div class="sc01-stat-6">' +
                        '<div class="sc01-stat-tile"><div class="text-caption text-muted">PPG</div><div class="text-h4 tabular-nums">' + utils.formatAngka(stat.ppg, 1) + '</div></div>' +
                        '<div class="sc01-stat-tile"><div class="text-caption text-muted">RPG</div><div class="text-h4 tabular-nums">' + utils.formatAngka(stat.rpg, 1) + '</div></div>' +
                        '<div class="sc01-stat-tile"><div class="text-caption text-muted">APG</div><div class="text-h4 tabular-nums">' + utils.formatAngka(stat.apg, 1) + '</div></div>' +
                        '<div class="sc01-stat-tile"><div class="text-caption text-muted">BPG</div><div class="text-h4 tabular-nums">' + utils.formatAngka(stat.bpg, 1) + '</div></div>' +
                        '<div class="sc01-stat-tile"><div class="text-caption text-muted">SPG</div><div class="text-h4 tabular-nums">' + utils.formatAngka(stat.spg, 1) + '</div></div>' +
                        '<div class="sc01-stat-tile"><div class="text-caption text-muted">TPG</div><div class="text-h4 tabular-nums">' + utils.formatAngka(stat.tpg, 1) + '</div></div>' +
                      '</div>' +
                    '</div>' +
                    '<div class="flex-col-sm">' +
                      '<div class="text-caption-semibold">Tembakan</div>' +
                      '<div class="sc01-shoot-cards-3">' +
                        '<div class="sc01-shoot-tile">' +
                          '<div class="text-body-small-semibold">Tembakan Lapangan (FG)</div>' +
                          '<div class="text-h4 tabular-nums">' + utils.formatPersen(stat.fg, stat.fga, 1) + '</div>' +
                          '<div class="sc01-shoot-kv">' +
                            '<div class="kv-row text-caption"><span class="text-muted">FG</span><span class="tabular-nums">' + stat.fg + '</span></div>' +
                            '<div class="kv-row text-caption"><span class="text-muted">FGA</span><span class="tabular-nums">' + stat.fga + '</span></div>' +
                          '</div>' +
                        '</div>' +
                        '<div class="sc01-shoot-tile">' +
                          '<div class="text-body-small-semibold">Tembakan 3 Poin (3P)</div>' +
                          '<div class="text-h4 tabular-nums">' + utils.formatPersen(stat.p3, stat.p3a, 1) + '</div>' +
                          '<div class="sc01-shoot-kv">' +
                            '<div class="kv-row text-caption"><span class="text-muted">3P</span><span class="tabular-nums">' + stat.p3 + '</span></div>' +
                            '<div class="kv-row text-caption"><span class="text-muted">3PA</span><span class="tabular-nums">' + stat.p3a + '</span></div>' +
                          '</div>' +
                        '</div>' +
                        '<div class="sc01-shoot-tile">' +
                          '<div class="text-body-small-semibold">Lemparan Bebas (FT)</div>' +
                          '<div class="text-h4 tabular-nums">' + utils.formatPersen(stat.ft, stat.fta, 1) + '</div>' +
                          '<div class="sc01-shoot-kv">' +
                            '<div class="kv-row text-caption"><span class="text-muted">FT</span><span class="tabular-nums">' + stat.ft + '</span></div>' +
                            '<div class="kv-row text-caption"><span class="text-muted">FTA</span><span class="tabular-nums">' + stat.fta + '</span></div>' +
                          '</div>' +
                        '</div>' +
                      '</div>' +
                    '</div>'
                }));
        }
      }
    }

    // =========================================================
    // TAB 3: FOTO DAN VIDEO (KOSONG, DAFTAR FILE, UNGGAHAN GAGAL)
    // =========================================================
    else {
      var semuaMedia = calon.media || [];
      if (state.uploadError) {
        var pesanGagal = state.uploadError.jenis === 'ukuran'
          ? state.uploadError.namaFile + ' gagal diunggah karena ukuran file terlalu besar.<br/>Pilih foto atau video yang lebih kecil, lalu unggah ulang.'
          : state.uploadError.namaFile + ' gagal diunggah karena koneksi terputus. Periksa koneksi, lalu unggah ulang.';

        kontenTab = ui.Card({
          className: 'error-state-card',
          content:
            '<div class="sc01-upload-err-circle text-h5">!</div>' +
            '<div class="text-body-semibold sc01-err-heading">Unggahan gagal</div>' +
            '<p class="card-subtitle text-body-small">' + pesanGagal + '</p>' +
            ui.Button({
              as: 'label',
              variant: 'primary',
              size: 'M',
              testId: 'btn-unggah-ulang-media',
              track: 'SC01 Unggah Ulang Media',
              html: 'Unggah Ulang Foto atau Video<input id="sc01-file-input" type="file" multiple accept="image/*,video/*" hidden />'
            })
        });
      } else if (semuaMedia.length === 0) {
        var bannerMediaKosongHtml = state.tampilkanBelumLengkap
          ? ui.Banner({
              variant: 'error',
              message: '1 isian wajib belum diisi di bagian ini.'
            })
          : '';
        kontenTab =
          bannerMediaKosongHtml +
          ui.Card({
            content:
              '<div class="sc01-card-title-row">' +
                '<span class="text-body-small-semibold">Foto atau Video</span>' +
                '<span class="sc01-wajib-chip text-caption-semibold">Wajib diisi</span>' +
              '</div>' +
              '<div class="sc01-empty-dashed' + (state.tampilkanBelumLengkap ? ' is-error' : '') + '">' +
                '<div class="text-body-small-semibold">Unggah foto atau video</div>' +
                '<div class="text-caption text-muted">Foto atau video calon pemain. Bisa memilih lebih dari satu file.</div>' +
                ui.Button({
                  as: 'label',
                  variant: 'primary',
                  size: 'M',
                  id: 'sc01-pilih-media-btn',
                  testId: 'btn-pilih-media',
                  track: 'SC01 Pilih Foto atau Video',
                  attrs: { tabindex: '0' },
                  html: 'Pilih Foto atau Video<input id="sc01-file-input" type="file" multiple accept="image/*,video/*" hidden />'
                }) +
                (state.tampilkanBelumLengkap ? renderPeringatanField('Unggah minimal satu foto atau video sebelum laporan dikirim.') : '') +
              '</div>'
          });
      } else {
        var jmlFoto = semuaMedia.filter(function (m) { return m.jenis === 'Foto'; }).length;
        var jmlVideo = semuaMedia.filter(function (m) { return m.jenis === 'Video'; }).length;
        var mediaSaring = semuaMedia.filter(function (m) {
          return state.filterMedia === 'Semua' || m.jenis === state.filterMedia;
        });
        var totalHalMedia = Math.max(1, Math.ceil(mediaSaring.length / state.perHalMedia));
        if (state.halMedia > totalHalMedia) state.halMedia = totalHalMedia;
        var mStart = (state.halMedia - 1) * state.perHalMedia;
        var mPotong = mediaSaring.slice(mStart, mStart + state.perHalMedia);

        var rowsMediaHtml = mPotong.length === 0
          ? '<div class="text-body-small text-muted">Belum ada file pada kategori ini.</div>'
          : '<div class="sc01-media-list">' + mPotong.map(function (m) {
              var thumbHtml = renderMediaVisual(m, false);
              return (
                '<div class="sc01-media-row">' +
                  '<button type="button" class="sc01-media-row-left sc01-media-row-trigger" data-pratinjau-sc01="' + m.id + '" data-testid="btn-pratinjau-media-' + m.id + '">' +
                    '<div class="sc01-media-mini-thumb">' + thumbHtml + '</div>' +
                    '<div class="flex-col-sm">' +
                      '<div class="text-body-small-semibold">' + m.nama + '</div>' +
                      '<div class="text-caption text-muted">' + m.jenis + '</div>' +
                    '</div>' +
                  '</button>' +
                  '<div class="sc01-media-row-right">' +
                    '<span class="text-caption-semibold text-success">✓ Tersimpan</span>' +
                    ui.Button({
                      label: 'Hapus',
                      variant: 'link',
                      testId: 'btn-hapus-media-' + m.id,
                      attrs: { 'data-hapus-media': m.id },
                      track: 'SC01 Hapus Media ' + m.nama
                    }) +
                  '</div>' +
                '</div>'
              );
            }).join('') + '</div>';

        kontenTab =
          (state.pesanUpload ? ui.Banner({ message: state.pesanUpload, variant: 'success' }) : '') +
          ui.Card({
            content:
              '<div class="flex-between">' +
                '<div class="text-body-small-semibold">Foto atau Video</div>' +
                ui.Button({
                  as: 'label',
                  variant: 'secondary',
                  size: 'M',
                  testId: 'btn-tambah-file',
                  track: 'SC01 Tambah File Media',
                  html: '+ Tambah File<input id="sc01-file-input" type="file" multiple accept="image/*,video/*" hidden />'
                }) +
              '</div>' +
              '<div class="sc01-media-filters">' +
                '<button type="button" class="sc01-mfilter-btn text-body-small' + (state.filterMedia === 'Semua' ? ' is-active text-body-small-semibold' : '') + '" data-sc01-mfilter="Semua" data-testid="filter-media-semua">Semua (' + semuaMedia.length + ')</button>' +
                '<button type="button" class="sc01-mfilter-btn text-body-small' + (state.filterMedia === 'Foto' ? ' is-active text-body-small-semibold' : '') + '" data-sc01-mfilter="Foto" data-testid="filter-media-foto">Foto (' + jmlFoto + ')</button>' +
                '<button type="button" class="sc01-mfilter-btn text-body-small' + (state.filterMedia === 'Video' ? ' is-active text-body-small-semibold' : '') + '" data-sc01-mfilter="Video" data-testid="filter-media-video">Video (' + jmlVideo + ')</button>' +
              '</div>' +
              rowsMediaHtml
          }) +
          (mediaSaring.length > 0
            ? '<div class="pagination-bottom">' +
                ui.Pagination({
                  page: state.halMedia,
                  totalPages: totalHalMedia,
                  infoText: 'Menampilkan ' + (mStart + 1) + '–' + (mStart + mPotong.length) + ' dari ' + mediaSaring.length + ' file. Pilih Foto atau Video untuk menyaring jenisnya.',
                  prevId: 'sc01-media-prev',
                  nextId: 'sc01-media-next',
                  pageAttr: 'data-media-page'
                }) +
              '</div>'
            : '');
      }
    }

    var saveStatusHtml = '';
    var drafLabel = 'Belum dimulai';
    if (jmlErr > 0) {
      saveStatusHtml = '<span class="sc01-unsaved-pill text-caption-semibold" id="sc01-saved-time"><span class="sc01-err-bang text-overline" aria-hidden="true">!</span><span>Belum tersimpan · ' + jmlErr + ' isian salah</span></span>';
      drafLabel = 'Draf · belum dikirim';
    } else if (!cek.adaIsian) {
      saveStatusHtml = '<span class="text-caption-semibold text-muted" id="sc01-saved-time">Belum ada yang diisi</span>';
      drafLabel = 'Belum dimulai';
    } else {
      saveStatusHtml = '<span class="text-caption-semibold text-success" id="sc01-saved-time">✓ Tersimpan otomatis · ' + (state.waktuSimpan || jamSekarang()) + '</span>';
      drafLabel = 'Draf · belum dikirim';
    }

    var tampilTitikTab = state.tampilkanBelumLengkap && !sedangPerbaikiProfil;

    container.innerHTML =
      '<div class="pl03-top-block">' +
        ui.Button({
          label: '‹ Daftar Tugas Pantauan',
          variant: 'secondary',
          size: 'M',
          id: 'sc01-kembali-daftar',
          testId: 'btn-daftar-tugas',
          track: 'SC01 Kembali ke Daftar Tugas'
        }) +
      '</div>' +

      '<div class="page-header">' +
        '<div class="page-header-copy">' +
          '<h1 class="page-title text-h3">' + calon.nama + '</h1>' +
          '<p class="page-subtitle text-body-small">' + calon.timTerakhir + '</p>' +
        '</div>' +
        '<div class="sc01-header-status">' +
          saveStatusHtml +
          '<span class="sc01-draf-pill text-caption-semibold">' + drafLabel + '</span>' +
          ui.Button({
            label: 'Periksa Laporan',
            variant: 'primary',
            size: 'M',
            id: 'sc01-periksa',
            testId: 'btn-periksa-laporan',
            track: 'SC01 Periksa Laporan'
          }) +
        '</div>' +
      '</div>' +

      '<div class="sc01-underline-tabs" role="tablist">' +
        '<button type="button" role="tab" aria-selected="' + (state.tab === 'profil' ? 'true' : 'false') + '" class="sc01-utab text-body-small-semibold' + (state.tab === 'profil' ? ' is-active' : '') + '" data-sc01-tab="profil" data-testid="tab-profil">Profil' + renderIkonTabCek(cek.profilOk, state.tab === 'profil' && sedangPerbaikiProfil, tampilTitikTab) + '</button>' +
        '<button type="button" role="tab" aria-selected="' + (state.tab === 'statistik' ? 'true' : 'false') + '" class="sc01-utab text-body-small-semibold' + (state.tab === 'statistik' ? ' is-active' : '') + '" data-sc01-tab="statistik" data-testid="tab-statistik">Statistik' + renderIkonTabCek(cek.statOk, false, tampilTitikTab) + '</button>' +
        '<button type="button" role="tab" aria-selected="' + (state.tab === 'media' ? 'true' : 'false') + '" class="sc01-utab text-body-small-semibold' + (state.tab === 'media' ? ' is-active' : '') + '" data-sc01-tab="media" data-testid="tab-media">Foto dan Video' + renderIkonTabCek(cek.mediaOk, false, tampilTitikTab) + '</button>' +
      '</div>' +

      kontenTab;

    document.getElementById('sc01-kembali-daftar').addEventListener('click', function () {
      state.modePerbaiki = '';
      state.snapshotProfil = null;
      state.tampilkanBelumLengkap = false;
      state.perluFokusKosong = false;
      window.Spiritz.navigate('sc02-daftar');
    });

    document.getElementById('sc01-periksa').addEventListener('click', function () {
      state.modePerbaiki = '';
      state.snapshotProfil = null;
      window.Spiritz.navigate('sc01-periksa', { calonId: calon.id });
    });

    container.querySelectorAll('[data-sc01-tab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.tab = btn.getAttribute('data-sc01-tab');
        state.uploadError = null;
        if (state.tab === 'statistik' && state.subStat === 'catat' && !state.catatLaga) {
          state.subStat = 'per_laga';
        }
        renderLaporan(container);
      });
    });

    // Event handlers: TAB PROFIL
    if (state.tab === 'profil') {
      var fotoInput = document.getElementById('sc01-foto-input');
      if (fotoInput) {
        fotoInput.addEventListener('change', function (e) {
          var file = e.target.files && e.target.files[0];
          if (!file) return;
          e.target.value = '';
          cekKoneksiUnggah(function () {
            if (file.size > 2 * 1024 * 1024) {
              state.profilErrors.foto = file.name + ' gagal diunggah karena ukuran file terlalu besar. Pilih foto yang lebih kecil, lalu unggah ulang.';
              renderLaporan(container);
              return;
            }
            var reader = new FileReader();
            reader.onload = function (ev) {
              calon.foto = ev.target.result;
              delete state.profilErrors.foto;
              if (!sedangPerbaikiProfil) simpanPerubahan(calon);
              renderLaporan(container);
            };
            reader.readAsDataURL(file);
          }, function () {
            state.profilErrors.foto = file.name + ' gagal diunggah karena koneksi terputus. Periksa koneksi, lalu unggah ulang.';
            renderLaporan(container);
          });
        });
      }

      container.querySelectorAll('[data-sc01-pos]').forEach(function (b) {
        b.addEventListener('click', function () {
          calon.posisi = b.getAttribute('data-sc01-pos');
          delete state.profilErrors.posisi;
          if (!sedangPerbaikiProfil) simpanPerubahan(calon);
          renderLaporan(container);
        });
      });

      container.querySelectorAll('[data-sc01-jk]').forEach(function (b) {
        b.addEventListener('click', function () {
          calon.jenisKelamin = b.getAttribute('data-sc01-jk');
          delete state.profilErrors.jenisKelamin;
          if (!sedangPerbaikiProfil) simpanPerubahan(calon);
          renderLaporan(container);
        });
      });

      function ikatFieldAngka(idEl, key) {
        var el = document.getElementById(idEl);
        if (!el) return;

        el.addEventListener('input', function (e) {
          var raw = e.target.value;
          var posKursor = e.target.selectionStart;
          state.draftProfil[key] = raw;
          var hasil = cekFormatFieldAngka(key, raw);
          var sempatError = Boolean(state.profilErrors[key]);
          var sempatKosong = calon[key] === null || calon[key] === undefined || calon[key] === '';

          if (hasil.valid && !hasil.kosong) {
            delete state.profilErrors[key];
            calon[key] = hasil.angka;
            if (!sedangPerbaikiProfil) simpanPerubahan(calon);
            if (sempatError || (state.tampilkanBelumLengkap && sempatKosong) || !cek.adaIsian) {
              renderLaporan(container);
              var f = document.getElementById(idEl);
              if (f) {
                f.focus();
                var p = typeof posKursor === 'number' ? posKursor : f.value.length;
                try { f.setSelectionRange(p, p); } catch (err) {}
              }
            }
          } else if (hasil.kosong) {
            delete state.profilErrors[key];
            calon[key] = null;
            if (!sedangPerbaikiProfil) simpanPerubahan(calon);
            if (sempatError) {
              renderLaporan(container);
              var f2 = document.getElementById(idEl);
              if (f2) f2.focus();
            }
          }
        });

        el.addEventListener('blur', function (e) {
          var raw = e.target.value;
          state.draftProfil[key] = raw;
          var res = validasiFieldAngka(key, raw);
          if (res.ok) {
            calon[key] = res.angka;
            if (!sedangPerbaikiProfil && !res.kosong) simpanPerubahan(calon);
          }
          var nextTarget = e.relatedTarget;
          if (nextTarget && nextTarget.getAttribute && (
            nextTarget.hasAttribute('data-sc01-tab') ||
            nextTarget.id === 'sc01-periksa' ||
            nextTarget.id === 'sc01-kembali-daftar'
          )) {
            return;
          }
          renderLaporan(container);
        });
      }

      ikatFieldAngka('sc01-tinggi', 'tinggi');
      ikatFieldAngka('sc01-berat', 'berat');
      ikatFieldAngka('sc01-wingspan', 'wingspan');
      ikatFieldAngka('sc01-lari', 'kecepatanLari');
      ikatFieldAngka('sc01-loncat', 'loncatanMaks');

      var btnBatalPerbaikan = document.getElementById('sc01-batal-perbaikan');
      if (btnBatalPerbaikan) {
        btnBatalPerbaikan.addEventListener('click', function () {
          if (state.snapshotProfil) {
            Object.assign(calon, state.snapshotProfil);
            muatDraftProfil(calon);
          }
          state.modePerbaiki = '';
          state.snapshotProfil = null;
          window.Spiritz.navigate('sc01-periksa', { calonId: calon.id });
        });
      }

      var btnSimpanPerbaikan = document.getElementById('sc01-simpan-perbaikan');
      if (btnSimpanPerbaikan) {
        btnSimpanPerbaikan.addEventListener('click', function () {
          if (hitungJumlahErrorProfil() > 0) return;
          var berubah = {};
          if (state.snapshotProfil) {
            ['foto', 'posisi', 'jenisKelamin', 'tinggi', 'berat', 'wingspan', 'kecepatanLari', 'loncatanMaks'].forEach(function (k) {
              if (state.snapshotProfil[k] !== calon[k]) berubah[k] = true;
            });
          }
          state.fieldDiperbarui = berubah;
          state.perbaikanDisimpan = true;
          state.modePerbaiki = '';
          state.snapshotProfil = null;
          simpanPerubahan(calon);
          window.Spiritz.navigate('sc01-periksa', { calonId: calon.id });
        });
      }
    }

    // Event handlers: TAB STATISTIK
    if (state.tab === 'statistik') {
      container.querySelectorAll('[data-substat]').forEach(function (b) {
        b.addEventListener('click', function () {
          state.subStat = b.getAttribute('data-substat');
          perbaruiWaktuSimpan(calon);
          renderLaporan(container);
        });
      });

      var btnCatatBaru = document.getElementById('sc01-catat-baru');
      if (btnCatatBaru) {
        btnCatatBaru.addEventListener('click', function () {
          mulaiCatatBaru();
          state.subStat = 'catat';
          perbaruiWaktuSimpan(calon);
          renderLaporan(container);
        });
      }

      if (state.subStat === 'catat' && state.catatLaga) {
        document.getElementById('cl-tgl').addEventListener('input', function (e) { state.catatLaga.tanggal = e.target.value; perbaruiWaktuSimpan(calon); });
        document.getElementById('cl-lawan').addEventListener('input', function (e) { state.catatLaga.lawan = e.target.value; perbaruiWaktuSimpan(calon); });
        document.getElementById('cl-tempat').addEventListener('input', function (e) { state.catatLaga.tempat = e.target.value; perbaruiWaktuSimpan(calon); });
        document.getElementById('cl-jenis').addEventListener('change', function (e) { state.catatLaga.jenis = e.target.value; perbaruiWaktuSimpan(calon); });

        container.querySelectorAll('[data-cl-aksi]').forEach(function (b) {
          b.addEventListener('click', function () {
            var kj = b.getAttribute('data-cl-aksi');
            var c = state.catatLaga;
            c.riwayatAksi.push(kj);
            if (kj === 'FG Masuk') { c.fg++; c.fga++; }
            else if (kj === 'FG Gagal') { c.fga++; }
            else if (kj === '3P Masuk') { c.fg++; c.fga++; c.p3++; c.p3a++; }
            else if (kj === '3P Gagal') { c.fga++; c.p3a++; }
            else if (kj === 'FT Masuk') { c.ft++; c.fta++; }
            else if (kj === 'FT Gagal') { c.fta++; }
            else if (kj === 'Assist') c.ast++;
            else if (kj === 'Rebound') c.reb++;
            else if (kj === 'Steal') c.stl++;
            else if (kj === 'Block') c.blk++;
            else if (kj === 'Turnover') c.to++;
            simpanPerubahan(calon);
            renderLaporan(container);
          });
        });

        document.getElementById('cl-batal').addEventListener('click', function () {
          ui.Modal.open({
            title: 'Batalkan pencatatan pertandingan ini?',
            subtitle: 'Semua kejadian yang sudah dicatat akan hilang dan tidak bisa dikembalikan.',
            actionsHtml:
              ui.Button({ label: 'Batalkan Pencatatan', variant: 'secondary', size: 'M', id: 'cl-batal-ya', testId: 'btn-batalkan-pencatatan', track: 'SC01 Konfirmasi Batalkan Pencatatan' }) +
              ui.Button({ label: 'Lanjut Mencatat', variant: 'primary', size: 'M', id: 'cl-batal-lanjut', testId: 'btn-lanjut-mencatat' }),
            onMount: function (box, tutup) {
              box.querySelector('#cl-batal-lanjut').addEventListener('click', tutup);
              box.querySelector('#cl-batal-ya').addEventListener('click', function () {
                tutup();
                state.catatLaga = null;
                state.subStat = 'per_laga';
                perbaruiWaktuSimpan(calon);
                renderLaporan(container);
              });
            }
          });
        });

        document.getElementById('cl-simpan').addEventListener('click', function () {
          var c = state.catatLaga;
          if (!c.tanggal || !c.lawan.trim() || !c.tempat.trim()) {
            c.error = 'Tanggal Pertandingan, Tim Lawan, dan Tempat wajib diisi.';
            renderLaporan(container);
            return;
          }

          function simpanLagaSekarang() {
            calon.riwayatLaga = calon.riwayatLaga || [];
            calon.riwayatLaga.push({
              nomorLaga: calon.riwayatLaga.length + 1,
              tanggal: c.tanggal,
              lawan: c.lawan.trim(),
              tempat: c.tempat.trim(),
              jenis: c.jenis,
              bermain: true,
              fg: c.fg, fga: c.fga, p3: c.p3, p3a: c.p3a, ft: c.ft, fta: c.fta,
              reb: c.reb, ast: c.ast, stl: c.stl, blk: c.blk, to: c.to
            });
            state.catatLaga = null;
            state.subStat = 'per_laga';
            simpanPerubahan(calon);
            ui.Toast.show('Statistik pertandingan berhasil disimpan.');
            renderLaporan(container);
          }

          var semuaNol = (
            c.fg === 0 && c.fga === 0 && c.p3 === 0 && c.p3a === 0 &&
            c.ft === 0 && c.fta === 0 && c.reb === 0 && c.ast === 0 &&
            c.stl === 0 && c.blk === 0 && c.to === 0
          );

          if (semuaNol) {
            ui.Modal.open({
              title: 'Belum ada kejadian yang dicatat',
              subtitle: 'Statistik tidak bisa diubah setelah disimpan. Simpan hanya jika ' + calon.nama + ' memang tidak mencatatkan apa pun di pertandingan ini.',
              actionsHtml:
                ui.Button({ label: 'Kembali Mencatat', variant: 'secondary', size: 'M', id: 'cl-nol-kembali', testId: 'btn-kembali-mencatat' }) +
                ui.Button({ label: 'Simpan dengan Statistik 0', variant: 'primary', size: 'M', id: 'cl-nol-simpan', testId: 'btn-simpan-stat-nol', track: 'SC01 Simpan Statistik Nol' }),
              onMount: function (box, tutup) {
                box.querySelector('#cl-nol-kembali').addEventListener('click', tutup);
                box.querySelector('#cl-nol-simpan').addEventListener('click', function () {
                  tutup();
                  simpanLagaSekarang();
                });
              }
            });
            return;
          }

          simpanLagaSekarang();
        });
      }
    }

    // Event handlers: TAB MEDIA
    if (state.tab === 'media') {
      var fileInput = document.getElementById('sc01-file-input');
      if (fileInput) {
        fileInput.addEventListener('change', function (e) {
          var files = Array.from(e.target.files || []);
          if (files.length === 0) return;
          e.target.value = '';

          cekKoneksiUnggah(function () {
            var fileBesar = files.find(function (f) { return f.size > 2 * 1024 * 1024; });
            if (fileBesar) {
              state.uploadError = { jenis: 'ukuran', namaFile: fileBesar.name };
              state.pesanUpload = '';
              renderLaporan(container);
              return;
            }

            state.uploadError = null;
            calon.media = calon.media || [];
            var sisaProses = files.length;
            function selesaiSatu() {
              sisaProses -= 1;
              if (sisaProses <= 0) {
                simpanPerubahan(calon);
                if (state.tab === 'media') renderLaporan(container);
              }
            }

            files.forEach(function (f, idxFile) {
              var adalahVideo = f.type.indexOf('video') === 0 || /\.(mp4|mov|webm)$/i.test(f.name);
              var mb = Math.max(0.1, f.size / (1024 * 1024)).toFixed(1).replace('.', ',') + ' MB';
              var itemBaru = {
                id: 'med_' + Date.now() + '_' + idxFile + '_' + Math.random().toString(36).slice(2, 6),
                jenis: adalahVideo ? 'Video' : 'Foto',
                nama: f.name,
                ukuran: mb
              };
              calon.media.unshift(itemBaru);
              if (adalahVideo) {
                buatThumbVideo(f, itemBaru.id, function (thumb) {
                  if (thumb) itemBaru.thumbUrl = thumb;
                  selesaiSatu();
                });
              } else {
                bacaFotoTerkompres(f, function (dataUrl) {
                  if (dataUrl) itemBaru.dataUrl = dataUrl;
                  selesaiSatu();
                });
              }
            });
            state.pesanUpload = files.length + ' file berhasil disimpan.';
            state.halMedia = 1;
            simpanPerubahan(calon);
            renderLaporan(container);
          }, function () {
            state.uploadError = { jenis: 'koneksi', namaFile: files[0].name };
            state.pesanUpload = '';
            renderLaporan(container);
          });
        });
      }

      container.querySelectorAll('[data-pratinjau-sc01]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var mid = btn.getAttribute('data-pratinjau-sc01');
          var target = (calon.media || []).find(function (m) { return m.id === mid; });
          bukaPratinjauMedia(target);
        });
      });

      container.querySelectorAll('[data-sc01-mfilter]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          state.filterMedia = btn.getAttribute('data-sc01-mfilter');
          state.halMedia = 1;
          perbaruiWaktuSimpan(calon);
          renderLaporan(container);
        });
      });

      container.querySelectorAll('[data-media-page]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          state.halMedia = parseInt(btn.getAttribute('data-media-page'), 10);
          perbaruiWaktuSimpan(calon);
          renderLaporan(container);
        });
      });
      var mPrev = document.getElementById('sc01-media-prev');
      if (mPrev) mPrev.addEventListener('click', function () {
        if (state.halMedia > 1) { state.halMedia -= 1; perbaruiWaktuSimpan(calon); renderLaporan(container); }
      });
      var mNext = document.getElementById('sc01-media-next');
      if (mNext) mNext.addEventListener('click', function () {
        state.halMedia += 1;
        perbaruiWaktuSimpan(calon);
        renderLaporan(container);
      });

      container.querySelectorAll('[data-hapus-media]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var mid = btn.getAttribute('data-hapus-media');
          var target = (calon.media || []).find(function (m) { return m.id === mid; });
          var namaFile = target ? target.nama : 'file ini';
          ui.Modal.open({
            title: 'Hapus file ini?',
            subtitle: namaFile + ' akan dihapus dari laporan ' + calon.nama + '. Anda dapat mengunggahnya kembali kapan saja sebelum laporan dikirim.',
            actionsHtml:
              ui.Button({ label: 'Batal', variant: 'secondary', size: 'M', id: 'sc01-hapus-batal', testId: 'btn-batal-hapus-media' }) +
              ui.Button({ label: 'Hapus File', variant: 'primary', size: 'M', id: 'sc01-hapus-ok', testId: 'btn-konfirm-hapus-media' }),
            onMount: function (overlay) {
              overlay.querySelector('#sc01-hapus-batal').addEventListener('click', function () { ui.Modal.close(); });
              overlay.querySelector('#sc01-hapus-ok').addEventListener('click', function () {
                ui.Modal.close();
                calon.media = (calon.media || []).filter(function (m) { return m.id !== mid; });
                state.pesanUpload = '';
                simpanPerubahan(calon);
                ui.Toast.show(namaFile + ' dihapus.', { variant: 'neutral' });
                renderLaporan(container);
              });
            }
          });
        });
      });
    }

    // Aturan A.3: Gulir otomatis & beri fokus ke isian kosong pertama saat masuk lewat "Lengkapi Sekarang"
    if (state.perluFokusKosong) {
      state.perluFokusKosong = false;
      var targetFokus = null;
      if (state.tab === 'profil') {
        var urutanKosong = hitungDaftarKosongProfil(calon, state.draftProfil, state.profilErrors);
        var pertama = urutanKosong[0];
        if (!pertama && state.profilErrors) {
          var urutanAngka = ['tinggi', 'berat', 'wingspan', 'kecepatanLari', 'loncatanMaks'];
          for (var idxE = 0; idxE < urutanAngka.length; idxE++) {
            if (state.profilErrors[urutanAngka[idxE]]) {
              pertama = urutanAngka[idxE];
              break;
            }
          }
        }
        if (pertama === 'foto') targetFokus = document.getElementById('sc01-foto-btn');
        else if (pertama === 'posisi') targetFokus = container.querySelector('[data-sc01-pos]');
        else if (pertama === 'jenisKelamin') targetFokus = container.querySelector('[data-sc01-jk]');
        else if (pertama === 'tinggi') targetFokus = document.getElementById('sc01-tinggi');
        else if (pertama === 'berat') targetFokus = document.getElementById('sc01-berat');
        else if (pertama === 'wingspan') targetFokus = document.getElementById('sc01-wingspan');
        else if (pertama === 'kecepatanLari') targetFokus = document.getElementById('sc01-lari');
        else if (pertama === 'loncatanMaks') targetFokus = document.getElementById('sc01-loncat');
      } else if (state.tab === 'statistik') {
        targetFokus = document.getElementById('sc01-catat-baru');
      } else if (state.tab === 'media') {
        targetFokus = document.getElementById('sc01-pilih-media-btn');
      }
      if (targetFokus) {
        try { targetFokus.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) {}
        try { targetFokus.focus(); } catch (e) {}
      }
    }
  }

  // =========================================================
  // SC01 — PERIKSA LAPORAN (BELUM LENGKAP, SEBAGIAN, LENGKAP, DIPERBARUI)
  // =========================================================
  function renderPeriksa(container, params) {
    var utils = window.Spiritz.utils;
    var ui = window.Spiritz.ui;
    if (params && params.calonId) state.calonId = params.calonId;
    var calon = window.Spiritz.data.calonPemain.find(function (c) { return c.id === state.calonId; }) || window.Spiritz.data.calonPemain[0];
    if (!state.waktuSimpan) {
      state.waktuSimpan = calon.waktuSimpan || jamSekarang();
    } else if (params && params.calonId) {
      state.waktuSimpan = calon.waktuSimpan || jamSekarang();
    }
    var cek = cekKelengkapan(calon);
    var stat = utils.hitungStatUmum(calon.riwayatLaga);

    var kurangDaftar = [];
    if (!cek.profilOk) kurangDaftar.push('profil');
    if (!cek.statOk) kurangDaftar.push('statistik pertandingan');
    if (!cek.mediaOk) kurangDaftar.push('foto atau video');

    function gabungIndonesia(arr) {
      if (arr.length === 1) return arr[0];
      if (arr.length === 2) return arr[0] + ' dan ' + arr[1];
      return arr.slice(0, -1).join(', ') + ', dan ' + arr[arr.length - 1];
    }

    // Kartu 1: Profil Calon Pemain
    var adaErrorProfilPeriksa = hitungJumlahErrorProfil() > 0 && state.draftProfil && state.draftProfil.calonId === calon.id;
    var pesanProfilBelum = adaErrorProfilPeriksa
      ? '<strong>Profil belum lengkap.</strong> Ada isian yang salah format.'
      : '<strong>Profil belum dilengkapi.</strong> Nama dan tim terakhir sudah diisi pelatih. Foto, posisi, jenis kelamin, data fisik, dan kemampuan atletik masih kosong.';

    var kartuProfilHtml = !cek.profilOk
      ? ui.Card({
          className: 'sc01-review-incomplete',
          content:
            '<div class="sc01-review-row">' +
              '<div class="flex-col-sm flex-1">' +
                '<div class="sc01-card-title-row">' +
                  '<span class="text-body-semibold">Profil Calon Pemain</span>' +
                  '<span class="sc01-wajib-chip text-caption-semibold">Wajib diisi</span>' +
                '</div>' +
                '<div class="sc01-field-warn text-body-small">' +
                  '<span class="sc01-err-bang text-overline" aria-hidden="true">!</span> ' +
                  '<span>' + pesanProfilBelum + '</span>' +
                '</div>' +
              '</div>' +
              ui.Button({
                label: 'Lengkapi Sekarang',
                variant: 'primary',
                size: 'M',
                testId: 'btn-lengkapi-profil',
                attrs: { 'data-lengkapi': 'profil' }
              }) +
            '</div>'
        })
      : ui.Card({
          content:
            '<div class="flex-between">' +
              '<span class="text-body-small-semibold">Profil Calon Pemain</span>' +
              ui.Button({ label: 'Perbaiki', variant: 'link', testId: 'btn-perbaiki-profil', attrs: { 'data-perbaiki': 'profil' } }) +
            '</div>' +
            '<div class="sc04-profile-cols">' +
              '<div class="sc04-profile-col">' +
                '<div class="player-card-head">' +
                  ui.PlayerAvatar(calon, { size: 'md' }) +
                  '<div class="flex-col-sm">' +
                    '<div class="text-body-small-semibold">' + calon.nama + '</div>' +
                    '<div class="text-caption text-muted">' + calon.timTerakhir + '</div>' +
                  '</div>' +
                '</div>' +
                '<div class="sc04-kv-list">' +
                  '<div class="kv-row text-body-small"><span class="text-muted">Posisi</span><span><strong>' + (calon.posisi || '-') + '</strong>' + renderBadgeDiperbarui('posisi') + '</span></div>' +
                  '<div class="kv-row text-body-small"><span class="text-muted">Jenis Kelamin</span><span><strong>' + (calon.jenisKelamin || '-') + '</strong>' + renderBadgeDiperbarui('jenisKelamin') + '</span></div>' +
                '</div>' +
              '</div>' +
              '<div class="sc04-profile-col">' +
                '<div class="text-caption-semibold">Data Fisik</div>' +
                '<div class="sc04-kv-list">' +
                  '<div class="kv-row text-body-small"><span class="text-muted">Tinggi Badan</span><span><strong class="tabular-nums">' + calon.tinggi + ' cm</strong>' + renderBadgeDiperbarui('tinggi') + '</span></div>' +
                  '<div class="kv-row text-body-small"><span class="text-muted">Berat Badan</span><span><strong class="tabular-nums">' + calon.berat + ' kg</strong>' + renderBadgeDiperbarui('berat') + '</span></div>' +
                  '<div class="kv-row text-body-small"><span class="text-muted">Wingspan</span><span><strong class="tabular-nums">' + calon.wingspan + ' cm</strong>' + renderBadgeDiperbarui('wingspan') + '</span></div>' +
                '</div>' +
              '</div>' +
              '<div class="sc04-profile-col">' +
                '<div class="text-caption-semibold">Kemampuan Atletik</div>' +
                '<div class="sc04-kv-list">' +
                  '<div class="kv-row text-body-small"><span class="text-muted">Kecepatan Lari</span><span><strong class="tabular-nums">' + utils.formatAngka(calon.kecepatanLari, 1) + ' detik</strong>' + renderBadgeDiperbarui('kecepatanLari') + '</span></div>' +
                  '<div class="kv-row text-body-small"><span class="text-muted">Tinggi Loncatan Maksimal</span><span><strong class="tabular-nums">' + calon.loncatanMaks + ' cm</strong>' + renderBadgeDiperbarui('loncatanMaks') + '</span></div>' +
                '</div>' +
              '</div>' +
            '</div>'
        });

    // Kartu 2 & 3: Statistik Umum + Statistik per Pertandingan (atau 1 kartu incomplete)
    var kartuStatHtml = !cek.statOk
      ? ui.Card({
          className: 'sc01-review-incomplete',
          content:
            '<div class="sc01-review-row">' +
              '<div class="flex-col-sm flex-1">' +
                '<div class="sc01-card-title-row">' +
                  '<span class="text-body-semibold">Statistik Pertandingan</span>' +
                  '<span class="sc01-wajib-chip text-caption-semibold">Wajib diisi</span>' +
                '</div>' +
                '<div class="sc01-field-warn text-body-small">' +
                  '<span class="sc01-err-bang text-overline" aria-hidden="true">!</span> ' +
                  '<span><strong>Belum ada pertandingan tercatat.</strong> Laporan baru bisa dikirim setelah minimal satu pertandingan dicatat. Statistik umum akan terisi otomatis.</span>' +
                '</div>' +
              '</div>' +
              ui.Button({
                label: 'Lengkapi Sekarang',
                variant: 'primary',
                size: 'M',
                testId: 'btn-lengkapi-statistik',
                attrs: { 'data-lengkapi': 'statistik' }
              }) +
            '</div>'
        })
      : (
          ui.Card({
            content:
              '<div class="flex-col-sm">' +
                '<div class="text-body-small-semibold">Statistik Umum</div>' +
                '<div class="text-caption text-muted">Dihitung sistem dari statistik per pertandingan.</div>' +
              '</div>' +
              '<div class="flex-col-sm">' +
                '<div class="text-caption-semibold">Statistik Utama</div>' +
                '<div class="sc04-stat-2col">' +
                  '<div class="sc04-kv-list">' +
                    '<div class="kv-row text-body-small"><span class="text-muted">PPG - Poin per pertandingan</span><strong class="tabular-nums">' + utils.formatAngka(stat.ppg, 1) + '</strong></div>' +
                    '<div class="kv-row text-body-small"><span class="text-muted">RPG - Rebound per pertandingan</span><strong class="tabular-nums">' + utils.formatAngka(stat.rpg, 1) + '</strong></div>' +
                    '<div class="kv-row text-body-small"><span class="text-muted">APG - Assist per pertandingan</span><strong class="tabular-nums">' + utils.formatAngka(stat.apg, 1) + '</strong></div>' +
                  '</div>' +
                  '<div class="sc04-kv-list">' +
                    '<div class="kv-row text-body-small"><span class="text-muted">BPG - Block per pertandingan</span><strong class="tabular-nums">' + utils.formatAngka(stat.bpg, 1) + '</strong></div>' +
                    '<div class="kv-row text-body-small"><span class="text-muted">SPG - Steal per pertandingan</span><strong class="tabular-nums">' + utils.formatAngka(stat.spg, 1) + '</strong></div>' +
                    '<div class="kv-row text-body-small"><span class="text-muted">TPG - Turnover per pertandingan</span><strong class="tabular-nums">' + utils.formatAngka(stat.tpg, 1) + '</strong></div>' +
                  '</div>' +
                '</div>' +
              '</div>' +
              '<div class="sc04-shoot-3col">' +
                '<div class="sc04-kv-list">' +
                  '<div class="text-caption-semibold">Tembakan Lapangan (FG)</div>' +
                  '<div class="kv-row text-body-small"><span class="text-muted">FG%</span><strong class="tabular-nums">' + utils.formatPersen(stat.fg, stat.fga, 1) + '</strong></div>' +
                  '<div class="kv-row text-body-small"><span class="text-muted">FG / FGA</span><strong class="tabular-nums">' + stat.fg + ' / ' + stat.fga + '</strong></div>' +
                '</div>' +
                '<div class="sc04-kv-list">' +
                  '<div class="text-caption-semibold">Tembakan 3 Poin (3P)</div>' +
                  '<div class="kv-row text-body-small"><span class="text-muted">3P%</span><strong class="tabular-nums">' + utils.formatPersen(stat.p3, stat.p3a, 1) + '</strong></div>' +
                  '<div class="kv-row text-body-small"><span class="text-muted">3P / 3PA</span><strong class="tabular-nums">' + stat.p3 + ' / ' + stat.p3a + '</strong></div>' +
                '</div>' +
                '<div class="sc04-kv-list">' +
                  '<div class="text-caption-semibold">Lemparan Bebas (FT)</div>' +
                  '<div class="kv-row text-body-small"><span class="text-muted">FT%</span><strong class="tabular-nums">' + utils.formatPersen(stat.ft, stat.fta, 1) + '</strong></div>' +
                  '<div class="kv-row text-body-small"><span class="text-muted">FT / FTA</span><strong class="tabular-nums">' + stat.ft + ' / ' + stat.fta + '</strong></div>' +
                '</div>' +
              '</div>'
          }) +
          ui.Card({
            content:
              '<div class="flex-between">' +
                '<span class="text-body-small-semibold">Statistik per Pertandingan</span>' +
                ui.Button({ label: 'Perbaiki', variant: 'link', testId: 'btn-perbaiki-statistik', attrs: { 'data-perbaiki': 'statistik' } }) +
              '</div>' +
              '<div class="pl04-table-scroll">' +
                '<table class="sc04-match-table">' +
                  '<thead>' +
                    '<tr class="text-caption">' +
                      '<th>Pertandingan</th><th>Tempat dan Kategori</th>' +
                      '<th class="num">Point</th><th class="num">Assist</th><th class="num">Rebound</th>' +
                      '<th class="num">FG%</th><th class="num">3P%</th><th class="num">FT%</th>' +
                    '</tr>' +
                  '</thead>' +
                  '<tbody>' +
                    (calon.riwayatLaga || []).map(function (g, idx) {
                      return (
                        '<tr>' +
                          '<td>' +
                            '<div class="text-body-small-semibold">Pertandingan ke-' + (g.nomorLaga || (idx + 1)) + '</div>' +
                            '<div class="text-caption text-muted">' + utils.formatTanggal(g.tanggal, true) + ' · melawan ' + g.lawan + '</div>' +
                          '</td>' +
                          '<td>' +
                            '<div class="text-body-small">' + g.tempat + '</div>' +
                            '<div class="text-caption text-muted">' + g.jenis + '</div>' +
                          '</td>' +
                          '<td class="num"><strong>' + utils.hitungPoin(g) + '</strong></td>' +
                          '<td class="num">' + g.ast + '</td>' +
                          '<td class="num">' + g.reb + '</td>' +
                          '<td class="num">' + utils.formatPersen(g.fg, g.fga, 1) + '</td>' +
                          '<td class="num">' + utils.formatPersen(g.p3, g.p3a, 1) + '</td>' +
                          '<td class="num">' + utils.formatPersen(g.ft, g.fta, 1) + '</td>' +
                        '</tr>'
                      );
                    }).join('') +
                  '</tbody>' +
                '</table>' +
              '</div>' +
              '<div class="text-caption text-muted">Menampilkan ' + (calon.riwayatLaga || []).length + ' dari ' + (calon.riwayatLaga || []).length + ' pertandingan, terbaru di atas. Persentase dihitung sistem.</div>'
          })
        );

    // Kartu 4: Foto atau Video
    var kartuMediaHtml = !cek.mediaOk
      ? ui.Card({
          className: 'sc01-review-incomplete',
          content:
            '<div class="sc01-review-row">' +
              '<div class="flex-col-sm flex-1">' +
                '<div class="sc01-card-title-row">' +
                  '<span class="text-body-semibold">Foto atau Video</span>' +
                  '<span class="sc01-wajib-chip text-caption-semibold">Wajib diisi</span>' +
                '</div>' +
                '<div class="sc01-field-warn text-body-small">' +
                  '<span class="sc01-err-bang text-overline" aria-hidden="true">!</span> ' +
                  '<span><strong>Belum ada foto atau video.</strong> Laporan baru bisa dikirim setelah minimal satu foto atau video diunggah.</span>' +
                '</div>' +
              '</div>' +
              ui.Button({
                label: 'Lengkapi Sekarang',
                variant: 'primary',
                size: 'M',
                testId: 'btn-lengkapi-media',
                attrs: { 'data-lengkapi': 'media' }
              }) +
            '</div>'
        })
      : ui.Card({
          content:
            '<div class="flex-between">' +
              '<span class="text-body-small-semibold">Foto atau Video</span>' +
              ui.Button({ label: 'Perbaiki', variant: 'link', testId: 'btn-perbaiki-media', attrs: { 'data-perbaiki': 'media' } }) +
            '</div>' +
            '<div class="sc01-review-media-grid">' +
              calon.media.slice(0, 4).map(function (m) {
                return (
                  '<button type="button" class="sc01-review-media-card sc01-review-media-btn" data-pratinjau-periksa="' + m.id + '" data-testid="btn-pratinjau-periksa-' + m.id + '">' +
                    '<div class="sc01-review-media-thumb">' + renderMediaVisual(m, true) + '</div>' +
                    '<div class="flex-between">' +
                      '<span class="text-caption-semibold">' + m.nama + '</span>' +
                      '<span class="text-caption text-muted">' + m.jenis + '</span>' +
                    '</div>' +
                  '</button>'
                );
              }).join('') +
            '</div>'
        });

    var bannerKirimGagalHtml = state.kirimGagal
      ? ui.Banner({
          variant: 'error',
          message: 'Laporan gagal dikirim karena koneksi terputus. Isian Anda masih tersimpan, periksa koneksi lalu coba kirim lagi.'
        })
      : '';

    var introAtauBannerHtml = state.perbaikanDisimpan
      ? ui.Banner({
          variant: 'success',
          message: '<strong>Perbaikan disimpan.</strong> Ringkasan laporan sudah diperbarui. Periksa ulang isi laporan sebelum mengirim.'
        })
      : '<div class="text-body-small"><strong>Pratinjau laporan sebelum dikirim ke pelatih.</strong> Jika ada yang salah, pilih <strong>Perbaiki</strong> pada bagian tersebut.</div>';

    container.innerHTML =
      '<div class="pl03-top-block">' +
        ui.Button({
          label: '‹ Kembali ke Laporan',
          variant: 'secondary',
          size: 'M',
          id: 'sc01-kembali-lap',
          testId: 'btn-kembali-laporan'
        }) +
        '<div class="page-header-copy">' +
          '<h1 class="page-title text-h3">Periksa Laporan</h1>' +
          '<p class="page-subtitle text-body-small">' + calon.nama + ' · ' + calon.timTerakhir + '</p>' +
        '</div>' +
      '</div>' +

      bannerKirimGagalHtml +
      introAtauBannerHtml +

      kartuProfilHtml +
      kartuStatHtml +
      kartuMediaHtml +

      '<div class="sc01-footer-bar">' +
        ui.Button({ label: 'Kembali', variant: 'secondary', size: 'M', id: 'sc01-periksa-batal', testId: 'btn-kembali' }) +
        '<div class="sc01-footer-right">' +
          (!cek.semuaOk
            ? '<span class="text-body-small text-muted">Kirim Laporan belum bisa dipakai: ' + gabungIndonesia(kurangDaftar) + ' belum diisi.</span>'
            : '') +
          ui.Button({
            label: 'Kirim Laporan',
            variant: 'primary',
            size: 'M',
            id: 'sc01-kirim',
            disabled: !cek.semuaOk,
            testId: 'btn-kirim-laporan',
            track: 'SC01 Kirim Laporan'
          }) +
        '</div>' +
      '</div>';

    document.getElementById('sc01-kembali-lap').addEventListener('click', function () {
      state.perbaikanDisimpan = false;
      state.fieldDiperbarui = {};
      window.Spiritz.navigate('sc01-laporan', { calonId: calon.id, modePerbaiki: '' });
    });
    document.getElementById('sc01-periksa-batal').addEventListener('click', function () {
      state.perbaikanDisimpan = false;
      state.fieldDiperbarui = {};
      window.Spiritz.navigate('sc01-laporan', { calonId: calon.id, modePerbaiki: '' });
    });

    container.querySelectorAll('[data-lengkapi]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.perbaikanDisimpan = false;
        state.fieldDiperbarui = {};
        state.tampilkanBelumLengkap = true;
        state.perluFokusKosong = true;
        window.Spiritz.navigate('sc01-laporan', {
          calonId: calon.id,
          tab: btn.getAttribute('data-lengkapi'),
          modePerbaiki: '',
          lengkapi: '1'
        });
      });
    });

    container.querySelectorAll('[data-perbaiki]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var tabTarget = btn.getAttribute('data-perbaiki');
        state.perbaikanDisimpan = false;
        state.fieldDiperbarui = {};
        if (tabTarget === 'profil') {
          state.snapshotProfil = buatSnapshotProfil(calon);
          window.Spiritz.navigate('sc01-laporan', { calonId: calon.id, tab: 'profil', modePerbaiki: 'profil' });
        } else {
          window.Spiritz.navigate('sc01-laporan', { calonId: calon.id, tab: tabTarget, modePerbaiki: '' });
        }
      });
    });

    container.querySelectorAll('[data-pratinjau-periksa]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var mid = btn.getAttribute('data-pratinjau-periksa');
        var target = (calon.media || []).find(function (m) { return m.id === mid; });
        bukaPratinjauMedia(target);
      });
    });

    var btnKirim = document.getElementById('sc01-kirim');
    if (btnKirim && cek.semuaOk) {
      btnKirim.addEventListener('click', function () {
        ui.Modal.open({
          title: 'Kirim laporan ke pelatih?',
          subtitle: 'Laporan untuk ' + calon.nama + ' akan langsung dapat dibaca pelatih dan tidak dapat diubah lagi setelah dikirim.',
          actionsHtml:
            ui.Button({ label: 'Batal', variant: 'secondary', size: 'M', id: 'sc01-modal-batal', testId: 'btn-batal-kirim' }) +
            ui.Button({ label: 'Ya, Kirim Laporan', variant: 'primary', size: 'M', id: 'sc01-modal-konfirm', testId: 'btn-konfirmasi-kirim' }),
          onMount: function (overlay) {
            overlay.querySelector('#sc01-modal-batal').addEventListener('click', function () { ui.Modal.close(); });
            overlay.querySelector('#sc01-modal-konfirm').addEventListener('click', function () {
              ui.Modal.close();
              cekKoneksiUnggah(function () {
                state.kirimGagal = false;
                calon.statusLaporan = 'terkirim';
                state.perbaikanDisimpan = false;
                state.fieldDiperbarui = {};
                state.tampilkanBelumLengkap = false;
                state.perluFokusKosong = false;
                if (window.Spiritz.storage) {
                  window.Spiritz.storage.save();
                }
                ui.Toast.show('Laporan berhasil dikirim.');
                window.Spiritz.navigate('sc01-terkirim', { calonId: calon.id });
              }, function () {
                state.kirimGagal = true;
                renderPeriksa(container, params);
              });
            });
          }
        });
      });
    }
  }

  // =========================================================
  // SC01 — LAPORAN BERHASIL DIKIRIM (LAYAR 7 TAHAP 2)
  // =========================================================
  function renderTerkirim(container, params) {
    var ui = window.Spiritz.ui;
    if (params && params.calonId) state.calonId = params.calonId;
    var calon = window.Spiritz.data.calonPemain.find(function (c) { return c.id === state.calonId; }) || window.Spiritz.data.calonPemain[0];
    if (!state.waktuSimpan) {
      state.waktuSimpan = calon.waktuSimpan || jamSekarang();
    } else if (params && params.calonId) {
      state.waktuSimpan = calon.waktuSimpan || jamSekarang();
    }

    container.innerHTML =
      '<div class="page-header">' +
        '<div class="page-header-copy">' +
          '<h1 class="page-title text-h3">Buat Laporan Scout</h1>' +
          '<p class="page-subtitle text-body-small">' + calon.nama + ' · ' + calon.timTerakhir + '</p>' +
        '</div>' +
      '</div>' +

      ui.Card({
        className: 'sc04-success-card',
        content:
          '<div class="sc04-success-circle">' + ui.icon('check', 20) + '</div>' +
          '<div class="text-body-semibold">Laporan berhasil dikirim</div>' +
          '<p class="text-body-small text-muted sc04-success-sub">Laporan ' + calon.nama + ' sudah disimpan dan dapat dibaca pelatih.</p>'
      }) +

      '<div class="sc04-bottom-actions">' +
        ui.Button({
          label: 'Kembali ke Daftar Tugas Pantauan',
          variant: 'secondary',
          size: 'M',
          id: 'sc01-terkirim-daftar',
          testId: 'btn-kembali-daftar',
          track: 'SC01 Kembali ke Daftar Tugas Pantauan'
        }) +
        ui.Button({
          label: 'Beri Rekomendasi untuk ' + calon.nama,
          variant: 'primary',
          size: 'M',
          id: 'sc01-terkirim-rekom',
          testId: 'btn-beri-rekomendasi',
          track: 'SC01 Beri Rekomendasi untuk ' + calon.nama
        }) +
      '</div>';

    document.getElementById('sc01-terkirim-daftar').addEventListener('click', function () {
      window.Spiritz.navigate('sc02-daftar');
    });
    document.getElementById('sc01-terkirim-rekom').addEventListener('click', function () {
      window.Spiritz.navigate('sc04-form', { calonId: calon.id });
    });
  }

  window.Spiritz.pages.sc01 = {
    render: function (container, route, params) {
      if (route === 'sc01-periksa') renderPeriksa(container, params);
      else if (route === 'sc01-terkirim') renderTerkirim(container, params);
      else renderLaporan(container, params);
    }
  };
})();
