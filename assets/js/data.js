/**
 * SEED DATA DUMMY — Prototype SI Penggajian & Penjurnalan CV Wira Medical Care
 * Semua nama dan angka FIKTIF. Jangan ubah objek ini saat runtime;
 * gunakan Store (store.js) yang menyalin seed ke localStorage.
 */
(function () {
  const akun = [
    { kode: '1-101', nama: 'Kas', jenis: 'Aset' },
    { kode: '1-102', nama: 'Bank', jenis: 'Aset' },
    { kode: '1-130', nama: 'Piutang Karyawan', jenis: 'Aset' },
    { kode: '5-101', nama: 'Beban Gaji Pegawai Tetap', jenis: 'Beban' },
    { kode: '5-102', nama: 'Beban Upah Freelance', jenis: 'Beban' },
  ];

  const posisiFreelance = ['Perawat', 'Sopir', 'Petugas Jenazah'];

  const pegawai = [
    // Pegawai tetap
    { id: 'P001', nip: 'WMC-T-001', nama: 'Ni Made Ayu Lestari', status: 'tetap', jabatan: 'Staf Administrasi', noHp: '081234560001', noKtp: '5171014503950001', alamat: 'Jl. Tukad Barito No. 12, Denpasar Selatan', bank: 'BPD Bali', noRekening: '0110223344551', tanggalMasuk: '2019-03-01', aktif: true },
    { id: 'P002', nip: 'WMC-T-002', nama: 'I Putu Gede Arsana', status: 'tetap', jabatan: 'Perawat', noHp: '081234560002', noKtp: '5171021507940002', alamat: 'Jl. Tukad Yeh Aya No. 45, Denpasar Selatan', bank: 'BRI', noRekening: '4567012345671', tanggalMasuk: '2018-07-15', aktif: true },
    { id: 'P003', nip: 'WMC-T-003', nama: 'I Komang Adi Saputra', status: 'tetap', jabatan: 'Sopir Ambulans', noHp: '081234560003', noKtp: '5171030804920003', alamat: 'Jl. Pulau Saelus No. 19, Sesetan, Denpasar', bank: 'BPD Bali', noRekening: '0110998877662', tanggalMasuk: '2020-01-06', aktif: true },
    { id: 'P004', nip: 'WMC-T-004', nama: 'Ni Kadek Sri Wahyuni', status: 'tetap', jabatan: 'Staf Gudang Oksigen', noHp: '081234560004', noKtp: '5171045209960004', alamat: 'Jl. Raya Sesetan No. 88, Denpasar Selatan', bank: 'BNI', noRekening: '0987654321004', tanggalMasuk: '2021-05-10', aktif: true },
    { id: 'P005', nip: 'WMC-T-005', nama: 'I Wayan Darma Putra', status: 'tetap', jabatan: 'Staf Perawatan Jenazah', noHp: '081234560005', noKtp: '5171012111910005', alamat: 'Jl. Tukad Pakerisan No. 33, Panjer, Denpasar', bank: 'BRI', noRekening: '4567098765435', tanggalMasuk: '2022-02-01', aktif: true },
    // Pegawai freelance
    { id: 'F001', nip: 'WMC-F-001', nama: 'Ni Luh Putu Sari', status: 'freelance', jabatan: 'Perawat', noHp: '081234561001', noKtp: '5103025406970001', alamat: 'Jl. Bypass Ngurah Rai No. 102, Jimbaran', bank: 'BPD Bali', noRekening: '0111000011001', tanggalMasuk: '2023-04-01', aktif: true },
    { id: 'F002', nip: 'WMC-F-002', nama: 'I Gede Bagus Mahendra', status: 'freelance', jabatan: 'Sopir', noHp: '081234561002', noKtp: '5171021208930002', alamat: 'Jl. Danau Tamblingan No. 27, Sanur, Denpasar', bank: 'BRI', noRekening: '4567000011002', tanggalMasuk: '2022-09-12', aktif: true },
    { id: 'F003', nip: 'WMC-F-003', nama: 'Ni Kadek Ratna Dewi', status: 'freelance', jabatan: 'Perawat', noHp: '081234561003', noKtp: '5171034912980003', alamat: 'Jl. Merdeka No. 14, Renon, Denpasar Timur', bank: 'BNI', noRekening: '0987000011003', tanggalMasuk: '2024-01-08', aktif: true },
    { id: 'F004', nip: 'WMC-F-004', nama: 'I Made Wirawan', status: 'freelance', jabatan: 'Petugas Jenazah', noHp: '081234561004', noKtp: '5171010505890004', alamat: 'Jl. Palapa XI No. 9, Sesetan, Denpasar', bank: 'BPD Bali', noRekening: '0111000011004', tanggalMasuk: '2021-11-20', aktif: true },
    { id: 'F005', nip: 'WMC-F-005', nama: 'I Ketut Suardana', status: 'freelance', jabatan: 'Sopir', noHp: '081234561005', noKtp: '5103051903900005', alamat: 'Jl. Raya Sading No. 51, Mengwi, Badung', bank: 'BRI', noRekening: '4567000011005', tanggalMasuk: '2023-06-03', aktif: true },
    { id: 'F006', nip: 'WMC-F-006', nama: 'Ni Putu Eka Pratiwi', status: 'freelance', jabatan: 'Perawat', noHp: '081234561006', noKtp: '5103016101990006', alamat: 'Jl. Uluwatu No. 76, Pecatu, Badung', bank: 'Mandiri', noRekening: '1450000011006', tanggalMasuk: '2024-08-19', aktif: true },
    { id: 'F007', nip: 'WMC-F-007', nama: 'I Nyoman Budiarta', status: 'freelance', jabatan: 'Petugas Jenazah', noHp: '081234561007', noKtp: '5171041707880007', alamat: 'Jl. Gunung Agung No. 63, Denpasar Barat', bank: 'BPD Bali', noRekening: '0111000011007', tanggalMasuk: '2022-03-14', aktif: true },
    { id: 'F008', nip: 'WMC-F-008', nama: 'I Kadek Yoga Pratama', status: 'freelance', jabatan: 'Sopir', noHp: '081234561008', noKtp: '5171012802960008', alamat: 'Jl. Waturenggong No. 21, Panjer, Denpasar', bank: 'BNI', noRekening: '0987000011008', tanggalMasuk: '2025-02-10', aktif: true },
    { id: 'F009', nip: 'WMC-F-009', nama: 'Ni Komang Tri Astuti', status: 'freelance', jabatan: 'Perawat', noHp: '081234561009', noKtp: '5103015510000009', alamat: 'Jl. Dharmawangsa No. 40, Ungasan, Badung', bank: 'BRI', noRekening: '4567000011009', tanggalMasuk: '2025-07-01', aktif: true },
    { id: 'F010', nip: 'WMC-F-010', nama: 'I Wayan Sudiarsa', status: 'freelance', jabatan: 'Petugas Jenazah', noHp: '081234561010', noKtp: '5171020309850010', alamat: 'Jl. Sidakarya No. 15, Denpasar Selatan', bank: 'BPD Bali', noRekening: '0111000011010', tanggalMasuk: '2020-10-05', aktif: false },
  ];

  // Komponen gaji pegawai tetap (per bulan)
  const komponenGaji = [
    { pegawaiId: 'P001', gajiPokok: 3500000, tunjanganMakan: 300000, tunjanganTransport: 200000 },
    { pegawaiId: 'P002', gajiPokok: 4300000, tunjanganMakan: 300000, tunjanganTransport: 200000 },
    { pegawaiId: 'P003', gajiPokok: 3350000, tunjanganMakan: 300000, tunjanganTransport: 300000 },
    { pegawaiId: 'P004', gajiPokok: 3200000, tunjanganMakan: 300000, tunjanganTransport: 200000 },
    { pegawaiId: 'P005', gajiPokok: 3650000, tunjanganMakan: 300000, tunjanganTransport: 200000 },
  ];

  const jenisPekerjaan = [
    { id: 'JP01', nama: 'Rawat Luka (Home Care)', aktif: true },
    { id: 'JP02', nama: 'Pemasangan Infus', aktif: true },
    { id: 'JP03', nama: 'Pemasangan Kateter', aktif: true },
    { id: 'JP04', nama: 'Antar Pasien dengan Ambulans', aktif: true },
    { id: 'JP05', nama: 'Antar Jenazah dengan Ambulans', aktif: true },
    { id: 'JP06', nama: 'Pemasangan Freezer Jenazah', aktif: true },
    { id: 'JP07', nama: 'Memandikan & Merawat Jenazah', aktif: true },
    { id: 'JP08', nama: 'Antar Tabung Oksigen', aktif: true },
  ];

  // Tarif = jenis pekerjaan × posisi
  const tarif = [
    { id: 'TR01', jenisId: 'JP01', posisi: 'Perawat', nominal: 100000, berlakuMulai: '2026-01-01', aktif: true },
    { id: 'TR02', jenisId: 'JP02', posisi: 'Perawat', nominal: 150000, berlakuMulai: '2026-01-01', aktif: true },
    { id: 'TR03', jenisId: 'JP03', posisi: 'Perawat', nominal: 150000, berlakuMulai: '2026-01-01', aktif: true },
    { id: 'TR04', jenisId: 'JP04', posisi: 'Sopir', nominal: 150000, berlakuMulai: '2026-01-01', aktif: true },
    { id: 'TR05', jenisId: 'JP04', posisi: 'Perawat', nominal: 150000, berlakuMulai: '2026-01-01', aktif: true },
    { id: 'TR06', jenisId: 'JP05', posisi: 'Sopir', nominal: 200000, berlakuMulai: '2026-01-01', aktif: true },
    { id: 'TR07', jenisId: 'JP05', posisi: 'Petugas Jenazah', nominal: 150000, berlakuMulai: '2026-01-01', aktif: true },
    { id: 'TR08', jenisId: 'JP06', posisi: 'Sopir', nominal: 200000, berlakuMulai: '2026-01-01', aktif: true },
    { id: 'TR09', jenisId: 'JP06', posisi: 'Petugas Jenazah', nominal: 150000, berlakuMulai: '2026-01-01', aktif: true },
    { id: 'TR10', jenisId: 'JP07', posisi: 'Petugas Jenazah', nominal: 250000, berlakuMulai: '2026-01-01', aktif: true },
    { id: 'TR11', jenisId: 'JP08', posisi: 'Sopir', nominal: 75000, berlakuMulai: '2026-01-01', aktif: true },
  ];

  const users = [
    { id: 'U001', username: 'owner', password: 'owner123', nama: 'I Made Wira Santika', role: 'owner', pegawaiId: null, noHp: '081138000001', noKtp: '5171011001800001', alamat: 'Jl. Palapa XIV No. 2, Sesetan, Denpasar Selatan', bank: 'BPD Bali', noRekening: '0110112233441', aktif: true },
    { id: 'U002', username: 'hrd', password: 'hrd123', nama: 'Ni Luh Ayu Pradnyani', role: 'hrd', pegawaiId: null, noHp: '081138000002', noKtp: '5171025204880002', alamat: 'Jl. Tukad Badung No. 18, Renon, Denpasar Selatan', bank: 'BRI', noRekening: '4567001122332', aktif: true },
    { id: 'U003', username: 'accounting', password: 'accounting123', nama: 'Kadek Dewi Anggreni', role: 'accounting', pegawaiId: null, noHp: '081138000003', noKtp: '5171034808910003', alamat: 'Jl. Pulau Komodo No. 7, Denpasar Barat', bank: 'BNI', noRekening: '0987001122333', aktif: true },
    { id: 'U004', username: 'pegawai', password: 'pegawai123', nama: 'I Putu Gede Arsana', role: 'pegawai', pegawaiId: 'P002', aktif: true },
    { id: 'U005', username: 'freelance', password: 'freelance123', nama: 'Ni Luh Putu Sari', role: 'pegawai', pegawaiId: 'F001', aktif: true },
  ];

  // ---- Job freelance: [id, tanggal, pegawaiId, jenisId, lokasi]
  const jobRaw = [
    // Oktober 2026 (sudah dibayar)
    ['JOB-0001', '2026-10-02', 'F001', 'JP01', 'Jimbaran'],
    ['JOB-0002', '2026-10-03', 'F002', 'JP04', 'Sanur'],
    ['JOB-0003', '2026-10-05', 'F004', 'JP07', 'Sesetan'],
    ['JOB-0004', '2026-10-05', 'F002', 'JP05', 'Sesetan → Mumbul'],
    ['JOB-0005', '2026-10-09', 'F003', 'JP02', 'Renon'],
    ['JOB-0006', '2026-10-12', 'F005', 'JP06', 'Sading'],
    ['JOB-0007', '2026-10-12', 'F007', 'JP06', 'Sading'],
    ['JOB-0008', '2026-10-15', 'F001', 'JP03', 'Kuta'],
    ['JOB-0009', '2026-10-18', 'F008', 'JP08', 'Panjer'],
    ['JOB-0010', '2026-10-21', 'F006', 'JP01', 'Bukit Pecatu'],
    ['JOB-0011', '2026-10-24', 'F004', 'JP05', 'Ubung → Tabanan'],
    ['JOB-0012', '2026-10-27', 'F003', 'JP01', 'Nusa Dua'],
    // November 2026 (tercatat, belum direkap)
    ['JOB-0013', '2026-11-01', 'F001', 'JP01', 'Bukit Pecatu'],
    ['JOB-0014', '2026-11-02', 'F002', 'JP06', 'Sading'],
    ['JOB-0015', '2026-11-02', 'F004', 'JP06', 'Sading'],
    ['JOB-0016', '2026-11-04', 'F003', 'JP02', 'Denpasar Barat'],
    ['JOB-0017', '2026-11-06', 'F005', 'JP04', 'Gianyar'],
    ['JOB-0018', '2026-11-08', 'F007', 'JP07', 'Sesetan'],
    ['JOB-0019', '2026-11-08', 'F008', 'JP05', 'Sesetan → Badung'],
    ['JOB-0020', '2026-11-11', 'F006', 'JP03', 'Kerobokan'],
    ['JOB-0021', '2026-11-13', 'F001', 'JP02', 'Sanur'],
    ['JOB-0022', '2026-11-15', 'F002', 'JP08', 'Pemogan'],
    ['JOB-0023', '2026-11-18', 'F009', 'JP01', 'Ungasan'],
    ['JOB-0024', '2026-11-20', 'F004', 'JP05', 'Denpasar → Klungkung'],
    ['JOB-0025', '2026-11-22', 'F005', 'JP08', 'Sidakarya'],
    ['JOB-0026', '2026-11-25', 'F003', 'JP01', 'Tuban'],
    ['JOB-0027', '2026-11-27', 'F007', 'JP05', 'Sesetan → Gianyar'],
  ];

  function cariTarif(jenisId, posisi) {
    return tarif.find((t) => t.jenisId === jenisId && t.posisi === posisi && t.aktif);
  }
  function pegawaiById(id) { return pegawai.find((p) => p.id === id); }

  const jobFreelance = jobRaw.map(([id, tanggal, pegawaiId, jenisId, lokasi]) => {
    const p = pegawaiById(pegawaiId);
    const t = cariTarif(jenisId, p.jabatan);
    return {
      id, tanggal, pegawaiId, jenisId, posisi: p.jabatan,
      tarifId: t.id, nominal: t.nominal, lokasi,
      keterangan: '',
      status: tanggal.startsWith('2026-10') ? 'dibayar' : 'tercatat',
      pengajuanId: tanggal.startsWith('2026-10') ? 'PG-0002' : null,
      dicatatOleh: 'accounting',
    };
  });

  // ---- Pengajuan pembayaran
  function detailTetap(potonganMap, lemburMap) {
    return komponenGaji.map((k) => {
      const potongan = (potonganMap && potonganMap[k.pegawaiId]) || 0;
      const lembur = (lemburMap && lemburMap[k.pegawaiId]) || 0;
      const bruto = k.gajiPokok + k.tunjanganMakan + k.tunjanganTransport + lembur;
      return {
        pegawaiId: k.pegawaiId,
        gajiPokok: k.gajiPokok,
        tunjanganMakan: k.tunjanganMakan,
        tunjanganTransport: k.tunjanganTransport,
        lembur,
        potonganKasbon: potongan,
        bruto,
        total: bruto - potongan,
      };
    });
  }
  function detailFreelance(periode) {
    const map = {};
    jobFreelance.filter((j) => j.tanggal.startsWith(periode)).forEach((j) => {
      if (!map[j.pegawaiId]) map[j.pegawaiId] = { pegawaiId: j.pegawaiId, jobIds: [], jumlahJob: 0, total: 0 };
      map[j.pegawaiId].jobIds.push(j.id);
      map[j.pegawaiId].jumlahJob += 1;
      map[j.pegawaiId].total += j.nominal;
    });
    return Object.values(map);
  }
  const sum = (arr, key) => arr.reduce((s, x) => s + x[key], 0);

  const dTetapOkt = detailTetap({ P003: 500000 }, { P002: 200000, P003: 150000 });
  const dFreeOkt = detailFreelance('2026-10');
  const dTetapNov = detailTetap({ P004: 300000 }, { P002: 150000, P005: 100000 });

  const pengajuan = [
    {
      id: 'PG-0001', jenis: 'tetap', periode: '2026-10', status: 'dibayar',
      detail: dTetapOkt, total: sum(dTetapOkt, 'total'),
      dibuatOleh: 'accounting', tanggalDibuat: '2026-10-25', tanggalDiajukan: '2026-10-25',
      disetujuiOleh: 'owner', tanggalDisetujui: '2026-10-26', catatanOwner: '',
      pembayaran: { tanggal: '2026-10-28', akunKas: '1-102', noBukti: 'BKK-2610-001' },
      jurnalId: 'JU-0001',
      riwayat: [
        { tanggal: '2026-10-25', oleh: 'accounting', aksi: 'Diajukan' },
        { tanggal: '2026-10-26', oleh: 'owner', aksi: 'Disetujui' },
        { tanggal: '2026-10-28', oleh: 'accounting', aksi: 'Dibayar' },
      ],
    },
    {
      id: 'PG-0002', jenis: 'freelance', periode: '2026-10', status: 'dibayar',
      detail: dFreeOkt, total: sum(dFreeOkt, 'total'),
      dibuatOleh: 'accounting', tanggalDibuat: '2026-10-29', tanggalDiajukan: '2026-10-29',
      disetujuiOleh: 'owner', tanggalDisetujui: '2026-10-30', catatanOwner: '',
      pembayaran: { tanggal: '2026-10-31', akunKas: '1-102', noBukti: 'BKK-2610-002' },
      jurnalId: 'JU-0002',
      riwayat: [
        { tanggal: '2026-10-29', oleh: 'accounting', aksi: 'Diajukan' },
        { tanggal: '2026-10-30', oleh: 'owner', aksi: 'Disetujui' },
        { tanggal: '2026-10-31', oleh: 'accounting', aksi: 'Dibayar' },
      ],
    },
    {
      id: 'PG-0003', jenis: 'tetap', periode: '2026-11', status: 'diajukan',
      detail: dTetapNov, total: sum(dTetapNov, 'total'),
      dibuatOleh: 'accounting', tanggalDibuat: '2026-11-25', tanggalDiajukan: '2026-11-25',
      disetujuiOleh: null, tanggalDisetujui: null, catatanOwner: '',
      pembayaran: null, jurnalId: null,
      riwayat: [{ tanggal: '2026-11-25', oleh: 'accounting', aksi: 'Diajukan' }],
    },
  ];

  // ---- Jurnal (Oktober, sudah terbentuk otomatis)
  const potOkt = sum(dTetapOkt, 'potonganKasbon');
  const jurnal = [
    {
      id: 'JU-0001', tanggal: '2026-10-28', noBukti: 'BKK-2610-001',
      keterangan: 'Pembayaran gaji pegawai tetap periode Oktober 2026',
      pengajuanId: 'PG-0001', otomatis: true,
      baris: [
        { akun: '5-101', debit: sum(dTetapOkt, 'bruto'), kredit: 0 },
        { akun: '1-130', debit: 0, kredit: potOkt },
        { akun: '1-102', debit: 0, kredit: sum(dTetapOkt, 'total') },
      ],
    },
    {
      id: 'JU-0002', tanggal: '2026-10-31', noBukti: 'BKK-2610-002',
      keterangan: 'Pembayaran upah freelance periode Oktober 2026',
      pengajuanId: 'PG-0002', otomatis: true,
      baris: [
        { akun: '5-102', debit: sum(dFreeOkt, 'total'), kredit: 0 },
        { akun: '1-102', debit: 0, kredit: sum(dFreeOkt, 'total') },
      ],
    },
  ];

  // Ringkasan 6 bulan untuk grafik dashboard Owner (Mei–Okt 2026, sebelum data rinci)
  const ringkasanHistoris = [
    { periode: '2026-05', tetap: 20600000, freelance: 2925000 },
    { periode: '2026-06', tetap: 20600000, freelance: 3450000 },
    { periode: '2026-07', tetap: 20600000, freelance: 2600000 },
    { periode: '2026-08', tetap: 20600000, freelance: 3125000 },
    { periode: '2026-09', tetap: 20600000, freelance: 2775000 },
  ];

  // ---- Absensi pegawai tetap (hari kerja Senin–Sabtu). Selain daftar di bawah = hadir.
  // 30 Nov 2026 sengaja belum diisi sebagai bahan uji "Input per Tanggal".
  const tidakHadir = {
    'P001|2026-10-14': 'izin', 'P002|2026-10-20': 'sakit', 'P003|2026-10-08': 'sakit', 'P003|2026-10-09': 'sakit',
    'P003|2026-10-26': 'alpha', 'P004|2026-10-17': 'izin', 'P005|2026-10-22': 'izin',
    'P001|2026-11-12': 'sakit', 'P002|2026-11-07': 'izin', 'P003|2026-11-16': 'alpha', 'P003|2026-11-17': 'izin',
    'P004|2026-11-10': 'sakit', 'P004|2026-11-11': 'sakit', 'P005|2026-11-21': 'alpha',
  };
  const absensi = [];
  [['2026-10', 31], ['2026-11', 29]].forEach(([periode, akhir]) => {
    const [y, m] = periode.split('-').map(Number);
    for (let h = 1; h <= akhir; h++) {
      if (new Date(y, m - 1, h).getDay() === 0) continue; // Minggu libur
      const tanggal = periode + '-' + String(h).padStart(2, '0');
      pegawai.filter((p) => p.status === 'tetap').forEach((p) => {
        absensi.push({
          id: 'ABS-' + String(absensi.length + 1).padStart(4, '0'), pegawaiId: p.id, tanggal,
          status: tidakHadir[p.id + '|' + tanggal] || 'hadir',
        });
      });
    }
  });

  const notifikasi = [
    {
      id: 'NTF-0001', targetRole: 'owner', targetPegawaiId: null,
      judul: 'Pengajuan pembayaran baru',
      pesan: 'Accounting mengajukan gaji pegawai tetap periode November 2026. Total: Rp20.550.000',
      ikon: 'file-earmark-text', warna: 'warning', href: 'persetujuan.html?id=PG-0003',
      dibaca: false, dibuatPada: '2026-11-25T09:15:00',
    },
    {
      id: 'NTF-0002', targetRole: 'accounting', targetPegawaiId: null,
      judul: 'Job freelance siap direkap',
      pesan: 'Ada 15 job freelance berstatus Tercatat pada periode November 2026 yang siap direkap.',
      ikon: 'collection', warna: 'info', href: 'rekap-freelance.html?periode=2026-11',
      dibaca: false, dibuatPada: '2026-11-27T14:20:00',
    },
    {
      id: 'NTF-0003', targetRole: 'hrd', targetPegawaiId: null,
      judul: 'Absensi November belum lengkap',
      pesan: 'Absensi pegawai tetap tanggal 30 Nov 2026 belum diisi.',
      ikon: 'calendar-x', warna: 'warning', href: 'absensi.html?tanggal=2026-11-30',
      dibaca: false, dibuatPada: '2026-11-30T08:00:00',
    },
    {
      id: 'NTF-0004', targetRole: 'pegawai', targetPegawaiId: 'P002',
      judul: 'Gaji periode Oktober 2026 telah dibayar',
      pesan: 'Pembayaran gaji tetap sebesar Rp4.950.000 telah diproses (BKK-2610-001).',
      ikon: 'wallet2', warna: 'success', href: 'riwayat.html?id=PG-0001',
      dibaca: false, dibuatPada: '2026-10-28T16:10:00',
    },
    {
      id: 'NTF-0005', targetRole: 'pegawai', targetPegawaiId: 'F001',
      judul: 'Upah freelance periode Oktober 2026 dibayar',
      pesan: 'Pembayaran 2 job sebesar Rp250.000 telah diproses (BKK-2610-002).',
      ikon: 'wallet2', warna: 'success', href: 'riwayat.html?id=PG-0002',
      dibaca: false, dibuatPada: '2026-10-31T16:15:00',
    },
  ];

  window.SEED = {
    versi: 6,
    perusahaan: { nama: 'CV Wira Medical Care', alamat: 'Jl. Palapa XIV No. 2, Sesetan, Denpasar Selatan' },
    periodeAktif: '2026-11',
    ttdOwner: null,
    ttdAccounting: null,
    akun, posisiFreelance, pegawai, komponenGaji, jenisPekerjaan, tarif, users,
    jobFreelance, pengajuan, jurnal, ringkasanHistoris, absensi, notifikasi,
    counters: { JOB: 27, PG: 3, JU: 2, TR: 11, JP: 8, P: 5, F: 10, U: 5, ABS: absensi.length, NTF: notifikasi.length },
  };
})();
