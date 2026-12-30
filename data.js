/* =========================================================
   DATA DUMMY & FUNGSI HITUNG STATISTIK — TIM BASKET SPIRITZ
   Satu sumber data bersama untuk semua peran (Pelatih, Staff Data, Scout):
   - pertandinganTim: daftar utama 46 pertandingan tim (terbaru di atas)
   - pemainTim: 15 pemain dengan riwayatLaga ternormalisasi (idPertandingan, peran, status, stat)
   - timLawan, daftarScout, calonPemain, gradeRekomendasi
   ========================================================= */

window.Spiritz = window.Spiritz || {};

(function () {
  // Helper buat inisial nama (contoh: "Andi Saputra" -> "AS")
  function buatInisial(nama) {
    var bagian = String(nama || '').trim().split(/\s+/);
    if (bagian.length === 1) return bagian[0].slice(0, 2).toUpperCase();
    return (bagian[0][0] + bagian[bagian.length - 1][0]).toUpperCase();
  }

  // Hitung poin basket: FG sudah termasuk 3P, jadi PTS = FG*2 + 3P + FT
  function hitungPoin(stat) {
    if (!stat) return 0;
    return (Number(stat.fg) || 0) * 2 + (Number(stat.p3) || 0) + (Number(stat.ft) || 0);
  }

  // Hitung persentase tembakan (null jika percobaan = 0)
  function hitungPersen(masuk, coba) {
    if (!coba || coba <= 0) return null;
    return (masuk / coba) * 100;
  }

  // Format angka desimal memakai koma ala Indonesia
  function formatAngka(nilai, desimal) {
    if (nilai === null || nilai === undefined || isNaN(nilai)) return '-';
    var d = desimal === undefined ? 1 : desimal;
    return Number(nilai).toFixed(d).replace('.', ',');
  }

  // Format persentase; tampilkan "-" jika belum ada percobaan
  function formatPersen(masuk, coba, desimal) {
    var pct = hitungPersen(masuk, coba);
    if (pct === null) return '-';
    var d = desimal === undefined ? 1 : desimal;
    return pct.toFixed(d).replace('.', ',') + '%';
  }

  var BULAN_PANJANG = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
  ];
  var BULAN_SINGKAT = [
    'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
    'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'
  ];

  function formatTanggal(isoDate, singkat) {
    if (!isoDate) return '-';
    var p = isoDate.split('-');
    if (p.length !== 3) return isoDate;
    var tgl = parseInt(p[2], 10);
    var bln = parseInt(p[1], 10) - 1;
    var thn = p[0];
    var daftar = singkat ? BULAN_SINGKAT : BULAN_PANJANG;
    return tgl + ' ' + (daftar[bln] || '') + ' ' + thn;
  }

  function adalahTurun(g) {
    if (!g) return false;
    if (g.status !== undefined) return g.status === 'Turun';
    return g.bermain !== false;
  }

  // Gabungkan baris riwayatLaga pemain dengan metadata dari pertandinganTim (tanggal, lawan, tempat, jenis)
  function ambilRiwayatLengkap(pemain) {
    var daftar = (pemain && pemain.riwayatLaga) || [];
    var petaLaga = {};
    var semuaLaga = (window.Spiritz.data && window.Spiritz.data.pertandinganTim) || [];
    semuaLaga.forEach(function (m) { petaLaga[m.id] = m; });

    return daftar.map(function (r) {
      var mid = r.idPertandingan || r.matchId;
      var meta = mid ? petaLaga[mid] : null;
      var turun = adalahTurun(r);
      return {
        idPertandingan: mid,
        matchId: mid,
        tanggal: (meta && meta.tanggal) || r.tanggal || '',
        lawan: (meta && meta.lawan) || r.lawan || '-',
        tempat: (meta && meta.tempat) || r.tempat || '-',
        jenis: (meta && meta.jenis) || r.jenis || '-',
        skorSpiritz: meta ? meta.skorSpiritz : null,
        skorLawan: meta ? meta.skorLawan : null,
        peran: r.peran || r.lineup || 'Cadangan',
        lineup: r.peran || r.lineup || 'Cadangan',
        status: r.status || (turun ? 'Turun' : 'Tidak turun'),
        bermain: turun,
        fg: turun ? (Number(r.fg) || 0) : null,
        fga: turun ? (Number(r.fga) || 0) : null,
        p3: turun ? (Number(r.p3) || 0) : null,
        p3a: turun ? (Number(r.p3a) || 0) : null,
        ft: turun ? (Number(r.ft) || 0) : null,
        fta: turun ? (Number(r.fta) || 0) : null,
        reb: turun ? (Number(r.reb) || 0) : null,
        ast: turun ? (Number(r.ast) || 0) : null,
        stl: turun ? (Number(r.stl) || 0) : null,
        blk: turun ? (Number(r.blk) || 0) : null,
        to: turun ? (Number(r.to) || 0) : null
      };
    });
  }

  // Hitung statistik umum hanya dari pertandingan berstatus "Turun"
  function hitungStatUmum(riwayatLaga) {
    var lagaMain = (riwayatLaga || []).filter(adalahTurun);
    var jml = lagaMain.length;
    if (jml === 0) {
      return {
        jumlahLaga: 0,
        ppg: null, rpg: null, apg: null, bpg: null, spg: null, tpg: null,
        fg: 0, fga: 0, fgPct: null,
        p3: 0, p3a: 0, p3Pct: null,
        ft: 0, fta: 0, ftPct: null
      };
    }

    var totPts = 0, totReb = 0, totAst = 0, totBlk = 0, totStl = 0, totTo = 0;
    var totFg = 0, totFga = 0, tot3p = 0, tot3pa = 0, totFt = 0, totFta = 0;

    lagaMain.forEach(function (g) {
      totPts += hitungPoin(g);
      totReb += Number(g.reb) || 0;
      totAst += Number(g.ast) || 0;
      totBlk += Number(g.blk) || 0;
      totStl += Number(g.stl) || 0;
      totTo += Number(g.to) || 0;
      totFg += Number(g.fg) || 0;
      totFga += Number(g.fga) || 0;
      tot3p += Number(g.p3) || 0;
      tot3pa += Number(g.p3a) || 0;
      totFt += Number(g.ft) || 0;
      totFta += Number(g.fta) || 0;
    });

    return {
      jumlahLaga: jml,
      ppg: totPts / jml,
      rpg: totReb / jml,
      apg: totAst / jml,
      bpg: totBlk / jml,
      spg: totStl / jml,
      tpg: totTo / jml,
      fg: totFg,
      fga: totFga,
      fgPct: hitungPersen(totFg, totFga),
      p3: tot3p,
      p3a: tot3pa,
      p3Pct: hitungPersen(tot3p, tot3pa),
      ft: totFt,
      fta: totFta,
      ftPct: hitungPersen(totFt, totFta)
    };
  }

  // =========================================================
  // A. DAFTAR UTAMA 46 PERTANDINGAN TIM (urut terbaru di atas, berakhir 14 Nov 2026)
  // =========================================================
  function buatPertandinganTim() {
    var m1TimSendiri = [
      { playerId: 'p1', nomor: 4, nama: 'Andi Saputra', peran: 'Starter', turun: true, fg: 7, fga: 14, p3: 2, p3a: 5, ft: 2, fta: 2, reb: 5, ast: 4, stl: 2, blk: 0, to: 3 },
      { playerId: 'p3', nomor: 5, nama: 'Bayu Pratama', peran: 'Starter', turun: true, fg: 6, fga: 12, p3: 2, p3a: 6, ft: 0, fta: 0, reb: 4, ast: 2, stl: 1, blk: 0, to: 2 },
      { playerId: 'p2', nomor: 10, nama: 'Bagas Wicaksono', peran: 'Starter', turun: true, fg: 4, fga: 9, p3: 1, p3a: 3, ft: 2, fta: 4, reb: 6, ast: 3, stl: 1, blk: 1, to: 1 },
      { playerId: 'p4', nomor: 14, nama: 'Dimas Hartono', peran: 'Starter', turun: true, fg: 6, fga: 11, p3: 1, p3a: 2, ft: 2, fta: 2, reb: 8, ast: 1, stl: 0, blk: 2, to: 2 },
      { playerId: 'p5', nomor: 15, nama: 'Eko Wijaya', peran: 'Starter', turun: true, fg: 5, fga: 8, p3: 0, p3a: 0, ft: 0, fta: 2, reb: 9, ast: 1, stl: 0, blk: 3, to: 1 },
      { playerId: 'p12', nomor: 3, nama: 'Rizky Pratama', peran: 'Cadangan', turun: true, fg: 2, fga: 5, p3: 0, p3a: 1, ft: 2, fta: 2, reb: 2, ast: 5, stl: 2, blk: 0, to: 1 },
      { playerId: 'p7', nomor: 7, nama: 'Galih Ramadhan', peran: 'Cadangan', turun: true, fg: 2, fga: 4, p3: 0, p3a: 1, ft: 0, fta: 0, reb: 3, ast: 1, stl: 1, blk: 0, to: 0 },
      { playerId: 'p6', nomor: 8, nama: 'Fajar Nugroho', peran: 'Cadangan', turun: true, fg: 2, fga: 5, p3: 1, p3a: 2, ft: 0, fta: 0, reb: 2, ast: 2, stl: 1, blk: 0, to: 1 },
      { playerId: 'p9', nomor: 9, nama: 'Kevin Wijaya', peran: 'Cadangan', turun: true, fg: 1, fga: 3, p3: 1, p3a: 3, ft: 0, fta: 0, reb: 1, ast: 1, stl: 0, blk: 0, to: 0 },
      { playerId: 'p10', nomor: 11, nama: 'Raka Aditya', peran: 'Cadangan', turun: true, fg: 1, fga: 2, p3: 0, p3a: 0, ft: 0, fta: 0, reb: 2, ast: 1, stl: 0, blk: 0, to: 1 },
      { playerId: 'p8', nomor: 12, nama: 'Hendra Kusuma', peran: 'Cadangan', turun: false, fg: 0, fga: 0, p3: 0, p3a: 0, ft: 0, fta: 0, reb: 0, ast: 0, stl: 0, blk: 0, to: 0 },
      { playerId: 'p11', nomor: 21, nama: 'Rizky Maulana', peran: 'Cadangan', turun: false, fg: 0, fga: 0, p3: 0, p3a: 0, ft: 0, fta: 0, reb: 0, ast: 0, stl: 0, blk: 0, to: 0 }
    ];

    var m1TimLawan = [
      { nomor: 3, nama: 'Aldi Firmansyah', peran: 'Starter', turun: true, fg: 6, fga: 14, p3: 2, p3a: 5, ft: 2, fta: 3, reb: 4, ast: 5, stl: 2, blk: 0, to: 3 },
      { nomor: 6, nama: 'Satria Nugraha', peran: 'Starter', turun: true, fg: 5, fga: 11, p3: 1, p3a: 3, ft: 3, fta: 4, reb: 7, ast: 2, stl: 1, blk: 1, to: 2 },
      { nomor: 8, nama: 'Arga Wibowo', peran: 'Starter', turun: true, fg: 4, fga: 10, p3: 1, p3a: 4, ft: 2, fta: 2, reb: 5, ast: 1, stl: 1, blk: 0, to: 2 },
      { nomor: 10, nama: 'Bagas Saputro', peran: 'Starter', turun: true, fg: 5, fga: 9, p3: 0, p3a: 1, ft: 1, fta: 2, reb: 8, ast: 1, stl: 0, blk: 2, to: 2 },
      { nomor: 13, nama: 'Reza Mahendra', peran: 'Starter', turun: true, fg: 4, fga: 8, p3: 0, p3a: 0, ft: 2, fta: 4, reb: 9, ast: 0, stl: 0, blk: 2, to: 1 },
      { nomor: 2, nama: 'Tito Hakim', peran: 'Cadangan', turun: true, fg: 2, fga: 5, p3: 1, p3a: 2, ft: 0, fta: 0, reb: 2, ast: 3, stl: 1, blk: 0, to: 1 },
      { nomor: 5, nama: 'Wahyu Hidayat', peran: 'Cadangan', turun: true, fg: 1, fga: 4, p3: 0, p3a: 2, ft: 2, fta: 2, reb: 3, ast: 1, stl: 0, blk: 0, to: 1 },
      { nomor: 9, nama: 'Dhani Pratama', peran: 'Cadangan', turun: true, fg: 2, fga: 4, p3: 0, p3a: 1, ft: 0, fta: 0, reb: 1, ast: 1, stl: 2, blk: 0, to: 0 },
      { nomor: 11, nama: 'Kevin Alamsyah', peran: 'Cadangan', turun: false, fg: 0, fga: 0, p3: 0, p3a: 0, ft: 0, fta: 0, reb: 0, ast: 0, stl: 0, blk: 0, to: 0 }
    ];

    var m1Riwayat = [
      { id: 'c1', waktu: '20:41', tim: 'Tim Sendiri', nomor: 14, nama: 'Dimas Hartono', kejadian: '3P Masuk' },
      { id: 'c2', waktu: '20:40', tim: 'Tim Lawan', nomor: 6, nama: 'Satria Nugraha', kejadian: 'Rebound' },
      { id: 'c3', waktu: '20:38', tim: 'Tim Sendiri', nomor: 4, nama: 'Andi Saputra', kejadian: 'Assist' },
      { id: 'c4', waktu: '20:36', tim: 'Tim Lawan', nomor: 3, nama: 'Aldi Firmansyah', kejadian: 'FG Gagal' },
      { id: 'c5', waktu: '20:35', tim: 'Tim Lawan', nomor: 9, nama: 'Dhani Pratama', kejadian: 'Steal' }
    ];

    var daftar = [
      { id: 'm1', tanggal: '2026-11-14', lawan: 'Garuda Muda', tempat: 'GOR Utama', jenis: 'Liga', skorSpiritz: 70, skorLawan: 66, status: 'Selesai', timSendiri: m1TimSendiri, timLawan: m1TimLawan, riwayatCatatan: m1Riwayat },
      { id: 'm2', tanggal: '2026-11-07', lawan: 'Elang Putih', tempat: 'GOR Selatan', jenis: 'Turnamen', skorSpiritz: 72, skorLawan: 68, status: 'Selesai', timSendiri: [], timLawan: [], riwayatCatatan: [] },
      { id: 'm3', tanggal: '2026-10-31', lawan: 'Satria Jaya', tempat: 'GOR Utama', jenis: 'Friendly/Sparring', skorSpiritz: 65, skorLawan: 70, status: 'Selesai', timSendiri: [], timLawan: [], riwayatCatatan: [] },
      { id: 'm4', tanggal: '2026-10-24', lawan: 'Bintang Timur', tempat: 'GOR Barat', jenis: 'Liga', skorSpiritz: 81, skorLawan: 74, status: 'Selesai', timSendiri: [], timLawan: [], riwayatCatatan: [] },
      { id: 'm5', tanggal: '2026-10-17', lawan: 'Rajawali', tempat: 'GOR Selatan', jenis: 'Liga', skorSpiritz: 69, skorLawan: 61, status: 'Selesai', timSendiri: [], timLawan: [], riwayatCatatan: [] },
      { id: 'm6', tanggal: '2026-10-10', lawan: 'Nusa Perkasa', tempat: 'GOR Utama', jenis: 'Liga', skorSpiritz: 74, skorLawan: 68, status: 'Selesai', timSendiri: [], timLawan: [], riwayatCatatan: [] },
      { id: 'm7', tanggal: '2026-10-03', lawan: 'Harimau Biru', tempat: 'GOR Selatan', jenis: 'Turnamen', skorSpiritz: 77, skorLawan: 71, status: 'Selesai', timSendiri: [], timLawan: [], riwayatCatatan: [] },
      { id: 'm8', tanggal: '2026-09-26', lawan: 'Banteng Merah', tempat: 'GOR Utama', jenis: 'Friendly/Sparring', skorSpiritz: 66, skorLawan: 64, status: 'Selesai', timSendiri: [], timLawan: [], riwayatCatatan: [] },
      { id: 'm9', tanggal: '2026-09-19', lawan: 'Tirta Samudra', tempat: 'GOR Barat', jenis: 'Liga', skorSpiritz: 79, skorLawan: 72, status: 'Selesai', timSendiri: [], timLawan: [], riwayatCatatan: [] },
      { id: 'm10', tanggal: '2026-09-12', lawan: 'Macan Putih', tempat: 'GOR Selatan', jenis: 'Liga', skorSpiritz: 71, skorLawan: 65, status: 'Selesai', timSendiri: [], timLawan: [], riwayatCatatan: [] }
    ];

    var poolLama = [
      { lawan: 'Garuda Jaya', tempat: 'GOR Utama', jenis: 'Liga', s1: 73, s2: 67 },
      { lawan: 'Pelita Putra', tempat: 'GOR Timur', jenis: 'Turnamen', s1: 68, s2: 64 },
      { lawan: 'Bima Sakti', tempat: 'GOR Utama', jenis: 'Liga', s1: 75, s2: 70 },
      { lawan: 'Surya Muda', tempat: 'GOR Barat', jenis: 'Liga', s1: 64, s2: 69 },
      { lawan: 'Cendrawasih', tempat: 'GOR Selatan', jenis: 'Friendly/Sparring', s1: 72, s2: 66 },
      { lawan: 'Garuda Muda', tempat: 'GOR Utama', jenis: 'Liga', s1: 76, s2: 71 },
      { lawan: 'Elang Putih', tempat: 'GOR Selatan', jenis: 'Turnamen', s1: 69, s2: 73 },
      { lawan: 'Bintang Timur', tempat: 'GOR Barat', jenis: 'Liga', s1: 78, s2: 68 },
      { lawan: 'Rajawali', tempat: 'GOR Selatan', jenis: 'Liga', s1: 70, s2: 63 },
      { lawan: 'Nusa Perkasa', tempat: 'GOR Utama', jenis: 'Liga', s1: 74, s2: 69 },
      { lawan: 'Harimau Biru', tempat: 'GOR Selatan', jenis: 'Turnamen', s1: 67, s2: 62 },
      { lawan: 'Tirta Samudra', tempat: 'GOR Barat', jenis: 'Liga', s1: 75, s2: 72 }
    ];

    // 36 pertandingan lebih lama (m11..m46), jarak 1 minggu mundur dari 5 Sep 2026
    var dasarMs = new Date('2026-09-05T12:00:00Z').getTime();
    for (var i = 0; i < 36; i++) {
      var tgl = new Date(dasarMs - i * 7 * 86400000).toISOString().slice(0, 10);
      var ref = poolLama[i % poolLama.length];
      daftar.push({
        id: 'm' + (i + 11),
        tanggal: tgl,
        lawan: ref.lawan,
        tempat: ref.tempat,
        jenis: ref.jenis,
        skorSpiritz: ref.s1 + (i % 3),
        skorLawan: ref.s2 + ((i + 1) % 3),
        status: 'Selesai',
        timSendiri: [],
        timLawan: [],
        riwayatCatatan: []
      });
    }
    return daftar;
  }

  var PERTANDINGAN_TIM = buatPertandinganTim();

  // =========================================================
  // B. GENERATOR RIWAYAT PEMAIN TERNORMALISASI
  // Hanya menyimpan: idPertandingan, peran, status, dan statistik
  // =========================================================
  function buatRiwayatLagaPemain(playerId, seed, profil) {
    var m1Map = {};
    (PERTANDINGAN_TIM[0].timSendiri || []).forEach(function (box) {
      if (box.playerId) m1Map[box.playerId] = box;
    });

    // Variasi khusus laga ke-6 s.d. ke-15 (idx >= 5) agar periode pembanding tidak berulang per 5 laga
    var deltaFgPrev = [-1, 0, -1, 1, -2, 0, 1, -1, 2, 0];
    var deltaFgaPrev = [0, 1, 0, 2, -1, 0, 1, 0, 2, -1];
    var deltaP3Prev = [-1, 0, 0, 1, -1, 0, 1, -1, 0, 0];
    var deltaFtPrev = [-1, 0, 1, -1, 0, 0, 1, -1, 0, 1];
    var deltaRebPrev = [-1, 1, -2, 0, -1, 1, 0, -1, 1, 0];
    var deltaAstPrev = [-1, 0, -1, 1, 0, 0, 1, -1, 0, 1];
    var deltaStlPrev = [0, -1, 0, 0, -1, 1, 0, 0, -1, 0];
    var deltaBlkPrev = [0, -1, 0, 0, 0, 1, 0, 0, 0, -1];
    var deltaToPrev = [1, 1, 0, 1, 0, 0, -1, 1, 0, 0];

    return PERTANDINGAN_TIM.slice(0, 15).map(function (m, idx) {
      // Baris 1 (m1 · 14 Nov 2026 vs Garuda Muda): sumber utama dari m1TimSendiri ST01
      if (idx === 0 && m1Map[playerId]) {
        var box = m1Map[playerId];
        if (!box.turun) {
          return {
            idPertandingan: m.id,
            peran: 'Cadangan',
            status: 'Tidak turun',
            fg: null, fga: null, p3: null, p3a: null, ft: null, fta: null,
            reb: null, ast: null, stl: null, blk: null, to: null
          };
        }
        return {
          idPertandingan: m.id,
          peran: box.peran || 'Cadangan',
          status: 'Turun',
          fg: box.fg, fga: box.fga,
          p3: box.p3, p3a: box.p3a,
          ft: box.ft, fta: box.fta,
          reb: box.reb, ast: box.ast,
          stl: box.stl, blk: box.blk, to: box.to
        };
      }

      var tidakTurun = (profil.cadanganSering && idx % 3 === 2) || (seed === 12 && idx === 0);
      var peran = profil.starter && idx !== 4 ? 'Starter' : 'Cadangan';
      if (tidakTurun) {
        return {
          idPertandingan: m.id,
          peran: 'Cadangan',
          status: 'Tidak turun',
          fg: null, fga: null, p3: null, p3a: null, ft: null, fta: null,
          reb: null, ast: null, stl: null, blk: null, to: null
        };
      }

      // Baris 2 s.d. 5 (idx 1..4) — serta idx 0 bagi pemain yang tidak masuk lineup m1 — memakai rumus asli
      if (idx < 5) {
        var v = (seed * 7 + idx * 3) % 5;
        var fg = Math.max(1, profil.fg + (v - 2));
        var fga = Math.max(fg + 2, profil.fga + (v - 2));
        var p3 = Math.min(fg, Math.max(0, profil.p3 + (v % 2 === 0 ? 1 : 0) - 1));
        var p3a = p3 > 0 ? Math.max(p3 + 1, profil.p3a + (v % 3) - 1) : (profil.p3a > 0 ? 1 : 0);
        var ft = Math.max(0, profil.ft + (v % 3) - 1);
        var fta = ft > 0 ? Math.max(ft, profil.fta + (v % 2)) : 0;
        return {
          idPertandingan: m.id,
          peran: peran,
          status: 'Turun',
          fg: fg, fga: fga, p3: p3, p3a: p3a, ft: ft, fta: fta,
          reb: Math.max(0, profil.reb + (v - 2)),
          ast: Math.max(0, profil.ast + (v % 3) - 1),
          stl: Math.max(0, profil.stl + (v % 2 === 0 ? 1 : 0) - 1),
          blk: Math.max(0, profil.blk + (v === 4 ? 1 : 0)),
          to: Math.max(0, profil.to + (v % 3) - 1)
        };
      }

      // Baris 6 s.d. 15 (idx 5..14): variasi terpisah untuk periode pembanding
      var k = (idx - 5 + seed * 3) % 10;
      var fgP = Math.max(1, profil.fg + deltaFgPrev[k]);
      var fgaP = Math.max(fgP + 2, profil.fga + deltaFgaPrev[k]);
      var p3P = Math.min(fgP, Math.max(0, profil.p3 + deltaP3Prev[k]));
      var p3aP = profil.p3a > 0 ? Math.max(p3P + (p3P > 0 ? 1 : 0), profil.p3a + deltaP3Prev[(k + 3) % 10]) : 0;
      var ftP = Math.max(0, profil.ft + deltaFtPrev[k]);
      var ftaP = ftP > 0 ? Math.max(ftP, profil.fta + (deltaFtPrev[(k + 2) % 10] > 0 ? 1 : 0)) : 0;
      return {
        idPertandingan: m.id,
        peran: peran,
        status: 'Turun',
        fg: fgP, fga: fgaP, p3: p3P, p3a: p3aP, ft: ftP, fta: ftaP,
        reb: Math.max(0, profil.reb + deltaRebPrev[k]),
        ast: Math.max(0, profil.ast + deltaAstPrev[k]),
        stl: Math.max(0, profil.stl + deltaStlPrev[k]),
        blk: Math.max(0, profil.blk + deltaBlkPrev[k]),
        to: Math.max(0, profil.to + deltaToPrev[k])
      };
    });
  }

  // C. RIWAYAT ANDI SAPUTRA (46 baris: 41 Turun + 5 Tidak turun)
  // - Baris 1-5 (4 Turun, 1 Tidak turun di m3): Point 15,3, Assist 3,8, FG% 47,1%, 3P% 40,0%, FT% 77,8%, Rebound 4,5, Steal 1,5, Block 0,3, Turnover 2,5
  // - Baris 6-10 (4 Turun, 1 Tidak turun di m8): Point 13,5, Assist 3,8, FG% 44,0%, 3P% 43,8% (7/16, terdekat bulat dari 42,5%), FT% 75,0%, Rebound 4,8, Steal 1,3, Block 0,5, Turnover 3,0
  function bagiRata(total, jumlah) {
    var dasar = Math.floor(total / jumlah);
    var sisa = total - dasar * jumlah;
    var out = [];
    for (var i = 0; i < jumlah; i++) out.push(dasar + (i < sisa ? 1 : 0));
    return out;
  }

  // - Total 41 Turun (PL01 & PL03 Semua Pertandingan): 41 laga, PPG 14,5, RPG 5,2, APG 3,1, BPG 0,6, SPG 1,4, TPG 2,3, FG 210/450 (46,7%), 3P 55/160 (34,4%), FT 120/150 (80,0%)
  function buatRiwayatAndi() {
    var baris = [
      // Baris 1–5 (sesuai screenshot PL03)
      { idPertandingan: 'm1', peran: 'Starter', status: 'Turun', fg: 7, fga: 14, p3: 2, p3a: 5, ft: 2, fta: 2, reb: 5, ast: 4, stl: 2, blk: 0, to: 3 },
      { idPertandingan: 'm2', peran: 'Starter', status: 'Turun', fg: 5, fga: 12, p3: 1, p3a: 4, ft: 3, fta: 4, reb: 4, ast: 6, stl: 1, blk: 1, to: 2 },
      { idPertandingan: 'm3', peran: 'Cadangan', status: 'Tidak turun', fg: null, fga: null, p3: null, p3a: null, ft: null, fta: null, reb: null, ast: null, stl: null, blk: null, to: null },
      { idPertandingan: 'm4', peran: 'Starter', status: 'Turun', fg: 9, fga: 17, p3: 3, p3a: 6, ft: 0, fta: 0, reb: 6, ast: 3, stl: 3, blk: 0, to: 4 },
      { idPertandingan: 'm5', peran: 'Cadangan', status: 'Turun', fg: 3, fga: 8, p3: 0, p3a: 0, ft: 2, fta: 3, reb: 3, ast: 2, stl: 0, blk: 0, to: 1 },

      // Baris 6–10 (4 Turun + 1 Tidak turun di m8; total 4 Turun = 54 PTS, 15 AST, FG 22/50, 3P 7/16, FT 3/4, 19 REB, 5 STL, 2 BLK, 12 TO)
      { idPertandingan: 'm6', peran: 'Starter', status: 'Turun', fg: 6, fga: 13, p3: 2, p3a: 5, ft: 1, fta: 1, reb: 5, ast: 4, stl: 2, blk: 1, to: 3 },
      { idPertandingan: 'm7', peran: 'Starter', status: 'Turun', fg: 5, fga: 12, p3: 2, p3a: 4, ft: 0, fta: 0, reb: 4, ast: 5, stl: 1, blk: 0, to: 3 },
      { idPertandingan: 'm8', peran: 'Cadangan', status: 'Tidak turun', fg: null, fga: null, p3: null, p3a: null, ft: null, fta: null, reb: null, ast: null, stl: null, blk: null, to: null },
      { idPertandingan: 'm9', peran: 'Starter', status: 'Turun', fg: 7, fga: 15, p3: 2, p3a: 5, ft: 2, fta: 3, reb: 6, ast: 3, stl: 1, blk: 1, to: 4 },
      { idPertandingan: 'm10', peran: 'Cadangan', status: 'Turun', fg: 4, fga: 10, p3: 1, p3a: 2, ft: 0, fta: 0, reb: 4, ast: 3, stl: 1, blk: 0, to: 2 }
    ];

    // Baris 11–46 (36 pertandingan: 33 Turun + 3 Tidak turun pada m16, m28, m39)
    // Sisa target untuk 33 Turun: fg=164, fga=349, p3=42, p3a=129, ft=110, fta=137, reb=176, ast=97, stl=46, blk=22, to=72
    var nTurun = 33;
    var arrFg = bagiRata(164, nTurun);
    var arrFga = bagiRata(349, nTurun);
    var arrP3 = bagiRata(42, nTurun);
    var arrP3a = bagiRata(129, nTurun);
    var arrFt = bagiRata(110, nTurun);
    var arrFta = bagiRata(137, nTurun);
    var arrReb = bagiRata(176, nTurun);
    var arrAst = bagiRata(97, nTurun);
    var arrStl = bagiRata(46, nTurun);
    var arrBlk = bagiRata(22, nTurun);
    var arrTo = bagiRata(72, nTurun);

    var dnpIds = { m16: true, m28: true, m39: true };
    var idxTurun = 0;

    for (var k = 11; k <= 46; k++) {
      var mid = 'm' + k;
      if (dnpIds[mid]) {
        baris.push({
          idPertandingan: mid,
          peran: 'Cadangan',
          status: 'Tidak turun',
          fg: null, fga: null, p3: null, p3a: null, ft: null, fta: null,
          reb: null, ast: null, stl: null, blk: null, to: null
        });
      } else {
        baris.push({
          idPertandingan: mid,
          peran: idxTurun % 6 === 5 ? 'Cadangan' : 'Starter',
          status: 'Turun',
          fg: arrFg[idxTurun], fga: arrFga[idxTurun],
          p3: arrP3[idxTurun], p3a: arrP3a[idxTurun],
          ft: arrFt[idxTurun], fta: arrFta[idxTurun],
          reb: arrReb[idxTurun], ast: arrAst[idxTurun],
          stl: arrStl[idxTurun], blk: arrBlk[idxTurun], to: arrTo[idxTurun]
        });
        idxTurun += 1;
      }
    }

    return baris;
  }

  var LAGA_ANDI = buatRiwayatAndi();

  // Generator riwayat ternormalisasi berdasarkan total tepat (menjamin konsistensi m1 dengan ST01 + angka PL04)
  function buatRiwayatTarget(jmlTurun, dnpPos, m1Stat, tot) {
    var sisa = jmlTurun - 1;
    var arrFg = bagiRata(tot.fg - m1Stat.fg, sisa);
    var arrFga = bagiRata(tot.fga - m1Stat.fga, sisa);
    var arrP3 = bagiRata(tot.p3 - m1Stat.p3, sisa);
    var arrP3a = bagiRata(tot.p3a - m1Stat.p3a, sisa);
    var arrFt = bagiRata(tot.ft - m1Stat.ft, sisa);
    var arrFta = bagiRata(tot.fta - m1Stat.fta, sisa);
    var arrReb = bagiRata(tot.reb - m1Stat.reb, sisa);
    var arrAst = bagiRata(tot.ast - m1Stat.ast, sisa);
    var arrStl = bagiRata(tot.stl - m1Stat.stl, sisa);
    var arrBlk = bagiRata(tot.blk - m1Stat.blk, sisa);
    var arrTo = bagiRata(tot.to - m1Stat.to, sisa);

    var dnpMap = {};
    (dnpPos || []).forEach(function (n) { dnpMap[n] = true; });
    var totalSlot = jmlTurun + (dnpPos || []).length;

    var hasil = [{
      idPertandingan: 'm1',
      peran: 'Starter',
      status: 'Turun',
      fg: m1Stat.fg, fga: m1Stat.fga,
      p3: m1Stat.p3, p3a: m1Stat.p3a,
      ft: m1Stat.ft, fta: m1Stat.fta,
      reb: m1Stat.reb, ast: m1Stat.ast,
      stl: m1Stat.stl, blk: m1Stat.blk, to: m1Stat.to
    }];

    var idx = 0;
    for (var k = 2; k <= totalSlot && k <= PERTANDINGAN_TIM.length; k++) {
      var mid = 'm' + k;
      if (dnpMap[k]) {
        hasil.push({
          idPertandingan: mid,
          peran: 'Cadangan',
          status: 'Tidak turun',
          fg: null, fga: null, p3: null, p3a: null, ft: null, fta: null,
          reb: null, ast: null, stl: null, blk: null, to: null
        });
      } else {
        hasil.push({
          idPertandingan: mid,
          peran: idx % 8 === 7 ? 'Cadangan' : 'Starter',
          status: 'Turun',
          fg: arrFg[idx], fga: arrFga[idx],
          p3: arrP3[idx], p3a: arrP3a[idx],
          ft: arrFt[idx], fta: arrFta[idx],
          reb: arrReb[idx], ast: arrAst[idx],
          stl: arrStl[idx], blk: arrBlk[idx], to: arrTo[idx]
        });
        idx += 1;
      }
    }
    return hasil;
  }

  var LAGA_BAYU = buatRiwayatTarget(
    38, [9, 21, 34],
    { fg: 6, fga: 12, p3: 2, p3a: 6, ft: 0, fta: 0, reb: 4, ast: 2, stl: 1, blk: 0, to: 2 },
    { fg: 180, fga: 420, p3: 70, p3a: 190, ft: 60, fta: 80, reb: 152, ast: 84, stl: 38, blk: 11, to: 68 }
  );

  var LAGA_DIMAS = buatRiwayatTarget(
    35, [7, 19, 31],
    { fg: 6, fga: 11, p3: 1, p3a: 2, ft: 2, fta: 2, reb: 8, ast: 1, stl: 0, blk: 2, to: 2 },
    { fg: 150, fga: 300, p3: 5, p3a: 30, ft: 75, fta: 130, reb: 294, ast: 39, stl: 25, blk: 42, to: 53 }
  );

  var LAGA_EKO = buatRiwayatTarget(
    33, [6, 18, 29],
    { fg: 5, fga: 8, p3: 0, p3a: 0, ft: 0, fta: 2, reb: 9, ast: 1, stl: 0, blk: 3, to: 1 },
    { fg: 150, fga: 270, p3: 0, p3a: 2, ft: 60, fta: 110, reb: 300, ast: 30, stl: 13, blk: 59, to: 53 }
  );

  // 15 Pemain Tim Basket Spiritz (kolom foto siap diisi path, mis. 'assets/pemain/andi-saputra.jpg')
  var PEMAIN_TIM = [
    {
      id: 'p1', nomor: 4, nama: 'Andi Saputra', foto: 'assets/pemain/andi-saputra.jpg', posisi: 'Point Guard', jenisKelamin: 'Laki-laki',
      tinggi: 185, berat: 78, wingspan: 192, kecepatanLari: 4.2, loncatanMaks: 70,
      riwayatLaga: LAGA_ANDI
    },
    {
      id: 'p2', nomor: 10, nama: 'Bagas Wicaksono', foto: 'assets/pemain/bagas-wicaksono.jpg', posisi: 'Small Forward', jenisKelamin: 'Laki-laki',
      tinggi: 193, berat: 86, wingspan: 200, kecepatanLari: 4.5, loncatanMaks: 68,
      riwayatLaga: buatRiwayatLagaPemain('p2', 2, { starter: true, fg: 4, fga: 9, p3: 1, p3a: 3, ft: 2, fta: 3, reb: 6, ast: 3, stl: 1, blk: 1, to: 2 })
    },
    {
      id: 'p3', nomor: 5, nama: 'Bayu Pratama', foto: 'assets/pemain/bayu-pratama.jpg', posisi: 'Shooting Guard', jenisKelamin: 'Laki-laki',
      tinggi: 190, berat: 82, wingspan: 196, kecepatanLari: 4.4, loncatanMaks: 66,
      riwayatLaga: LAGA_BAYU
    },
    {
      id: 'p4', nomor: 14, nama: 'Dimas Hartono', foto: 'assets/pemain/dimas-hartono.jpg', posisi: 'Power Forward', jenisKelamin: 'Laki-laki',
      tinggi: 198, berat: 95, wingspan: 205, kecepatanLari: 4.8, loncatanMaks: 62,
      riwayatLaga: LAGA_DIMAS
    },
    {
      id: 'p5', nomor: 15, nama: 'Eko Wijaya', foto: 'assets/pemain/eko-wijaya.jpg', posisi: 'Center', jenisKelamin: 'Laki-laki',
      tinggi: 205, berat: 105, wingspan: 212, kecepatanLari: 5.1, loncatanMaks: 58,
      riwayatLaga: LAGA_EKO
    },
    {
      id: 'p6', nomor: 8, nama: 'Fajar Nugroho', foto: 'assets/pemain/fajar-nugroho.jpg', posisi: 'Small Forward', jenisKelamin: 'Laki-laki',
      tinggi: 191, berat: 84, wingspan: 197, kecepatanLari: 4.5, loncatanMaks: 67,
      riwayatLaga: buatRiwayatLagaPemain('p6', 6, { starter: false, fg: 3, fga: 7, p3: 1, p3a: 3, ft: 1, fta: 2, reb: 3, ast: 2, stl: 1, blk: 0, to: 1 })
    },
    {
      id: 'p7', nomor: 7, nama: 'Galih Ramadhan', foto: 'assets/pemain/galih-ramadhan.jpg', posisi: 'Point Guard', jenisKelamin: 'Laki-laki',
      tinggi: 180, berat: 74, wingspan: 186, kecepatanLari: 4.1, loncatanMaks: 69,
      riwayatLaga: buatRiwayatLagaPemain('p7', 7, { starter: false, fg: 3, fga: 7, p3: 1, p3a: 2, ft: 1, fta: 1, reb: 2, ast: 3, stl: 1, blk: 0, to: 1 })
    },
    {
      id: 'p8', nomor: 12, nama: 'Hendra Kusuma', foto: 'assets/pemain/hendra-kusuma.jpg', posisi: 'Shooting Guard', jenisKelamin: 'Laki-laki',
      tinggi: 188, berat: 80, wingspan: 194, kecepatanLari: 4.4, loncatanMaks: 65,
      riwayatLaga: buatRiwayatLagaPemain('p8', 8, { starter: false, cadanganSering: true, fg: 2, fga: 6, p3: 1, p3a: 3, ft: 1, fta: 1, reb: 2, ast: 1, stl: 1, blk: 0, to: 1 })
    },
    {
      id: 'p9', nomor: 9, nama: 'Kevin Wijaya', foto: 'assets/pemain/kevin-wijaya.jpg', posisi: 'Small Forward', jenisKelamin: 'Laki-laki',
      tinggi: 192, berat: 85, wingspan: 198, kecepatanLari: 4.6, loncatanMaks: 64,
      riwayatLaga: buatRiwayatLagaPemain('p9', 9, { starter: false, fg: 2, fga: 6, p3: 1, p3a: 3, ft: 1, fta: 2, reb: 3, ast: 1, stl: 1, blk: 0, to: 1 })
    },
    {
      id: 'p10', nomor: 11, nama: 'Raka Aditya', foto: 'assets/pemain/raka-aditya.jpg', posisi: 'Shooting Guard', jenisKelamin: 'Laki-laki',
      tinggi: 187, berat: 79, wingspan: 193, kecepatanLari: 4.3, loncatanMaks: 67,
      riwayatLaga: buatRiwayatLagaPemain('p10', 10, { starter: false, fg: 3, fga: 7, p3: 1, p3a: 2, ft: 1, fta: 1, reb: 2, ast: 2, stl: 1, blk: 0, to: 1 })
    },
    {
      id: 'p11', nomor: 21, nama: 'Rizky Maulana', foto: 'assets/pemain/rizky-maulana.jpg', posisi: 'Power Forward', jenisKelamin: 'Laki-laki',
      tinggi: 201, berat: 95, wingspan: 208, kecepatanLari: 4.6, loncatanMaks: 64,
      riwayatLaga: [
        { idPertandingan: 'm1', peran: 'Cadangan', status: 'Tidak turun', fg: null, fga: null, p3: null, p3a: null, ft: null, fta: null, reb: null, ast: null, stl: null, blk: null, to: null }
      ]
    },
    {
      id: 'p12', nomor: 3, nama: 'Rizky Pratama', foto: 'assets/pemain/rizky-pratama.jpg', posisi: 'Point Guard', jenisKelamin: 'Laki-laki',
      tinggi: 182, berat: 75, wingspan: 188, kecepatanLari: 4.2, loncatanMaks: 68,
      riwayatLaga: buatRiwayatLagaPemain('p12', 12, { starter: false, fg: 3, fga: 7, p3: 1, p3a: 2, ft: 2, fta: 2, reb: 2, ast: 4, stl: 2, blk: 0, to: 1 })
    },
    {
      id: 'p13', nomor: 23, nama: 'Satria Mahendra', foto: 'assets/pemain/satria-mahendra.jpg', posisi: 'Center', jenisKelamin: 'Laki-laki',
      tinggi: 203, berat: 101, wingspan: 210, kecepatanLari: 5.0, loncatanMaks: 60,
      riwayatLaga: buatRiwayatLagaPemain('p13', 13, { starter: false, fg: 4, fga: 7, p3: 0, p3a: 0, ft: 1, fta: 2, reb: 7, ast: 1, stl: 0, blk: 1, to: 2 })
    },
    {
      id: 'p14', nomor: 13, nama: 'Teguh Santoso', foto: 'assets/pemain/teguh-santoso.jpg', posisi: 'Power Forward', jenisKelamin: 'Laki-laki',
      tinggi: 195, berat: 90, wingspan: 201, kecepatanLari: 4.7, loncatanMaks: 61,
      riwayatLaga: buatRiwayatLagaPemain('p14', 14, { starter: false, fg: 2, fga: 5, p3: 0, p3a: 1, ft: 1, fta: 2, reb: 4, ast: 1, stl: 0, blk: 1, to: 1 })
    },
    {
      id: 'p15', nomor: 33, nama: 'Yoga Permana', foto: 'assets/pemain/yoga-permana.jpg', posisi: 'Center', jenisKelamin: 'Laki-laki',
      tinggi: 201, berat: 98, wingspan: 208, kecepatanLari: 5.2, loncatanMaks: 57,
      riwayatLaga: [
        { idPertandingan: 'm2', peran: 'Starter', status: 'Turun', fg: 9, fga: 15, p3: 0, p3a: 1, ft: 4, fta: 5, reb: 10, ast: 2, stl: 1, blk: 2, to: 2 },
        { idPertandingan: 'm3', peran: 'Starter', status: 'Turun', fg: 8, fga: 14, p3: 0, p3a: 0, ft: 3, fta: 4, reb: 9, ast: 1, stl: 0, blk: 2, to: 1 },
        { idPertandingan: 'm4', peran: 'Starter', status: 'Turun', fg: 10, fga: 16, p3: 1, p3a: 2, ft: 3, fta: 4, reb: 11, ast: 2, stl: 1, blk: 3, to: 2 },
        { idPertandingan: 'm5', peran: 'Cadangan', status: 'Turun', fg: 8, fga: 13, p3: 0, p3a: 1, ft: 3, fta: 4, reb: 8, ast: 1, stl: 1, blk: 1, to: 2 }
      ]
    },
    {
      id: 'p16', nomor: 24, nama: 'Zidan Alfarizi', foto: 'assets/pemain/zidan-alfarizi.jpg', posisi: 'Center', jenisKelamin: 'Laki-laki',
      tinggi: 199, berat: 94, wingspan: 206, kecepatanLari: 4.9, loncatanMaks: 60,
      riwayatLaga: []
    }
  ];

  // Daftar Tim Lawan beserta roster (untuk ST01-A & ST01-B)
  var TIM_LAWAN = [
    {
      id: 'opp1', nama: 'Garuda Muda',
      pemain: [
        { id: 'op1', nomor: 2, nama: 'Tito Hakim', defaultPeran: 'Cadangan' },
        { id: 'op2', nomor: 3, nama: 'Aldi Firmansyah', defaultPeran: 'Starter' },
        { id: 'op3', nomor: 5, nama: 'Wahyu Hidayat', defaultPeran: 'Cadangan' },
        { id: 'op4', nomor: 6, nama: 'Satria Nugraha', defaultPeran: 'Starter' },
        { id: 'op5', nomor: 8, nama: 'Arga Wibowo', defaultPeran: 'Starter' },
        { id: 'op6', nomor: 9, nama: 'Dhani Pratama', defaultPeran: 'Cadangan' },
        { id: 'op7', nomor: 10, nama: 'Bagas Saputro', defaultPeran: 'Starter' },
        { id: 'op8', nomor: 11, nama: 'Kevin Alamsyah', defaultPeran: 'Cadangan' },
        { id: 'op9', nomor: 13, nama: 'Reza Mahendra', defaultPeran: 'Starter' }
      ]
    },
    {
      id: 'opp2', nama: 'Garuda Jaya',
      pemain: [
        { id: 'gj1', nomor: 1, nama: 'Ilham Akbar', defaultPeran: 'Starter' },
        { id: 'gj2', nomor: 4, nama: 'Naufal Zaki', defaultPeran: 'Starter' },
        { id: 'gj3', nomor: 7, nama: 'Dika Prasetyo', defaultPeran: 'Starter' },
        { id: 'gj4', nomor: 12, nama: 'Yusuf Kurniawan', defaultPeran: 'Starter' },
        { id: 'gj5', nomor: 15, nama: 'Reno Wijaya', defaultPeran: 'Starter' },
        { id: 'gj6', nomor: 20, nama: 'Bramantyo Adi', defaultPeran: 'Cadangan' }
      ]
    },
    {
      id: 'opp3', nama: 'Elang Putih',
      pemain: [
        { id: 'ep1', nomor: 5, nama: 'Raka Suryadi', defaultPeran: 'Starter' },
        { id: 'ep2', nomor: 9, nama: 'Feri Gunawan', defaultPeran: 'Starter' },
        { id: 'ep3', nomor: 11, nama: 'Dani Kurnia', defaultPeran: 'Starter' },
        { id: 'ep4', nomor: 14, nama: 'Iqbal Santosa', defaultPeran: 'Starter' },
        { id: 'ep5', nomor: 22, nama: 'Rifki Ananda', defaultPeran: 'Starter' }
      ]
    },
    { id: 'opp4', nama: 'Bintang Timur', pemain: [] },
    { id: 'opp5', nama: 'Rajawali', pemain: [] },
    { id: 'opp6', nama: 'Nusa Perkasa', pemain: [] },
    { id: 'opp7', nama: 'Harimau Biru', pemain: [] },
    { id: 'opp8', nama: 'Banteng Merah', pemain: [] },
    { id: 'opp9', nama: 'Tirta Samudra', pemain: [] },
    { id: 'opp10', nama: 'Macan Putih', pemain: [] }
  ];

  // 12 Scout beserta beban kerja (untuk PL07 Pilih Scout)
  var DAFTAR_SCOUT = [
    { id: 'sc1', nama: 'Fajar Hidayat', bebanKerja: 1 },
    { id: 'sc2', nama: 'Nadia Safitri', bebanKerja: 2 },
    { id: 'sc3', nama: 'Rendra Wijaya', bebanKerja: 4 },
    { id: 'sc4', nama: 'Sinta Maharani', bebanKerja: 5 },
    { id: 'sc5', nama: 'Bagus Setiawan', bebanKerja: 5 },
    { id: 'sc6', nama: 'Dewi Anggraini', bebanKerja: 6 },
    { id: 'sc7', nama: 'Budi Santoso', bebanKerja: 6 },
    { id: 'sc8', nama: 'Citra Lestari', bebanKerja: 7 },
    { id: 'sc9', nama: 'Hadi Pranoto', bebanKerja: 7 },
    { id: 'sc10', nama: 'Indah Permata', bebanKerja: 8 },
    { id: 'sc11', nama: 'Joko Susilo', bebanKerja: 8 },
    { id: 'sc12', nama: 'Lestari Putri', bebanKerja: 9 }
  ];

  var MEDIA_FOTO_DUMMY = [
    'assets/media/highlight-layup.jpg',
    'assets/media/tembakan-3p.jpg',
    'assets/media/defense-1v1.jpg',
    'assets/media/aksi-liga.jpg',
    'assets/media/latihan-shooting.jpg',
    'assets/media/assist-pass.jpg',
    'assets/media/steal-aksi.jpg',
    'assets/media/free-throw.jpg',
    'assets/media/rebound-duel.jpg',
    'assets/media/dribble-drive.jpg'
  ];

  var MEDIA_VIDEO_DUMMY = [
    { pola: 'Aksi_{depan}_Liga.mp4', ukuran: '5,7 MB', thumbUrl: 'assets/media/aksi-liga.jpg', videoUrl: 'assets/media/aksi-liga.mp4' },
    { pola: 'Latihan_{depan}.mp4', ukuran: '3,7 MB', thumbUrl: 'assets/media/latihan-shooting.jpg', videoUrl: 'assets/media/latihan.mp4' },
    { pola: 'Serangan_Cepat_{depan}.mp4', ukuran: '7,5 MB', thumbUrl: 'assets/media/highlight-layup.jpg', videoUrl: 'assets/media/serangan-cepat.mp4' },
    { pola: 'Defense_{depan}.mp4', ukuran: '18,2 MB', thumbUrl: 'assets/media/defense-1v1.jpg', videoUrl: '' },
    { pola: 'Highlight_{depan}.mp4', ukuran: '18,2 MB', thumbUrl: 'assets/media/highlight-video-thumb.jpg', videoUrl: '' }
  ];

  function buatMediaCalon(depan) {
    var fotos = [];
    for (var i = 1; i <= 10; i++) {
      var itemFoto = {
        id: depan + '_f' + i,
        jenis: 'Foto',
        nama: 'Foto_' + depan + '_' + (i < 10 ? '0' + i : i) + '.jpg',
        ukuran: '1,4 MB'
      };
      if (MEDIA_FOTO_DUMMY[i - 1]) {
        itemFoto.dataUrl = MEDIA_FOTO_DUMMY[i - 1];
      }
      fotos.push(itemFoto);
    }
    var vids = MEDIA_VIDEO_DUMMY.map(function (v, idx) {
      var itemVid = {
        id: depan + '_v' + (idx + 1),
        jenis: 'Video',
        nama: v.pola.replace('{depan}', depan),
        ukuran: v.ukuran
      };
      if (v.thumbUrl) itemVid.thumbUrl = v.thumbUrl;
      if (v.videoUrl) itemVid.videoUrl = v.videoUrl;
      return itemVid;
    });
    return [
      fotos[0], fotos[1], vids[0], fotos[2], vids[1], fotos[3],
      fotos[4], vids[2], fotos[5], fotos[6], vids[3], fotos[7],
      fotos[8], vids[4], fotos[9]
    ];
  }

  var LAGA_SATRIA = [
    { nomorLaga: 1, tanggal: '2026-11-09', lawan: 'Garuda Muda Sleman', tempat: 'GOR Sleman', jenis: 'Liga', bermain: true, fg: 6, fga: 13, p3: 2, p3a: 6, ft: 4, fta: 4, reb: 4, ast: 6, stl: 2, blk: 0, to: 2 },
    { nomorLaga: 2, tanggal: '2026-11-02', lawan: 'Bina Muda Kulon Progo', tempat: 'GOR Wates', jenis: 'Turnamen', bermain: true, fg: 5, fga: 12, p3: 1, p3a: 4, ft: 3, fta: 4, reb: 3, ast: 4, stl: 1, blk: 1, to: 4 },
    { nomorLaga: 3, tanggal: '2026-10-26', lawan: 'Tunas Bantul', tempat: 'GOR Bantul', jenis: 'Turnamen', bermain: true, fg: 8, fga: 17, p3: 3, p3a: 7, ft: 6, fta: 8, reb: 4, ast: 5, stl: 2, blk: 1, to: 2 },
    { nomorLaga: 4, tanggal: '2026-10-19', lawan: 'Satria Muda Gunungkidul', tempat: 'GOR Wonosari', jenis: 'Liga', bermain: true, fg: 4, fga: 11, p3: 2, p3a: 5, ft: 2, fta: 2, reb: 5, ast: 3, stl: 0, blk: 0, to: 3 },
    { nomorLaga: 5, tanggal: '2026-10-12', lawan: 'Pelita Jaya Muda', tempat: 'GOR Amongrogo', jenis: 'Liga', bermain: true, fg: 7, fga: 14, p3: 2, p3a: 5, ft: 4, fta: 5, reb: 6, ast: 3, stl: 1, blk: 0, to: 3 }
  ];

  var CALON_PEMAIN = [
    {
      id: 'c1', nama: 'Satria Mahardika', foto: 'assets/calon/satria-mahardika.jpg', timTerakhir: 'Universitas Negeri Yogyakarta',
      posisi: 'Point Guard', jenisKelamin: 'Laki-laki',
      tinggi: 182, berat: 75, wingspan: 188, kecepatanLari: 4.1, loncatanMaks: 72,
      namaScout: 'Nadia Safitri', statusLaporan: 'terkirim', tanggalDitambahkan: '2026-11-12', tanggalDitugaskan: '2026-11-15',
      riwayatLaga: LAGA_SATRIA,
      media: buatMediaCalon('Satria'),
      rekomendasi: {
        grade: 'B',
        label: 'Direkomendasikan untuk trial',
        tanggalDikirim: '2026-12-09',
        catatan: 'Akurasi tembakan 3 poin konsisten, terutama dari sudut kiri. Pengambilan keputusan saat membawa bola masih sering terburu-buru ketika ditekan dua pemain. Pertahanan satu lawan satu cukup baik, tetapi rotasi bantuan masih terlambat. Fisik perlu diuji saat trial, terutama daya tahan di kuarter keempat. Disarankan diamati ulang pada laga melawan tim dengan postur lebih tinggi.'
      }
    },
    {
      id: 'c2', nama: 'Raka Pratama', foto: 'assets/calon/raka-pratama.jpg', timTerakhir: 'SMA Negeri 3 Bandung',
      posisi: 'Shooting Guard', jenisKelamin: 'Laki-laki',
      tinggi: 190, berat: 82, wingspan: 196, kecepatanLari: 4.3, loncatanMaks: 68,
      namaScout: 'Fajar Hidayat', statusLaporan: 'terkirim', tanggalDitambahkan: '2026-11-11', tanggalDitugaskan: '2026-11-16',
      riwayatLaga: [
        { nomorLaga: 1, tanggal: '2026-11-08', lawan: 'SMA Bintang Bandung', tempat: 'GOR Pajajaran', jenis: 'Liga', bermain: true, fg: 7, fga: 15, p3: 3, p3a: 7, ft: 3, fta: 4, reb: 5, ast: 3, stl: 2, blk: 0, to: 2 },
        { nomorLaga: 2, tanggal: '2026-11-01', lawan: 'Cimahi Muda', tempat: 'GOR C-Tra', jenis: 'Turnamen', bermain: true, fg: 6, fga: 13, p3: 2, p3a: 5, ft: 2, fta: 2, reb: 4, ast: 2, stl: 1, blk: 1, to: 2 },
        { nomorLaga: 3, tanggal: '2026-10-25', lawan: 'Garuda Priangan', tempat: 'GOR Pajajaran', jenis: 'Liga', bermain: true, fg: 5, fga: 12, p3: 2, p3a: 6, ft: 4, fta: 5, reb: 3, ast: 4, stl: 1, blk: 0, to: 1 }
      ],
      media: buatMediaCalon('Raka'),
      rekomendasi: null
    },
    {
      id: 'c3', nama: 'Rafi Pratama', foto: 'assets/calon/rafi-pratama.jpg', timTerakhir: 'SMA Negeri 1 Yogyakarta',
      posisi: 'Point Guard', jenisKelamin: 'Laki-laki',
      tinggi: null, berat: null, wingspan: null, kecepatanLari: null, loncatanMaks: null,
      namaScout: 'Fajar Hidayat', statusLaporan: 'belum_dimulai', tanggalDitambahkan: '2026-11-15', tanggalDitugaskan: '2026-11-10',
      riwayatLaga: [],
      media: [],
      rekomendasi: null
    },
    {
      id: 'c4', nama: 'Bagas Prakoso', foto: 'assets/calon/bagas-prakoso.jpg', timTerakhir: 'Club Garuda Muda Sleman',
      posisi: 'Shooting Guard', jenisKelamin: 'Laki-laki',
      tinggi: 186, berat: 79, wingspan: 191, kecepatanLari: 4.3, loncatanMaks: 69,
      namaScout: 'Nadia Safitri', statusLaporan: 'terkirim', tanggalDitambahkan: '2026-11-09', tanggalDitugaskan: '2026-11-14',
      riwayatLaga: [
        { nomorLaga: 1, tanggal: '2026-11-05', lawan: 'Elang Sleman', tempat: 'GOR Pangukan', jenis: 'Liga', bermain: true, fg: 6, fga: 14, p3: 3, p3a: 8, ft: 2, fta: 2, reb: 3, ast: 2, stl: 1, blk: 0, to: 2 },
        { nomorLaga: 2, tanggal: '2026-10-29', lawan: 'Klaten Putra', tempat: 'GOR Sleman', jenis: 'Turnamen', bermain: true, fg: 5, fga: 11, p3: 2, p3a: 5, ft: 1, fta: 2, reb: 4, ast: 3, stl: 2, blk: 0, to: 1 }
      ],
      media: buatMediaCalon('Bagas'),
      rekomendasi: {
        grade: 'A',
        label: 'Sangat direkomendasikan untuk trial',
        tanggalDikirim: '2026-11-10',
        catatan: 'Efisiensi tembakan jarak jauh sangat tinggi dan pertahanan perimeter disiplin.'
      }
    },
    {
      id: 'c5', nama: 'Yoga Pranata', foto: 'assets/calon/yoga-pranata.jpg', timTerakhir: 'SMA Negeri 3 Bantul',
      posisi: 'Center', jenisKelamin: 'Laki-laki',
      tinggi: 202, berat: 99, wingspan: 210, kecepatanLari: 4.9, loncatanMaks: 61,
      namaScout: 'Rendra Wijaya', statusLaporan: 'terkirim', tanggalDitambahkan: '2026-11-06', tanggalDitugaskan: '2026-11-09',
      riwayatLaga: [
        { nomorLaga: 1, tanggal: '2026-11-03', lawan: 'Bantul Raya', tempat: 'GOR Bantul', jenis: 'Liga', bermain: true, fg: 6, fga: 10, p3: 0, p3a: 0, ft: 3, fta: 5, reb: 11, ast: 1, stl: 0, blk: 3, to: 2 },
        { nomorLaga: 2, tanggal: '2026-10-27', lawan: 'Kulon Progo Stars', tempat: 'GOR Wates', jenis: 'Liga', bermain: true, fg: 5, fga: 9, p3: 0, p3a: 0, ft: 2, fta: 4, reb: 9, ast: 2, stl: 1, blk: 2, to: 1 }
      ],
      media: buatMediaCalon('Yoga'),
      rekomendasi: {
        grade: 'B',
        label: 'Direkomendasikan untuk trial',
        tanggalDikirim: '2026-11-08',
        catatan: 'Dominan dalam rebound dan rim protection, perlu meningkatkan akurasi free throw.'
      }
    },
    {
      id: 'c6', nama: 'Rendi Kurniawan', foto: 'assets/calon/rendi-kurniawan.jpg', timTerakhir: 'SMA Negeri 1 Sleman',
      posisi: 'Small Forward', jenisKelamin: 'Laki-laki',
      tinggi: 191, berat: 83, wingspan: 197, kecepatanLari: 4.4, loncatanMaks: 67,
      namaScout: 'Fajar Hidayat', statusLaporan: 'terkirim', tanggalDitambahkan: '2026-11-03', tanggalDitugaskan: '2026-11-12',
      riwayatLaga: [
        { nomorLaga: 1, tanggal: '2026-10-30', lawan: 'Sleman United', tempat: 'GOR Klebengan', jenis: 'Friendly/Sparring', bermain: true, fg: 5, fga: 11, p3: 1, p3a: 4, ft: 2, fta: 3, reb: 5, ast: 2, stl: 1, blk: 1, to: 2 }
      ],
      media: buatMediaCalon('Rendi'),
      rekomendasi: null
    },
    {
      id: 'c7', nama: 'Dito Anggara', foto: 'assets/calon/dito-anggara.jpg', timTerakhir: 'Universitas Gadjah Mada',
      posisi: 'Power Forward', jenisKelamin: 'Laki-laki',
      tinggi: 197, berat: 93, wingspan: 204, kecepatanLari: 4.6, loncatanMaks: 64,
      namaScout: 'Sinta Maharani', statusLaporan: 'terkirim', tanggalDitambahkan: '2026-11-05', tanggalDitugaskan: '2026-11-11',
      riwayatLaga: [
        { nomorLaga: 1, tanggal: '2026-10-28', lawan: 'UNY Basket', tempat: 'GOR Pancasila', jenis: 'Liga', bermain: true, fg: 6, fga: 12, p3: 1, p3a: 3, ft: 3, fta: 4, reb: 8, ast: 2, stl: 1, blk: 1, to: 2 },
        { nomorLaga: 2, tanggal: '2026-10-21', lawan: 'Atma Jaya', tempat: 'GOR Klebengan', jenis: 'Turnamen', bermain: true, fg: 5, fga: 11, p3: 0, p3a: 2, ft: 4, fta: 5, reb: 7, ast: 1, stl: 1, blk: 2, to: 1 }
      ],
      media: buatMediaCalon('Dito'),
      rekomendasi: {
        grade: 'C',
        label: 'Dapat dipertimbangkan',
        tanggalDikirim: '2026-11-07',
        catatan: 'Postur solid dan pekerja keras di rebound, namun masih kurang konsisten saat tembakan menengah.'
      }
    },
    {
      id: 'c8', nama: 'Fikri Ramadhan', foto: 'assets/calon/fikri-ramadhan.jpg', timTerakhir: 'SMA Negeri 2 Depok',
      posisi: 'Point Guard', jenisKelamin: 'Laki-laki',
      tinggi: 179, berat: 72, wingspan: 185, kecepatanLari: 4.2, loncatanMaks: 66,
      namaScout: 'Nadia Safitri', statusLaporan: 'terkirim', tanggalDitambahkan: '2026-10-28', tanggalDitugaskan: '2026-10-28',
      riwayatLaga: [
        { nomorLaga: 1, tanggal: '2026-10-22', lawan: 'Depok Hawks', tempat: 'GOR Depok', jenis: 'Liga', bermain: true, fg: 4, fga: 10, p3: 1, p3a: 4, ft: 2, fta: 2, reb: 3, ast: 6, stl: 2, blk: 0, to: 2 }
      ],
      media: buatMediaCalon('Fikri'),
      rekomendasi: null
    },
    {
      id: 'c9', nama: 'Alif Mahendra', foto: 'assets/calon/alif-mahendra.jpg', timTerakhir: 'SMA Negeri 8 Yogyakarta',
      posisi: 'Small Forward', jenisKelamin: 'Laki-laki',
      tinggi: 189, berat: 80, wingspan: 195, kecepatanLari: 4.4, loncatanMaks: 68,
      namaScout: 'Bagus Setiawan', statusLaporan: 'terkirim', tanggalDitambahkan: '2026-10-25', tanggalDitugaskan: '2026-10-25',
      riwayatLaga: [
        { nomorLaga: 1, tanggal: '2026-10-20', lawan: 'Bantul Putra', tempat: 'GOR Amongrogo', jenis: 'Liga', bermain: true, fg: 5, fga: 11, p3: 2, p3a: 5, ft: 2, fta: 2, reb: 5, ast: 2, stl: 1, blk: 1, to: 2 }
      ],
      media: buatMediaCalon('Alif'),
      rekomendasi: null
    },
    {
      id: 'c10', nama: 'Ilham Saputra', foto: 'assets/calon/ilham-saputra.jpg', timTerakhir: 'Universitas Islam Indonesia',
      posisi: 'Shooting Guard', jenisKelamin: 'Laki-laki',
      tinggi: 185, berat: 77, wingspan: 190, kecepatanLari: 4.3, loncatanMaks: 67,
      namaScout: 'Dewi Anggraini', statusLaporan: 'terkirim', tanggalDitambahkan: '2026-10-22', tanggalDitugaskan: '2026-10-22',
      riwayatLaga: [
        { nomorLaga: 1, tanggal: '2026-10-18', lawan: 'UAD Basket', tempat: 'GOR Klebengan', jenis: 'Turnamen', bermain: true, fg: 6, fga: 13, p3: 2, p3a: 6, ft: 3, fta: 4, reb: 4, ast: 3, stl: 1, blk: 0, to: 2 }
      ],
      media: buatMediaCalon('Ilham'),
      rekomendasi: null
    },
    {
      id: 'c11', nama: 'Naufal Hakim', foto: 'assets/calon/naufal-hakim.jpg', timTerakhir: 'Club Rajawali Magelang',
      posisi: 'Power Forward', jenisKelamin: 'Laki-laki',
      tinggi: 195, berat: 90, wingspan: 201, kecepatanLari: 4.7, loncatanMaks: 63,
      namaScout: 'Budi Santoso', statusLaporan: 'terkirim', tanggalDitambahkan: '2026-10-19', tanggalDitugaskan: '2026-10-19',
      riwayatLaga: [
        { nomorLaga: 1, tanggal: '2026-10-15', lawan: 'Magelang Stars', tempat: 'GOR Samapta', jenis: 'Liga', bermain: true, fg: 5, fga: 10, p3: 0, p3a: 1, ft: 4, fta: 6, reb: 8, ast: 1, stl: 1, blk: 2, to: 2 }
      ],
      media: buatMediaCalon('Naufal'),
      rekomendasi: null
    },
    {
      id: 'c12', nama: 'Reza Kurnia', foto: 'assets/calon/reza-kurnia.jpg', timTerakhir: 'SMA Kolese De Britto',
      posisi: 'Point Guard', jenisKelamin: 'Laki-laki',
      tinggi: 181, berat: 74, wingspan: 187, kecepatanLari: 4.1, loncatanMaks: 70,
      namaScout: 'Citra Lestari', statusLaporan: 'terkirim', tanggalDitambahkan: '2026-10-16', tanggalDitugaskan: '2026-10-16',
      riwayatLaga: [
        { nomorLaga: 1, tanggal: '2026-10-12', lawan: 'SMA Negeri 3 Yogya', tempat: 'GOR Amongrogo', jenis: 'Liga', bermain: true, fg: 5, fga: 12, p3: 2, p3a: 5, ft: 2, fta: 2, reb: 3, ast: 5, stl: 2, blk: 0, to: 2 }
      ],
      media: buatMediaCalon('Reza'),
      rekomendasi: null
    },
    {
      id: 'c13', nama: 'Farhan Aziz', foto: 'assets/calon/farhan-aziz.jpg', timTerakhir: 'Universitas Atma Jaya Yogyakarta',
      posisi: 'Center', jenisKelamin: 'Laki-laki',
      tinggi: 200, berat: 97, wingspan: 207, kecepatanLari: 4.9, loncatanMaks: 60,
      namaScout: 'Hadi Pranoto', statusLaporan: 'terkirim', tanggalDitambahkan: '2026-10-13', tanggalDitugaskan: '2026-10-13',
      riwayatLaga: [
        { nomorLaga: 1, tanggal: '2026-10-09', lawan: 'Sanata Dharma', tempat: 'GOR Klebengan', jenis: 'Turnamen', bermain: true, fg: 6, fga: 10, p3: 0, p3a: 0, ft: 2, fta: 4, reb: 10, ast: 1, stl: 0, blk: 2, to: 2 }
      ],
      media: buatMediaCalon('Farhan'),
      rekomendasi: null
    },
    {
      id: 'c14', nama: 'Galang Permana', foto: 'assets/calon/galang-permana.jpg', timTerakhir: 'SMA Negeri 1 Solo',
      posisi: 'Small Forward', jenisKelamin: 'Laki-laki',
      tinggi: 190, berat: 82, wingspan: 196, kecepatanLari: 4.5, loncatanMaks: 66,
      namaScout: 'Indah Permata', statusLaporan: 'terkirim', tanggalDitambahkan: '2026-10-10', tanggalDitugaskan: '2026-10-10',
      riwayatLaga: [
        { nomorLaga: 1, tanggal: '2026-10-06', lawan: 'Solo Knights', tempat: 'GOR Sritex', jenis: 'Liga', bermain: true, fg: 5, fga: 12, p3: 1, p3a: 4, ft: 3, fta: 4, reb: 6, ast: 2, stl: 1, blk: 0, to: 1 }
      ],
      media: buatMediaCalon('Galang'),
      rekomendasi: null
    },
    {
      id: 'c15', nama: 'Bima Nusantara', foto: '', timTerakhir: 'SMA Negeri 3 Semarang',
      posisi: '', jenisKelamin: '',
      tinggi: null, berat: null, wingspan: null, kecepatanLari: null, loncatanMaks: null,
      namaScout: 'Joko Susilo', statusLaporan: 'belum_dimulai', tanggalDitambahkan: '2026-10-07', tanggalDitugaskan: '2026-10-07',
      riwayatLaga: [],
      media: [],
      rekomendasi: null
    },
    {
      id: 'c16', nama: 'Hafiz Pratama', foto: 'assets/calon/hafiz-pratama.jpg', timTerakhir: 'Universitas Diponegoro',
      posisi: 'Power Forward', jenisKelamin: 'Laki-laki',
      tinggi: 196, berat: 92, wingspan: 203, kecepatanLari: 4.6, loncatanMaks: 64,
      namaScout: 'Lestari Putri', statusLaporan: 'terkirim', tanggalDitambahkan: '2026-10-04', tanggalDitugaskan: '2026-10-04',
      riwayatLaga: [
        { nomorLaga: 1, tanggal: '2026-10-01', lawan: 'Unnes Basket', tempat: 'GOR Sahabat', jenis: 'Liga', bermain: true, fg: 6, fga: 12, p3: 1, p3a: 3, ft: 2, fta: 3, reb: 7, ast: 2, stl: 1, blk: 1, to: 2 }
      ],
      media: buatMediaCalon('Hafiz'),
      rekomendasi: null
    },
    {
      id: 'c17', nama: 'Aditya Wijaya', foto: 'assets/calon/aditya-wijaya.jpg', timTerakhir: 'SMA Negeri 4 Yogyakarta',
      posisi: 'Point Guard', jenisKelamin: 'Laki-laki',
      tinggi: 178, berat: 71, wingspan: 184, kecepatanLari: 4.1, loncatanMaks: 67,
      namaScout: 'Rendra Wijaya', statusLaporan: 'terkirim', tanggalDitambahkan: '2026-10-01', tanggalDitugaskan: '2026-10-01',
      riwayatLaga: [
        { nomorLaga: 1, tanggal: '2026-09-27', lawan: 'SMA Negeri 6 Yogya', tempat: 'GOR Amongrogo', jenis: 'Friendly/Sparring', bermain: true, fg: 4, fga: 10, p3: 2, p3a: 5, ft: 2, fta: 2, reb: 3, ast: 5, stl: 2, blk: 0, to: 1 }
      ],
      media: buatMediaCalon('Aditya'),
      rekomendasi: null
    },
    {
      id: 'c18', nama: 'Taufik Hidayat', foto: '', timTerakhir: 'SMA Negeri 1 Klaten',
      posisi: '', jenisKelamin: '',
      tinggi: null, berat: null, wingspan: null, kecepatanLari: null, loncatanMaks: null,
      namaScout: 'Sinta Maharani', statusLaporan: 'belum_dimulai', tanggalDitambahkan: '2026-09-28', tanggalDitugaskan: '2026-09-28',
      riwayatLaga: [],
      media: [],
      rekomendasi: null
    },
    {
      id: 'c19', nama: 'Damar Kusuma', foto: 'assets/calon/damar-kusuma.jpg', timTerakhir: 'Universitas Sebelas Maret',
      posisi: 'Center', jenisKelamin: 'Laki-laki',
      tinggi: 201, berat: 98, wingspan: 209, kecepatanLari: 5.0, loncatanMaks: 59,
      namaScout: 'Bagus Setiawan', statusLaporan: 'terkirim', tanggalDitambahkan: '2026-09-25', tanggalDitugaskan: '2026-09-25',
      riwayatLaga: [
        { nomorLaga: 1, tanggal: '2026-09-21', lawan: 'UMS Basket', tempat: 'GOR Sritex', jenis: 'Turnamen', bermain: true, fg: 5, fga: 9, p3: 0, p3a: 0, ft: 3, fta: 5, reb: 9, ast: 1, stl: 0, blk: 2, to: 2 }
      ],
      media: buatMediaCalon('Damar'),
      rekomendasi: null
    },
    {
      id: 'c20', nama: 'Wahyu Pratama', foto: 'assets/calon/wahyu-pratama.jpg', timTerakhir: 'Club Elang Purwokerto',
      posisi: 'Shooting Guard', jenisKelamin: 'Laki-laki',
      tinggi: 184, berat: 76, wingspan: 190, kecepatanLari: 4.3, loncatanMaks: 66,
      namaScout: 'Dewi Anggraini', statusLaporan: 'terkirim', tanggalDitambahkan: '2026-09-22', tanggalDitugaskan: '2026-09-22',
      riwayatLaga: [
        { nomorLaga: 1, tanggal: '2026-09-18', lawan: 'Unsoed Basket', tempat: 'GOR Satria', jenis: 'Liga', bermain: true, fg: 5, fga: 12, p3: 2, p3a: 6, ft: 2, fta: 2, reb: 4, ast: 2, stl: 1, blk: 0, to: 2 }
      ],
      media: buatMediaCalon('Wahyu'),
      rekomendasi: null
    },
    {
      id: 'c21', nama: 'Zaki Firmansyah', foto: 'assets/calon/zaki-firmansyah.jpg', timTerakhir: 'SMA Negeri 2 Purworejo',
      posisi: 'Power Forward', jenisKelamin: 'Laki-laki',
      tinggi: 194, berat: 88, wingspan: 200, kecepatanLari: 4.6, loncatanMaks: 65,
      namaScout: 'Budi Santoso', statusLaporan: 'draf', tanggalDitambahkan: '2026-09-18', tanggalDitugaskan: '2026-11-13',
      riwayatLaga: [],
      media: [],
      rekomendasi: null
    },
    {
      id: 'c22', nama: 'Rian Wibowo', foto: 'assets/calon/rian-wibowo.jpg', timTerakhir: 'Universitas Muhammadiyah Yogyakarta',
      posisi: 'Small Forward', jenisKelamin: 'Laki-laki',
      tinggi: 188, berat: 81, wingspan: 194, kecepatanLari: 4.4, loncatanMaks: 66,
      namaScout: 'Citra Lestari', statusLaporan: 'terkirim', tanggalDitambahkan: '2026-09-14', tanggalDitugaskan: '2026-09-14',
      riwayatLaga: [
        { nomorLaga: 1, tanggal: '2026-09-10', lawan: 'UII Basket', tempat: 'GOR Klebengan', jenis: 'Liga', bermain: true, fg: 5, fga: 11, p3: 1, p3a: 4, ft: 2, fta: 3, reb: 5, ast: 3, stl: 1, blk: 0, to: 2 }
      ],
      media: buatMediaCalon('Rian'),
      rekomendasi: null
    },
    {
      id: 'c23', nama: 'Arif Budiman', foto: 'assets/calon/arif-budiman.jpg', timTerakhir: 'Club Garuda Kebumen',
      posisi: 'Point Guard', jenisKelamin: 'Laki-laki',
      tinggi: 180, berat: 73, wingspan: 186, kecepatanLari: 4.2, loncatanMaks: 68,
      namaScout: 'Hadi Pranoto', statusLaporan: 'terkirim', tanggalDitambahkan: '2026-09-10', tanggalDitugaskan: '2026-09-10',
      riwayatLaga: [
        { nomorLaga: 1, tanggal: '2026-09-06', lawan: 'Kebumen United', tempat: 'GOR Kebumen', jenis: 'Friendly/Sparring', bermain: true, fg: 4, fga: 9, p3: 1, p3a: 3, ft: 3, fta: 4, reb: 3, ast: 5, stl: 2, blk: 0, to: 1 }
      ],
      media: buatMediaCalon('Arif'),
      rekomendasi: null
    }
  ];

  var GRADE_REKOMENDASI = [
    { kode: 'A', judul: 'Sangat direkomendasikan untuk trial', deskripsi: 'Lebih unggul dari pemain tim di posisi yang sama, bisa langsung jadi pemain inti.' },
    { kode: 'B', judul: 'Direkomendasikan untuk trial', deskripsi: 'Setara dengan pemain tim di posisi yang sama, bisa masuk rotasi.' },
    { kode: 'C', judul: 'Dapat dipertimbangkan', deskripsi: 'Di bawah pemain tim, tapi punya satu keunggulan menonjol.' },
    { kode: 'D', judul: 'Kurang direkomendasikan', deskripsi: 'Di bawah pemain tim di sebagian besar statistik.' },
    { kode: 'E', judul: 'Tidak direkomendasikan', deskripsi: 'Belum memenuhi standar tim.' }
  ];

  var STORAGE_KEY = 'spiritz_data_v19';

  function cloneDeep(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  var INITIAL_DATA = {
    pemainTim: PEMAIN_TIM,
    timLawan: TIM_LAWAN,
    pertandinganTim: PERTANDINGAN_TIM,
    daftarScout: DAFTAR_SCOUT,
    calonPemain: CALON_PEMAIN,
    gradeRekomendasi: GRADE_REKOMENDASI,
    st01Persiapan: [],
    st01Berlangsung: null
  };

  function muatDariStorage() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.pemainTim) && Array.isArray(parsed.timLawan) && Array.isArray(parsed.pertandinganTim) && Array.isArray(parsed.calonPemain)) {
          if (!Array.isArray(parsed.gradeRekomendasi)) parsed.gradeRekomendasi = cloneDeep(GRADE_REKOMENDASI);
          if (!Array.isArray(parsed.daftarScout)) parsed.daftarScout = cloneDeep(DAFTAR_SCOUT);
          if (!Array.isArray(parsed.st01Persiapan)) parsed.st01Persiapan = [];
          if (parsed.st01Berlangsung === undefined) parsed.st01Berlangsung = null;
          // Migrasi Yoga Permana (4 laga PPG tinggi) & tambah Zidan Alfarizi (belum pernah bermain)
          var yogaPemain = parsed.pemainTim.find(function (p) { return p.id === 'p15'; });
          var yogaAwal = PEMAIN_TIM.find(function (p) { return p.id === 'p15'; });
          if (yogaPemain && yogaAwal && (!Array.isArray(yogaPemain.riwayatLaga) || yogaPemain.riwayatLaga.length === 0)) {
            yogaPemain.riwayatLaga = cloneDeep(yogaAwal.riwayatLaga);
          }
          var adaZidan = parsed.pemainTim.some(function (p) { return p.id === 'p16'; });
          var zidanAwal = PEMAIN_TIM.find(function (p) { return p.id === 'p16'; });
          if (!adaZidan && zidanAwal) {
            parsed.pemainTim.push(cloneDeep(zidanAwal));
          }
          // Selaraskan tanggalDitugaskan Zaki Firmansyah & Yoga Pranata agar Zaki tampil di halaman 1 SC03 sesuai Figma
          var zaki = parsed.calonPemain.find(function (c) { return c.id === 'c21'; });
          var yoga = parsed.calonPemain.find(function (c) { return c.id === 'c5'; });
          if (zaki && zaki.tanggalDitugaskan === '2026-09-18' && yoga && yoga.tanggalDitugaskan === '2026-11-13') {
            zaki.tanggalDitugaskan = '2026-11-13';
            yoga.tanggalDitugaskan = '2026-11-09';
          }
          // Lengkapi foto dummy ke-10 & perbarui thumbnail video Highlight yang sebelumnya duplikat
          parsed.calonPemain.forEach(function (c) {
            if (!Array.isArray(c.media)) return;
            c.media.forEach(function (m) {
              if (m.jenis === 'Foto' && /_10\.jpg$/i.test(m.nama || '') && !m.dataUrl) {
                m.dataUrl = 'assets/media/dribble-drive.jpg';
              }
              if (m.jenis === 'Video' && /^Highlight_/i.test(m.nama || '') && m.thumbUrl === 'assets/media/rebound-duel.jpg') {
                m.thumbUrl = 'assets/media/highlight-video-thumb.jpg';
              }
            });
          });
          return parsed;
        }
      }
    } catch (e) {}
    return cloneDeep(INITIAL_DATA);
  }

  function simpanKeStorage() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(window.Spiritz.data));
    } catch (e) {}
  }

  function resetKeAwal() {
    var segar = cloneDeep(INITIAL_DATA);
    window.Spiritz.data.pemainTim = segar.pemainTim;
    window.Spiritz.data.timLawan = segar.timLawan;
    window.Spiritz.data.pertandinganTim = segar.pertandinganTim;
    window.Spiritz.data.daftarScout = segar.daftarScout;
    window.Spiritz.data.calonPemain = segar.calonPemain;
    window.Spiritz.data.gradeRekomendasi = segar.gradeRekomendasi;
    window.Spiritz.data.st01Persiapan = [];
    window.Spiritz.data.st01Berlangsung = null;
    if (window.Spiritz.pages) {
      if (window.Spiritz.pages.st01a && window.Spiritz.pages.st01a.inisialisasiWizardBaru) {
        window.Spiritz.pages.st01a.inisialisasiWizardBaru();
      }
      if (window.Spiritz.pages.st01b && window.Spiritz.pages.st01b.resetSesi) {
        window.Spiritz.pages.st01b.resetSesi();
      }
    }
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch (e) {}
  }

  // E.14: Sinkronkan hasil pertandingan ST01 ke riwayatLaga ternormalisasi pemain Tim Sendiri
  function sinkronPertandinganKePemain(match) {
    if (!match || !Array.isArray(match.timSendiri)) return;
    match.timSendiri.forEach(function (boxPemain) {
      var target = window.Spiritz.data.pemainTim.find(function (p) {
        return (boxPemain.playerId && p.id === boxPemain.playerId) ||
          Number(p.nomor) === Number(boxPemain.nomor) ||
          p.nama === boxPemain.nama;
      });
      if (!target) return;
      target.riwayatLaga = target.riwayatLaga || [];
      if (target.riwayatLaga.some(function (g) { return (g.idPertandingan || g.matchId) === match.id; })) return;

      if (boxPemain.turun) {
        target.riwayatLaga.unshift({
          idPertandingan: match.id,
          peran: boxPemain.peran || 'Starter',
          status: 'Turun',
          fg: boxPemain.fg || 0,
          fga: boxPemain.fga || 0,
          p3: boxPemain.p3 || 0,
          p3a: boxPemain.p3a || 0,
          ft: boxPemain.ft || 0,
          fta: boxPemain.fta || 0,
          reb: boxPemain.reb || 0,
          ast: boxPemain.ast || 0,
          stl: boxPemain.stl || 0,
          blk: boxPemain.blk || 0,
          to: boxPemain.to || 0
        });
      } else {
        target.riwayatLaga.unshift({
          idPertandingan: match.id,
          peran: 'Cadangan',
          status: 'Tidak turun',
          fg: null, fga: null,
          p3: null, p3a: null,
          ft: null, fta: null,
          reb: null, ast: null,
          stl: null, blk: null, to: null
        });
      }
    });
    simpanKeStorage();
  }

  window.Spiritz.data = muatDariStorage();

  window.Spiritz.storage = {
    save: simpanKeStorage,
    reset: resetKeAwal,
    sinkronPertandinganKePemain: sinkronPertandinganKePemain
  };

  window.Spiritz.utils = {
    buatInisial: buatInisial,
    hitungPoin: hitungPoin,
    hitungPersen: hitungPersen,
    formatAngka: formatAngka,
    formatPersen: formatPersen,
    formatTanggal: formatTanggal,
    ambilRiwayatLengkap: ambilRiwayatLengkap,
    hitungStatUmum: hitungStatUmum
  };
})();
