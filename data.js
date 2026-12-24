/* =========================================================
   DATA PALSU & FUNGSI HITUNG STATISTIK — TIM BASKET SPIRITZ
   Semua data pemain, calon, scout, dan pertandingan disimpan di sini.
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

  // Format tanggal YYYY-MM-DD menjadi "14 November 2026" atau singkat "14 Nov 2026"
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

  // Hitung statistik umum dari daftar pertandingan yang dimainkan
  function hitungStatUmum(riwayatLaga) {
    var lagaMain = (riwayatLaga || []).filter(function (g) {
      return g.bermain !== false;
    });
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
      totReb += g.reb || 0;
      totAst += g.ast || 0;
      totBlk += g.blk || 0;
      totStl += g.stl || 0;
      totTo += g.to || 0;
      totFg += g.fg || 0;
      totFga += g.fga || 0;
      tot3p += g.p3 || 0;
      tot3pa += g.p3a || 0;
      totFt += g.ft || 0;
      totFta += g.fta || 0;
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

  // Generator riwayat laga realistis agar setiap pemain punya angka dinamis
  function buatRiwayatLaga(seed, profil) {
    var jadwal = [
      { id: 'm1', tanggal: '2026-11-14', lawan: 'Garuda Muda', tempat: 'GOR Utama', jenis: 'Liga' },
      { id: 'm2', tanggal: '2026-11-07', lawan: 'Elang Putih', tempat: 'GOR Selatan', jenis: 'Turnamen' },
      { id: 'm3', tanggal: '2026-10-31', lawan: 'Satria Jaya', tempat: 'GOR Utama', jenis: 'Friendly/Sparring' },
      { id: 'm4', tanggal: '2026-10-24', lawan: 'Bintang Timur', tempat: 'GOR Barat', jenis: 'Liga' },
      { id: 'm5', tanggal: '2026-10-17', lawan: 'Rajawali', tempat: 'GOR Selatan', jenis: 'Liga' },
      { id: 'm6', tanggal: '2026-10-03', lawan: 'Garuda Jaya', tempat: 'GOR Utama', jenis: 'Liga' },
      { id: 'm7', tanggal: '2026-09-19', lawan: 'Pelita Putra', tempat: 'GOR Timur', jenis: 'Turnamen' },
      { id: 'm8', tanggal: '2026-09-05', lawan: 'Bima Sakti', tempat: 'GOR Utama', jenis: 'Liga' },
      { id: 'm9', tanggal: '2026-08-22', lawan: 'Surya Muda', tempat: 'GOR Barat', jenis: 'Liga' },
      { id: 'm10', tanggal: '2026-08-08', lawan: 'Cendrawasih', tempat: 'GOR Selatan', jenis: 'Friendly/Sparring' }
    ];

    return jadwal.map(function (j, idx) {
      var v = (seed * 7 + idx * 3) % 5;
      var tidakMain = (profil.cadanganSering && idx % 3 === 2) || (seed === 12 && idx === 0);
      var lineup = profil.starter && idx !== 4 ? 'Starter' : 'Cadangan';
      if (tidakMain) {
        return {
          matchId: j.id, tanggal: j.tanggal, lawan: j.lawan, tempat: j.tempat, jenis: j.jenis,
          lineup: 'Cadangan', bermain: false,
          fg: 0, fga: 0, p3: 0, p3a: 0, ft: 0, fta: 0, reb: 0, ast: 0, stl: 0, blk: 0, to: 0
        };
      }
      var fg = Math.max(1, profil.fg + (v - 2));
      var fga = Math.max(fg + 2, profil.fga + (v - 2));
      var p3 = Math.min(fg, Math.max(0, profil.p3 + (v % 2 === 0 ? 1 : 0) - 1));
      var p3a = p3 > 0 ? Math.max(p3 + 1, profil.p3a + (v % 3) - 1) : (profil.p3a > 0 ? 1 : 0);
      var ft = Math.max(0, profil.ft + (v % 3) - 1);
      var fta = ft > 0 ? Math.max(ft, profil.fta + (v % 2)) : 0;
      return {
        matchId: j.id, tanggal: j.tanggal, lawan: j.lawan, tempat: j.tempat, jenis: j.jenis,
        lineup: lineup, bermain: true,
        fg: fg, fga: fga, p3: p3, p3a: p3a, ft: ft, fta: fta,
        reb: Math.max(0, profil.reb + (v - 2)),
        ast: Math.max(0, profil.ast + (v % 3) - 1),
        stl: Math.max(0, profil.stl + (v % 2 === 0 ? 1 : 0) - 1),
        blk: Math.max(0, profil.blk + (v === 4 ? 1 : 0)),
        to: Math.max(0, profil.to + (v % 3) - 1)
      };
    });
  }

  // Riwayat laga khusus Andi Saputra agar sama persis dengan Skeleton PL02 & PL03
  var LAGA_ANDI = [
    { matchId: 'm1', tanggal: '2026-11-14', lawan: 'Garuda Muda', tempat: 'GOR Utama', jenis: 'Liga', lineup: 'Starter', bermain: true, fg: 7, fga: 14, p3: 2, p3a: 5, ft: 2, fta: 2, reb: 5, ast: 4, stl: 2, blk: 0, to: 3 },
    { matchId: 'm2', tanggal: '2026-11-07', lawan: 'Elang Putih', tempat: 'GOR Selatan', jenis: 'Turnamen', lineup: 'Starter', bermain: true, fg: 5, fga: 12, p3: 1, p3a: 4, ft: 3, fta: 4, reb: 4, ast: 6, stl: 1, blk: 1, to: 2 },
    { matchId: 'm3', tanggal: '2026-10-31', lawan: 'Satria Jaya', tempat: 'GOR Utama', jenis: 'Friendly/Sparring', lineup: 'Cadangan', bermain: false, fg: 0, fga: 0, p3: 0, p3a: 0, ft: 0, fta: 0, reb: 0, ast: 0, stl: 0, blk: 0, to: 0 },
    { matchId: 'm4', tanggal: '2026-10-24', lawan: 'Bintang Timur', tempat: 'GOR Barat', jenis: 'Liga', lineup: 'Starter', bermain: true, fg: 9, fga: 17, p3: 3, p3a: 6, ft: 0, fta: 0, reb: 6, ast: 3, stl: 3, blk: 0, to: 4 },
    { matchId: 'm5', tanggal: '2026-10-17', lawan: 'Rajawali', tempat: 'GOR Selatan', jenis: 'Liga', lineup: 'Cadangan', bermain: true, fg: 3, fga: 8, p3: 0, p3a: 0, ft: 2, fta: 3, reb: 3, ast: 2, stl: 0, blk: 0, to: 1 },
    // 5 pertandingan sebelumnya (untuk pembanding tren PL03)
    { matchId: 'm6', tanggal: '2026-10-03', lawan: 'Garuda Jaya', tempat: 'GOR Utama', jenis: 'Liga', lineup: 'Starter', bermain: true, fg: 6, fga: 14, p3: 2, p3a: 5, ft: 2, fta: 3, reb: 5, ast: 4, stl: 1, blk: 1, to: 3 },
    { matchId: 'm7', tanggal: '2026-09-19', lawan: 'Pelita Putra', tempat: 'GOR Timur', jenis: 'Turnamen', lineup: 'Starter', bermain: true, fg: 5, fga: 12, p3: 2, p3a: 4, ft: 2, fta: 2, reb: 4, ast: 5, stl: 2, blk: 0, to: 3 },
    { matchId: 'm8', tanggal: '2026-09-05', lawan: 'Bima Sakti', tempat: 'GOR Utama', jenis: 'Liga', lineup: 'Starter', bermain: true, fg: 4, fga: 10, p3: 1, p3a: 3, ft: 1, fta: 2, reb: 6, ast: 3, stl: 1, blk: 1, to: 4 },
    { matchId: 'm9', tanggal: '2026-08-22', lawan: 'Surya Muda', tempat: 'GOR Barat', jenis: 'Liga', lineup: 'Starter', bermain: true, fg: 6, fga: 13, p3: 2, p3a: 4, ft: 2, fta: 2, reb: 4, ast: 3, stl: 1, blk: 0, to: 2 },
    { matchId: 'm10', tanggal: '2026-08-08', lawan: 'Cendrawasih', tempat: 'GOR Selatan', jenis: 'Friendly/Sparring', lineup: 'Starter', bermain: true, fg: 5, fga: 11, p3: 1, p3a: 3, ft: 1, fta: 2, reb: 5, ast: 4, stl: 1, blk: 0, to: 3 }
  ];

  // 15 Pemain Tim Basket Spiritz (sesuai urutan & nama di Skeleton PL01)
  var PEMAIN_TIM = [
    {
      id: 'p1', nomor: 4, nama: 'Andi Saputra', posisi: 'Point Guard', jenisKelamin: 'Laki-laki',
      tinggi: 185, berat: 78, wingspan: 192, kecepatanLari: 4.2, loncatanMaks: 70,
      riwayatLaga: LAGA_ANDI
    },
    {
      id: 'p2', nomor: 10, nama: 'Bagas Wicaksono', posisi: 'Small Forward', jenisKelamin: 'Laki-laki',
      tinggi: 193, berat: 86, wingspan: 200, kecepatanLari: 4.5, loncatanMaks: 68,
      riwayatLaga: buatRiwayatLaga(2, { starter: true, fg: 4, fga: 9, p3: 1, p3a: 3, ft: 2, fta: 3, reb: 6, ast: 3, stl: 1, blk: 1, to: 2 })
    },
    {
      id: 'p3', nomor: 5, nama: 'Bayu Pratama', posisi: 'Shooting Guard', jenisKelamin: 'Laki-laki',
      tinggi: 190, berat: 82, wingspan: 196, kecepatanLari: 4.4, loncatanMaks: 66,
      riwayatLaga: buatRiwayatLaga(3, { starter: true, fg: 5, fga: 12, p3: 2, p3a: 6, ft: 1, fta: 2, reb: 4, ast: 2, stl: 1, blk: 0, to: 2 })
    },
    {
      id: 'p4', nomor: 14, nama: 'Dimas Hartono', posisi: 'Power Forward', jenisKelamin: 'Laki-laki',
      tinggi: 198, berat: 95, wingspan: 205, kecepatanLari: 4.8, loncatanMaks: 62,
      riwayatLaga: buatRiwayatLaga(4, { starter: true, fg: 5, fga: 10, p3: 1, p3a: 2, ft: 2, fta: 3, reb: 8, ast: 1, stl: 1, blk: 1, to: 2 })
    },
    {
      id: 'p5', nomor: 15, nama: 'Eko Wijaya', posisi: 'Center', jenisKelamin: 'Laki-laki',
      tinggi: 205, berat: 105, wingspan: 212, kecepatanLari: 5.1, loncatanMaks: 58,
      riwayatLaga: buatRiwayatLaga(5, { starter: true, fg: 5, fga: 9, p3: 0, p3a: 0, ft: 1, fta: 3, reb: 9, ast: 1, stl: 0, blk: 2, to: 2 })
    },
    {
      id: 'p6', nomor: 8, nama: 'Fajar Nugroho', posisi: 'Small Forward', jenisKelamin: 'Laki-laki',
      tinggi: 191, berat: 84, wingspan: 197, kecepatanLari: 4.5, loncatanMaks: 67,
      riwayatLaga: buatRiwayatLaga(6, { starter: false, fg: 3, fga: 7, p3: 1, p3a: 3, ft: 1, fta: 2, reb: 3, ast: 2, stl: 1, blk: 0, to: 1 })
    },
    {
      id: 'p7', nomor: 7, nama: 'Galih Ramadhan', posisi: 'Point Guard', jenisKelamin: 'Laki-laki',
      tinggi: 180, berat: 74, wingspan: 186, kecepatanLari: 4.1, loncatanMaks: 69,
      riwayatLaga: buatRiwayatLaga(7, { starter: false, fg: 3, fga: 7, p3: 1, p3a: 2, ft: 1, fta: 1, reb: 2, ast: 3, stl: 1, blk: 0, to: 1 })
    },
    {
      id: 'p8', nomor: 12, nama: 'Hendra Kusuma', posisi: 'Shooting Guard', jenisKelamin: 'Laki-laki',
      tinggi: 188, berat: 80, wingspan: 194, kecepatanLari: 4.4, loncatanMaks: 65,
      riwayatLaga: buatRiwayatLaga(8, { starter: false, cadanganSering: true, fg: 2, fga: 6, p3: 1, p3a: 3, ft: 1, fta: 1, reb: 2, ast: 1, stl: 1, blk: 0, to: 1 })
    },
    {
      id: 'p9', nomor: 9, nama: 'Kevin Wijaya', posisi: 'Small Forward', jenisKelamin: 'Laki-laki',
      tinggi: 192, berat: 85, wingspan: 198, kecepatanLari: 4.6, loncatanMaks: 64,
      riwayatLaga: buatRiwayatLaga(9, { starter: false, fg: 2, fga: 6, p3: 1, p3a: 3, ft: 1, fta: 2, reb: 3, ast: 1, stl: 1, blk: 0, to: 1 })
    },
    {
      id: 'p10', nomor: 11, nama: 'Raka Aditya', posisi: 'Shooting Guard', jenisKelamin: 'Laki-laki',
      tinggi: 187, berat: 79, wingspan: 193, kecepatanLari: 4.3, loncatanMaks: 67,
      riwayatLaga: buatRiwayatLaga(10, { starter: false, fg: 3, fga: 7, p3: 1, p3a: 2, ft: 1, fta: 1, reb: 2, ast: 2, stl: 1, blk: 0, to: 1 })
    },
    {
      id: 'p11', nomor: 21, nama: 'Rizky Maulana', posisi: 'Power Forward', jenisKelamin: 'Laki-laki',
      tinggi: 196, berat: 92, wingspan: 202, kecepatanLari: 4.7, loncatanMaks: 63,
      riwayatLaga: buatRiwayatLaga(11, { starter: false, cadanganSering: true, fg: 3, fga: 6, p3: 0, p3a: 1, ft: 1, fta: 2, reb: 5, ast: 1, stl: 0, blk: 1, to: 1 })
    },
    {
      id: 'p12', nomor: 3, nama: 'Rizky Pratama', posisi: 'Point Guard', jenisKelamin: 'Laki-laki',
      tinggi: 182, berat: 75, wingspan: 188, kecepatanLari: 4.2, loncatanMaks: 68,
      riwayatLaga: buatRiwayatLaga(12, { starter: false, fg: 3, fga: 7, p3: 1, p3a: 2, ft: 2, fta: 2, reb: 2, ast: 4, stl: 2, blk: 0, to: 1 })
    },
    {
      id: 'p13', nomor: 23, nama: 'Satria Mahendra', posisi: 'Center', jenisKelamin: 'Laki-laki',
      tinggi: 203, berat: 101, wingspan: 210, kecepatanLari: 5.0, loncatanMaks: 60,
      riwayatLaga: buatRiwayatLaga(13, { starter: false, fg: 4, fga: 7, p3: 0, p3a: 0, ft: 1, fta: 2, reb: 7, ast: 1, stl: 0, blk: 1, to: 2 })
    },
    {
      id: 'p14', nomor: 13, nama: 'Teguh Santoso', posisi: 'Power Forward', jenisKelamin: 'Laki-laki',
      tinggi: 195, berat: 90, wingspan: 201, kecepatanLari: 4.7, loncatanMaks: 61,
      riwayatLaga: buatRiwayatLaga(14, { starter: false, fg: 2, fga: 5, p3: 0, p3a: 1, ft: 1, fta: 2, reb: 4, ast: 1, stl: 0, blk: 1, to: 1 })
    },
    {
      id: 'p15', nomor: 33, nama: 'Yoga Permana', posisi: 'Center', jenisKelamin: 'Laki-laki',
      tinggi: 201, berat: 98, wingspan: 208, kecepatanLari: 5.2, loncatanMaks: 57,
      riwayatLaga: [] // Contoh pemain baru yang belum memiliki data pertandingan (edge case PL01/PL04/PL06)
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
    { id: 'opp5', nama: 'Rajawali', pemain: [] }
  ];

  // Daftar Pertandingan Tim (untuk ST01-A Daftar & Hasil Pertandingan)
  var PERTANDINGAN_TIM = [
    {
      id: 'm1', tanggal: '2026-11-14', lawan: 'Garuda Muda', tempat: 'GOR Utama', jenis: 'Liga', status: 'Selesai',
      timSendiri: [
        { nomor: 4, nama: 'Andi Saputra', peran: 'Starter', turun: true, fg: 7, fga: 14, p3: 2, p3a: 5, ft: 2, fta: 2, reb: 5, ast: 4, stl: 2, blk: 0, to: 3 },
        { nomor: 5, nama: 'Bayu Pratama', peran: 'Starter', turun: true, fg: 6, fga: 12, p3: 2, p3a: 6, ft: 0, fta: 0, reb: 4, ast: 2, stl: 1, blk: 0, to: 2 },
        { nomor: 10, nama: 'Bagas Wicaksono', peran: 'Starter', turun: true, fg: 4, fga: 9, p3: 1, p3a: 3, ft: 2, fta: 4, reb: 6, ast: 3, stl: 1, blk: 1, to: 1 },
        { nomor: 14, nama: 'Dimas Hartono', peran: 'Starter', turun: true, fg: 6, fga: 11, p3: 1, p3a: 2, ft: 2, fta: 2, reb: 8, ast: 1, stl: 0, blk: 2, to: 2 },
        { nomor: 15, nama: 'Eko Wijaya', peran: 'Starter', turun: true, fg: 5, fga: 8, p3: 0, p3a: 0, ft: 0, fta: 2, reb: 9, ast: 1, stl: 0, blk: 3, to: 1 },
        { nomor: 3, nama: 'Rizky Pratama', peran: 'Cadangan', turun: true, fg: 2, fga: 5, p3: 0, p3a: 1, ft: 2, fta: 2, reb: 2, ast: 5, stl: 2, blk: 0, to: 1 },
        { nomor: 7, nama: 'Galih Ramadhan', peran: 'Cadangan', turun: true, fg: 2, fga: 4, p3: 0, p3a: 1, ft: 0, fta: 0, reb: 3, ast: 1, stl: 1, blk: 0, to: 0 },
        { nomor: 8, nama: 'Fajar Nugroho', peran: 'Cadangan', turun: true, fg: 2, fga: 5, p3: 1, p3a: 2, ft: 0, fta: 0, reb: 2, ast: 2, stl: 1, blk: 0, to: 1 },
        { nomor: 9, nama: 'Kevin Wijaya', peran: 'Cadangan', turun: true, fg: 1, fga: 3, p3: 1, p3a: 3, ft: 0, fta: 0, reb: 1, ast: 1, stl: 0, blk: 0, to: 0 },
        { nomor: 11, nama: 'Raka Aditya', peran: 'Cadangan', turun: true, fg: 1, fga: 2, p3: 0, p3a: 0, ft: 0, fta: 0, reb: 2, ast: 1, stl: 0, blk: 0, to: 1 },
        { nomor: 12, nama: 'Hendra Kusuma', peran: 'Cadangan', turun: false, fg: 0, fga: 0, p3: 0, p3a: 0, ft: 0, fta: 0, reb: 0, ast: 0, stl: 0, blk: 0, to: 0 },
        { nomor: 21, nama: 'Rizky Maulana', peran: 'Cadangan', turun: false, fg: 0, fga: 0, p3: 0, p3a: 0, ft: 0, fta: 0, reb: 0, ast: 0, stl: 0, blk: 0, to: 0 }
      ],
      timLawan: [
        { nomor: 3, nama: 'Aldi Firmansyah', peran: 'Starter', turun: true, fg: 6, fga: 14, p3: 2, p3a: 5, ft: 2, fta: 3, reb: 4, ast: 5, stl: 2, blk: 0, to: 3 },
        { nomor: 6, nama: 'Satria Nugraha', peran: 'Starter', turun: true, fg: 5, fga: 11, p3: 1, p3a: 3, ft: 3, fta: 4, reb: 7, ast: 2, stl: 1, blk: 1, to: 2 },
        { nomor: 8, nama: 'Arga Wibowo', peran: 'Starter', turun: true, fg: 4, fga: 10, p3: 1, p3a: 4, ft: 2, fta: 2, reb: 5, ast: 1, stl: 1, blk: 0, to: 2 },
        { nomor: 10, nama: 'Bagas Saputro', peran: 'Starter', turun: true, fg: 5, fga: 9, p3: 0, p3a: 1, ft: 1, fta: 2, reb: 8, ast: 1, stl: 0, blk: 2, to: 2 },
        { nomor: 13, nama: 'Reza Mahendra', peran: 'Starter', turun: true, fg: 4, fga: 8, p3: 0, p3a: 0, ft: 2, fta: 4, reb: 9, ast: 0, stl: 0, blk: 2, to: 1 },
        { nomor: 2, nama: 'Tito Hakim', peran: 'Cadangan', turun: true, fg: 2, fga: 5, p3: 1, p3a: 2, ft: 0, fta: 0, reb: 2, ast: 3, stl: 1, blk: 0, to: 1 },
        { nomor: 5, nama: 'Wahyu Hidayat', peran: 'Cadangan', turun: true, fg: 1, fga: 4, p3: 0, p3a: 2, ft: 2, fta: 2, reb: 3, ast: 1, stl: 0, blk: 0, to: 1 },
        { nomor: 9, nama: 'Dhani Pratama', peran: 'Cadangan', turun: true, fg: 2, fga: 4, p3: 0, p3a: 1, ft: 0, fta: 0, reb: 1, ast: 1, stl: 2, blk: 0, to: 0 },
        { nomor: 11, nama: 'Kevin Alamsyah', peran: 'Cadangan', turun: false, fg: 0, fga: 0, p3: 0, p3a: 0, ft: 0, fta: 0, reb: 0, ast: 0, stl: 0, blk: 0, to: 0 }
      ],
      riwayatCatatan: [
        { id: 'c1', waktu: '20:41', tim: 'Tim Sendiri', nomor: 14, nama: 'Dimas Hartono', kejadian: '3P Masuk' },
        { id: 'c2', waktu: '20:40', tim: 'Tim Lawan', nomor: 6, nama: 'Satria Nugraha', kejadian: 'Rebound' },
        { id: 'c3', waktu: '20:38', tim: 'Tim Sendiri', nomor: 4, nama: 'Andi Saputra', kejadian: 'Assist' },
        { id: 'c4', waktu: '20:36', tim: 'Tim Lawan', nomor: 3, nama: 'Aldi Firmansyah', kejadian: 'FG Gagal' },
        { id: 'c5', waktu: '20:35', tim: 'Tim Lawan', nomor: 9, nama: 'Dhani Pratama', kejadian: 'Steal' }
      ]
    },
    { id: 'm2', tanggal: '2026-11-07', lawan: 'Elang Putih', tempat: 'GOR Selatan', jenis: 'Turnamen', status: 'Selesai', timSendiri: [], timLawan: [], riwayatCatatan: [] },
    { id: 'm3', tanggal: '2026-10-31', lawan: 'Satria Jaya', tempat: 'GOR Utama', jenis: 'Friendly/Sparring', status: 'Selesai', timSendiri: [], timLawan: [], riwayatCatatan: [] },
    { id: 'm4', tanggal: '2026-10-24', lawan: 'Bintang Timur', tempat: 'GOR Barat', jenis: 'Liga', status: 'Selesai', timSendiri: [], timLawan: [], riwayatCatatan: [] },
    { id: 'm5', tanggal: '2026-10-17', lawan: 'Rajawali', tempat: 'GOR Selatan', jenis: 'Liga', status: 'Selesai', timSendiri: [], timLawan: [], riwayatCatatan: [] }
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

  // Media contoh untuk laporan scout (10 foto + 5 video = 15 file sesuai Skeleton)
  function buatMediaCalon(depan) {
    var hasil = [];
    for (var i = 1; i <= 10; i++) {
      hasil.push({ id: depan + '_f' + i, jenis: 'Foto', nama: 'Foto_' + depan + '_' + (i < 10 ? '0' + i : i) + '.jpg', ukuran: '1,4 MB' });
    }
    var namaVid = ['Aksi_' + depan + '_Liga.mp4', 'Latihan_' + depan + '.mp4', 'Tembakan_3P_' + depan + '.mp4', 'Defense_' + depan + '.mp4', 'Highlight_' + depan + '.mp4'];
    namaVid.forEach(function (v, idx) {
      hasil.push({ id: depan + '_v' + (idx + 1), jenis: 'Video', nama: v, ukuran: '18,2 MB' });
    });
    return hasil;
  }

  // Riwayat laga Satria Mahardika persis sesuai Skeleton SC01/PL05/SC04
  var LAGA_SATRIA = [
    { nomorLaga: 1, tanggal: '2026-11-09', lawan: 'Garuda Muda Sleman', tempat: 'GOR Sleman', jenis: 'Liga', bermain: true, fg: 6, fga: 13, p3: 2, p3a: 6, ft: 4, fta: 4, reb: 4, ast: 6, stl: 2, blk: 0, to: 2 },
    { nomorLaga: 2, tanggal: '2026-11-02', lawan: 'Bina Muda Kulon Progo', tempat: 'GOR Wates', jenis: 'Turnamen', bermain: true, fg: 5, fga: 12, p3: 1, p3a: 4, ft: 3, fta: 4, reb: 3, ast: 4, stl: 1, blk: 1, to: 4 },
    { nomorLaga: 3, tanggal: '2026-10-26', lawan: 'Tunas Bantul', tempat: 'GOR Bantul', jenis: 'Turnamen', bermain: true, fg: 8, fga: 17, p3: 3, p3a: 7, ft: 6, fta: 8, reb: 4, ast: 5, stl: 2, blk: 1, to: 2 },
    { nomorLaga: 4, tanggal: '2026-10-19', lawan: 'Satria Muda Gunungkidul', tempat: 'GOR Wonosari', jenis: 'Liga', bermain: true, fg: 4, fga: 11, p3: 2, p3a: 5, ft: 2, fta: 2, reb: 5, ast: 3, stl: 0, blk: 0, to: 3 },
    { nomorLaga: 5, tanggal: '2026-10-12', lawan: 'Pelita Jaya Muda', tempat: 'GOR Amongrogo', jenis: 'Liga', bermain: true, fg: 7, fga: 14, p3: 2, p3a: 5, ft: 4, fta: 5, reb: 6, ast: 3, stl: 1, blk: 0, to: 3 }
  ];

  // Daftar Calon Pemain (untuk PL05, PL06, PL07, SC01, SC02, SC03, SC04)
  var CALON_PEMAIN = [
    {
      id: 'c1', nama: 'Satria Mahardika', timTerakhir: 'Universitas Negeri Yogyakarta',
      posisi: 'Point Guard', jenisKelamin: 'Laki-laki',
      tinggi: 182, berat: 75, wingspan: 188, kecepatanLari: 4.1, loncatanMaks: 72,
      namaScout: 'Nadia Safitri', statusLaporan: 'terkirim', tanggalDitambahkan: '2026-11-12',
      riwayatLaga: LAGA_SATRIA,
      media: buatMediaCalon('Satria'),
      rekomendasi: {
        grade: 'B',
        label: 'Direkomendasikan untuk trial',
        catatan: 'Akurasi tembakan 3 poin konsisten, visi bermain baik saat transisi cepat, namun kekuatan fisik saat duel di paint area masih perlu diuji lebih lanjut saat sesi trial tim utama.'
      }
    },
    {
      id: 'c2', nama: 'Raka Pratama', timTerakhir: 'SMA Negeri 3 Bandung',
      posisi: 'Shooting Guard', jenisKelamin: 'Laki-laki',
      tinggi: 190, berat: 82, wingspan: 196, kecepatanLari: 4.3, loncatanMaks: 68,
      namaScout: 'Fajar Hidayat', statusLaporan: 'terkirim', tanggalDitambahkan: '2026-11-11',
      riwayatLaga: [
        { nomorLaga: 1, tanggal: '2026-11-08', lawan: 'SMA Bintang Bandung', tempat: 'GOR Pajajaran', jenis: 'Liga', bermain: true, fg: 7, fga: 15, p3: 3, p3a: 7, ft: 3, fta: 4, reb: 5, ast: 3, stl: 2, blk: 0, to: 2 },
        { nomorLaga: 2, tanggal: '2026-11-01', lawan: 'Cimahi Muda', tempat: 'GOR C-Tra', jenis: 'Turnamen', bermain: true, fg: 6, fga: 13, p3: 2, p3a: 5, ft: 2, fta: 2, reb: 4, ast: 2, stl: 1, blk: 1, to: 2 },
        { nomorLaga: 3, tanggal: '2026-10-25', lawan: 'Garuda Priangan', tempat: 'GOR Pajajaran', jenis: 'Liga', bermain: true, fg: 5, fga: 12, p3: 2, p3a: 6, ft: 4, fta: 5, reb: 3, ast: 4, stl: 1, blk: 0, to: 1 }
      ],
      media: buatMediaCalon('Raka'),
      rekomendasi: null // Contoh laporan terkirim tapi belum ada rekomendasi
    },
    {
      id: 'c3', nama: 'Rafi Pratama', timTerakhir: 'SMA Negeri 1 Yogyakarta',
      posisi: 'Point Guard', jenisKelamin: 'Laki-laki',
      tinggi: null, berat: null, wingspan: null, kecepatanLari: null, loncatanMaks: null,
      namaScout: 'Fajar Hidayat', statusLaporan: 'belum_dimulai', tanggalDitambahkan: '2026-11-15',
      riwayatLaga: [],
      media: [],
      rekomendasi: null
    },
    {
      id: 'c4', nama: 'Bagas Prakoso', timTerakhir: 'Club Garuda Muda Sleman',
      posisi: 'Shooting Guard', jenisKelamin: 'Laki-laki',
      tinggi: 186, berat: 79, wingspan: 191, kecepatanLari: 4.3, loncatanMaks: 69,
      namaScout: 'Nadia Safitri', statusLaporan: 'terkirim', tanggalDitambahkan: '2026-11-09',
      riwayatLaga: [
        { nomorLaga: 1, tanggal: '2026-11-05', lawan: 'Elang Sleman', tempat: 'GOR Pangukan', jenis: 'Liga', bermain: true, fg: 6, fga: 14, p3: 3, p3a: 8, ft: 2, fta: 2, reb: 3, ast: 2, stl: 1, blk: 0, to: 2 },
        { nomorLaga: 2, tanggal: '2026-10-29', lawan: 'Klaten Putra', tempat: 'GOR Sleman', jenis: 'Turnamen', bermain: true, fg: 5, fga: 11, p3: 2, p3a: 5, ft: 1, fta: 2, reb: 4, ast: 3, stl: 2, blk: 0, to: 1 }
      ],
      media: buatMediaCalon('Bagas'),
      rekomendasi: {
        grade: 'A',
        label: 'Sangat direkomendasikan untuk trial',
        catatan: 'Efisiensi tembakan jarak jauh sangat tinggi dan pertahanan perimeter disiplin.'
      }
    },
    {
      id: 'c5', nama: 'Yoga Pranata', timTerakhir: 'SMA Negeri 3 Bantul',
      posisi: 'Center', jenisKelamin: 'Laki-laki',
      tinggi: 202, berat: 99, wingspan: 210, kecepatanLari: 4.9, loncatanMaks: 61,
      namaScout: 'Rendra Wijaya', statusLaporan: 'terkirim', tanggalDitambahkan: '2026-11-06',
      riwayatLaga: [
        { nomorLaga: 1, tanggal: '2026-11-03', lawan: 'Bantul Raya', tempat: 'GOR Bantul', jenis: 'Liga', bermain: true, fg: 6, fga: 10, p3: 0, p3a: 0, ft: 3, fta: 5, reb: 11, ast: 1, stl: 0, blk: 3, to: 2 },
        { nomorLaga: 2, tanggal: '2026-10-27', lawan: 'Kulon Progo Stars', tempat: 'GOR Wates', jenis: 'Liga', bermain: true, fg: 5, fga: 9, p3: 0, p3a: 0, ft: 2, fta: 4, reb: 9, ast: 2, stl: 1, blk: 2, to: 1 }
      ],
      media: buatMediaCalon('Yoga'),
      rekomendasi: {
        grade: 'B',
        label: 'Direkomendasikan untuk trial',
        catatan: 'Dominan dalam rebound dan rim protection, perlu meningkatkan akurasi free throw.'
      }
    },
    {
      id: 'c6', nama: 'Rendi Kurniawan', timTerakhir: 'SMA Negeri 1 Sleman',
      posisi: 'Small Forward', jenisKelamin: 'Laki-laki',
      tinggi: 191, berat: 83, wingspan: 197, kecepatanLari: 4.4, loncatanMaks: 67,
      namaScout: 'Fajar Hidayat', statusLaporan: 'draf', tanggalDitambahkan: '2026-11-04',
      riwayatLaga: [
        { nomorLaga: 1, tanggal: '2026-10-30', lawan: 'Sleman United', tempat: 'GOR Klebengan', jenis: 'Friendly/Sparring', bermain: true, fg: 5, fga: 11, p3: 1, p3a: 4, ft: 2, fta: 3, reb: 5, ast: 2, stl: 1, blk: 1, to: 2 }
      ],
      media: [],
      rekomendasi: null
    },
    {
      id: 'c7', nama: 'Dito Anggara', timTerakhir: 'Universitas Gadjah Mada',
      posisi: 'Power Forward', jenisKelamin: 'Laki-laki',
      tinggi: 197, berat: 93, wingspan: 204, kecepatanLari: 4.6, loncatanMaks: 64,
      namaScout: 'Sinta Maharani', statusLaporan: 'terkirim', tanggalDitambahkan: '2026-11-01',
      riwayatLaga: [
        { nomorLaga: 1, tanggal: '2026-10-28', lawan: 'UNY Basket', tempat: 'GOR Pancasila', jenis: 'Liga', bermain: true, fg: 6, fga: 12, p3: 1, p3a: 3, ft: 3, fta: 4, reb: 8, ast: 2, stl: 1, blk: 1, to: 2 },
        { nomorLaga: 2, tanggal: '2026-10-21', lawan: 'Atma Jaya', tempat: 'GOR Klebengan', jenis: 'Turnamen', bermain: true, fg: 5, fga: 11, p3: 0, p3a: 2, ft: 4, fta: 5, reb: 7, ast: 1, stl: 1, blk: 2, to: 1 }
      ],
      media: buatMediaCalon('Dito'),
      rekomendasi: {
        grade: 'C',
        label: 'Dapat dipertimbangkan',
        catatan: 'Postur solid dan pekerja keras di rebound, namun masih kurang konsisten saat tembakan menengah.'
      }
    },
    {
      id: 'c8', nama: 'Fikri Ramadhan', timTerakhir: 'SMA Negeri 2 Depok',
      posisi: 'Point Guard', jenisKelamin: 'Laki-laki',
      tinggi: 179, berat: 72, wingspan: 185, kecepatanLari: 4.2, loncatanMaks: 66,
      namaScout: 'Nadia Safitri', statusLaporan: 'terkirim', tanggalDitambahkan: '2026-10-28',
      riwayatLaga: [
        { nomorLaga: 1, tanggal: '2026-10-22', lawan: 'Depok Hawks', tempat: 'GOR Depok', jenis: 'Liga', bermain: true, fg: 4, fga: 10, p3: 1, p3a: 4, ft: 2, fta: 2, reb: 3, ast: 6, stl: 2, blk: 0, to: 2 }
      ],
      media: buatMediaCalon('Fikri'),
      rekomendasi: null
    }
  ];

  // Pilihan Grade Rekomendasi (sesuai Skeleton SC04)
  var GRADE_REKOMENDASI = [
    { kode: 'A', judul: 'Sangat direkomendasikan untuk trial', deskripsi: 'Lebih unggul dari pemain tim di posisi yang sama, bisa langsung jadi pemain inti.' },
    { kode: 'B', judul: 'Direkomendasikan untuk trial', deskripsi: 'Setara dengan pemain tim di posisi yang sama, bisa masuk rotasi.' },
    { kode: 'C', judul: 'Dapat dipertimbangkan', deskripsi: 'Di bawah pemain tim, tapi punya satu keunggulan menonjol.' },
    { kode: 'D', judul: 'Kurang direkomendasikan', deskripsi: 'Di bawah pemain tim di sebagian besar statistik.' },
    { kode: 'E', judul: 'Tidak direkomendasikan', deskripsi: 'Belum memenuhi standar tim.' }
  ];

  // Ekspor ke namespace global
  window.Spiritz.data = {
    pemainTim: PEMAIN_TIM,
    timLawan: TIM_LAWAN,
    pertandinganTim: PERTANDINGAN_TIM,
    daftarScout: DAFTAR_SCOUT,
    calonPemain: CALON_PEMAIN,
    gradeRekomendasi: GRADE_REKOMENDASI
  };

  window.Spiritz.utils = {
    buatInisial: buatInisial,
    hitungPoin: hitungPoin,
    hitungPersen: hitungPersen,
    hitungStatUmum: hitungStatUmum,
    formatAngka: formatAngka,
    formatPersen: formatPersen,
    formatTanggal: formatTanggal
  };
})();
