/**
 * Store — penyimpanan data dummy di localStorage.
 * Pakai:  const db = Store.get();  ...ubah db...;  Store.save(db);
 */
(function () {
  const KEY = 'wmc_proto_db_v1';
  const clone = (o) => JSON.parse(JSON.stringify(o));
  let mem = null; // fallback bila localStorage tidak tersedia

  function read() {
    try {
      const raw = localStorage.getItem(KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return mem; }
  }
  function write(db) {
    try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { mem = db; }
  }

  const Store = {
    get() {
      let db = read();
      if (!db || db.versi !== window.SEED.versi) {
        db = clone(window.SEED);
        write(db);
      }
      return db;
    },
    save(db) { write(db); },
    reset() { const db = clone(window.SEED); write(db); return db; },

    /**
     * Membuat ID baru dengan menaikkan counter di db yang SAMA yang nanti disimpan.
     * nextId(db, 'JOB') → 'JOB-0028'.  nextId(db, 'F', {sep:'', pad:3}) → 'F011'
     */
    nextId(db, prefix, opt) {
      const o = Object.assign({ sep: '-', pad: 4 }, opt || {});
      db.counters[prefix] = (db.counters[prefix] || 0) + 1;
      return prefix + o.sep + String(db.counters[prefix]).padStart(o.pad, '0');
    },

    // ---------- Helper query ----------
    pegawai(id) { return Store.get().pegawai.find((p) => p.id === id); },
    jenis(id) { return Store.get().jenisPekerjaan.find((j) => j.id === id); },
    akun(kode) { return Store.get().akun.find((a) => a.kode === kode); },
    komponen(pegawaiId) { return Store.get().komponenGaji.find((k) => k.pegawaiId === pegawaiId); },

    /** Tarif aktif untuk jenis pekerjaan × posisi, atau undefined */
    cariTarif(jenisId, posisi) {
      return Store.get().tarif.find((t) => t.jenisId === jenisId && t.posisi === posisi && t.aktif);
    },
    /** Daftar jenis pekerjaan yang punya tarif aktif untuk posisi tsb */
    jenisUntukPosisi(posisi) {
      const db = Store.get();
      const ids = db.tarif.filter((t) => t.posisi === posisi && t.aktif).map((t) => t.jenisId);
      return db.jenisPekerjaan.filter((j) => j.aktif && ids.includes(j.id));
    },
    jobPeriode(periode) {
      return Store.get().jobFreelance.filter((j) => j.tanggal.startsWith(periode));
    },
    pengajuanAktif(jenis, periode) {
      return Store.get().pengajuan.find((p) => p.jenis === jenis && p.periode === periode && p.status !== 'ditolak');
    },
    /** Pengajuan terakhir (status apa pun) untuk jenis × periode di db yang diberikan */
    pengajuanPeriode(db, jenis, periode) {
      const list = db.pengajuan.filter((p) => p.jenis === jenis && p.periode === periode);
      return list[list.length - 1];
    },

    // ---------- Helper pengajuan ----------
    /** Ubah status + catat riwayat. Tidak menyimpan; panggil Store.save(db) sesudahnya. */
    ubahStatus(pengajuan, status, aksi, oleh) {
      pengajuan.status = status;
      Store.catatRiwayat(pengajuan, aksi, oleh);
    },
    catatRiwayat(pengajuan, aksi, oleh) {
      const tgl = window.Fmt ? Fmt.hariIni() : new Date().toISOString().slice(0, 10);
      pengajuan.riwayat = pengajuan.riwayat || [];
      pengajuan.riwayat.push({ tanggal: tgl, oleh: oleh || '-', aksi });
    },
    /** Kembalikan job milik pengajuan ke status 'tercatat'. jobIds opsional (default: semua). */
    lepasJob(db, pengajuanId, jobIds) {
      db.jobFreelance.forEach((j) => {
        if (j.pengajuanId === pengajuanId && (!jobIds || jobIds.includes(j.id))) {
          j.status = 'tercatat';
          j.pengajuanId = null;
        }
      });
    },
    /** Kelompokkan daftar job per pegawai → detail pengajuan freelance */
    hitungDetailFreelance(jobs) {
      const map = {};
      jobs.slice().sort((a, b) => a.tanggal.localeCompare(b.tanggal)).forEach((j) => {
        if (!map[j.pegawaiId]) map[j.pegawaiId] = { pegawaiId: j.pegawaiId, jobIds: [], jumlahJob: 0, total: 0 };
        map[j.pegawaiId].jobIds.push(j.id);
        map[j.pegawaiId].jumlahJob += 1;
        map[j.pegawaiId].total += j.nominal;
      });
      return Object.values(map).sort((a, b) => a.pegawaiId.localeCompare(b.pegawaiId));
    },
    // ---------- Absensi pegawai tetap ----------
    /** Daftar tanggal kerja (Senin–Sabtu) satu periode: ['2026-11-02', ...] */
    hariKerja(periode) {
      const [y, m] = periode.split('-').map(Number);
      const out = [];
      for (let h = 1; h <= new Date(y, m, 0).getDate(); h++) {
        if (new Date(y, m - 1, h).getDay() !== 0) out.push(periode + '-' + String(h).padStart(2, '0'));
      }
      return out;
    },
    /** Jumlah per status satu pegawai satu periode → { hadir, izin, sakit, alpha, total } */
    rekapAbsensi(db, pegawaiId, periode) {
      const r = { hadir: 0, izin: 0, sakit: 0, alpha: 0, total: 0 };
      db.absensi.forEach((a) => {
        if (a.pegawaiId === pegawaiId && a.tanggal.startsWith(periode)) { r[a.status] += 1; r.total += 1; }
      });
      return r;
    },
    /** Isi/ubah absensi (satu status per pegawai per tanggal). status kosong = hapus. Tidak menyimpan. */
    setAbsensi(db, pegawaiId, tanggal, status) {
      const i = db.absensi.findIndex((a) => a.pegawaiId === pegawaiId && a.tanggal === tanggal);
      if (!status) { if (i >= 0) db.absensi.splice(i, 1); return; }
      if (i >= 0) db.absensi[i].status = status;
      else db.absensi.push({ id: Store.nextId(db, 'ABS'), pegawaiId, tanggal, status });
    },

    // ---------- User ----------
    /** Nama tampilan user; akun yang terhubung ke pegawai mengikuti nama di data pegawai HRD */
    namaUser(db, u) {
      const p = u.pegawaiId && db.pegawai.find((x) => x.id === u.pegawaiId);
      return p ? p.nama : u.nama;
    },
    /** Daftar peran yang dimiliki user; HRD/Accounting yang terhubung ke pegawai aktif memiliki peran ganda + 'pegawai' */
    rolesUser(db, u) {
      if (!u) return [];
      if ((u.role === 'hrd' || u.role === 'accounting') && u.pegawaiId) {
        const p = db && db.pegawai.find((x) => x.id === u.pegawaiId);
        if (p && p.aktif) return [u.role, 'pegawai'];
      }
      return [u.role];
    },
    /** Data profil lengkap user sesuai atribut ERD (gabung users + pegawai + komponenGaji) */
    profilUser(db, sesi) {
      if (!db || !sesi) return null;
      const u = db.users.find((x) => x.username === sesi.username) || db.users.find((x) => x.id === sesi.id);
      if (!u) return null;
      const p = u.pegawaiId ? db.pegawai.find((x) => x.id === u.pegawaiId) : null;
      const k = p && p.status === 'tetap' ? db.komponenGaji.find((x) => x.pegawaiId === p.id) : null;
      const jenisPegawai = p ? (p.status === 'tetap' ? 'Pegawai Tetap' : 'Pegawai Freelance') : 'Manajemen / Staf';
      return {
        idUser: u.id,
        username: u.username,
        role: sesi.role || u.role,
        primaryRole: u.role,
        roles: Store.rolesUser(db, u),
        nama: p ? p.nama : u.nama,
        nip: p ? p.nip : null,
        jenisPegawai,
        jabatan: p ? p.jabatan : null,
        aktif: p ? (u.aktif && p.aktif) : u.aktif,
        noTelp: (p ? p.noHp : u.noHp) || '-',
        noKtp: (p ? p.noKtp : u.noKtp) || '-',
        alamat: (p ? p.alamat : u.alamat) || '-',
        bank: (p ? p.bank : u.bank) || '',
        noRekening: (p ? p.noRekening : u.noRekening) || '',
        gajiPokok: k ? k.gajiPokok : null,
        tunjanganMakan: k ? k.tunjanganMakan : null,
        tunjanganTransport: k ? k.tunjanganTransport : null,
        pegawaiId: u.pegawaiId || null,
      };
    },
    /** Validasi & ubah password user pada db yang diberikan (tidak menyimpan; panggil Store.save(db)) */
    ubahPassword(db, username, passLama, passBaru) {
      const u = db && db.users.find((x) => x.username === username);
      if (!u) return { ok: false, field: 'lama', error: 'Akun tidak ditemukan.' };
      if (passLama !== u.password) return { ok: false, field: 'lama', error: 'Password lama tidak sesuai.' };
      if (!passBaru || String(passBaru).length < 4) return { ok: false, field: 'baru', error: 'Password baru minimal 4 karakter.' };
      u.password = String(passBaru);
      return { ok: true, user: u };
    },

    /** Jumlah komponen gaji bulanan (gaji pokok + tunjangan makan + tunjangan transport), tanpa lembur */
    totalKomponen(k) { return k.gajiPokok + k.tunjanganMakan + k.tunjanganTransport; },
    /**
     * Hitung detail gaji tetap dari komponen gaji pegawai tetap aktif.
     * potongan & lembur = {pegawaiId: nominal}. Bruto = komponen + lembur; total = bruto − potongan kasbon.
     */
    hitungDetailTetap(db, potongan, lembur) {
      return db.pegawai.filter((p) => p.status === 'tetap' && p.aktif).map((p) => {
        const k = db.komponenGaji.find((x) => x.pegawaiId === p.id);
        if (!k) return null;
        const pot = (potongan && potongan[p.id]) || 0;
        const lbr = (lembur && lembur[p.id]) || 0;
        const bruto = Store.totalKomponen(k) + lbr;
        return {
          pegawaiId: p.id, gajiPokok: k.gajiPokok, tunjanganMakan: k.tunjanganMakan,
          tunjanganTransport: k.tunjanganTransport, lembur: lbr, potonganKasbon: pot, bruto, total: bruto - pot,
        };
      }).filter(Boolean);
    },
    /**
     * Ringkasan nilai penggajian satu periode per jenis.
     * Memakai pengajuan (selain draft/ditolak); bila tidak ada, memakai db.ringkasanHistoris (dianggap dibayar).
     * → { tetap:{nilai,status}, freelance:{nilai,status}, historis:boolean }
     */
    ringkasanPeriode(db, periode) {
      const hist = (db.ringkasanHistoris || []).find((h) => h.periode === periode);
      const satu = (jenis) => {
        const p = Store.pengajuanPeriode(db, jenis, periode);
        if (p && p.status !== 'draft' && p.status !== 'ditolak') return { nilai: p.total, status: p.status, pengajuanId: p.id };
        if (hist) return { nilai: hist[jenis], status: 'dibayar', pengajuanId: null };
        return { nilai: 0, status: p ? p.status : null, pengajuanId: p ? p.id : null };
      };
      return { tetap: satu('tetap'), freelance: satu('freelance'), historis: !!hist };
    },

    /** Hitung ulang total pengajuan dari detail */
    hitungTotal(pengajuan) {
      pengajuan.total = pengajuan.detail.reduce((s, d) => s + d.total, 0);
      return pengajuan.total;
    },

    /**
     * Buat jurnal otomatis dari pengajuan yang dibayar.
     * Mengubah db yang diberikan (tidak menyimpan) dan mengembalikan objek jurnal.
     * bayar = { tanggal:'2026-11-30', akunKas:'1-101'|'1-102', noBukti:'BKK-...' }
     */
    buatJurnalPembayaran(db, pengajuan, bayar) {
      const sum = (k) => pengajuan.detail.reduce((s, d) => s + (d[k] || 0), 0);
      const namaPeriode = window.Fmt ? Fmt.periode(pengajuan.periode) : pengajuan.periode;
      let baris;
      let ket;
      if (pengajuan.jenis === 'tetap') {
        const pot = sum('potonganKasbon');
        baris = [{ akun: '5-101', debit: sum('bruto'), kredit: 0 }];
        if (pot > 0) baris.push({ akun: '1-130', debit: 0, kredit: pot });
        baris.push({ akun: bayar.akunKas, debit: 0, kredit: sum('total') });
        ket = 'Pembayaran gaji pegawai tetap periode ' + namaPeriode;
      } else {
        baris = [
          { akun: '5-102', debit: sum('total'), kredit: 0 },
          { akun: bayar.akunKas, debit: 0, kredit: sum('total') },
        ];
        ket = 'Pembayaran upah freelance periode ' + namaPeriode;
      }
      db.counters.JU = (db.counters.JU || 0) + 1;
      const j = {
        id: 'JU-' + String(db.counters.JU).padStart(4, '0'),
        tanggal: bayar.tanggal, noBukti: bayar.noBukti, keterangan: ket,
        pengajuanId: pengajuan.id, otomatis: true, baris,
      };
      db.jurnal.push(j);
      return j;
    },

    /**
     * Pembayaran (pengajuan berstatus dibayar) milik satu pegawai, terbaru dulu.
     * → [{ pengajuan, detail }]  — detail = baris milik pegawai itu saja
     */
    pembayaranPegawai(db, pegawaiId) {
      return db.pengajuan
        .filter((p) => p.status === 'dibayar' && p.pembayaran)
        .map((p) => ({ pengajuan: p, detail: p.detail.find((d) => d.pegawaiId === pegawaiId) }))
        .filter((x) => x.detail)
        .sort((a, b) => b.pengajuan.pembayaran.tanggal.localeCompare(a.pengajuan.pembayaran.tanggal));
    },

    /** true jika total debit = total kredit */
    jurnalSeimbang(j) {
      const d = j.baris.reduce((s, b) => s + b.debit, 0);
      const k = j.baris.reduce((s, b) => s + b.kredit, 0);
      return d === k;
    },

    // ---------- Notifikasi lintas peran ----------
    /** Cek apakah notifikasi ditujukan untuk sesi ini */
    _milikSesi(n, sesi) {
      if (!n || !sesi || n.targetRole !== sesi.role) return false;
      return sesi.role !== 'pegawai' || n.targetPegawaiId === sesi.pegawaiId;
    },
    /** Daftar notifikasi milik sesi aktif (terbaru dulu) */
    notifikasiUser(db, sesi) {
      return (db.notifikasi || [])
        .filter((n) => Store._milikSesi(n, sesi))
        .slice()
        .sort((a, b) => (b.dibuatPada || '').localeCompare(a.dibuatPada || '') || b.id.localeCompare(a.id));
    },
    /** Tambah notifikasi ke db (tidak menyimpan; panggil Store.save(db) sesudahnya) */
    tambahNotif(db, item) {
      db.notifikasi = db.notifikasi || [];
      db.counters = db.counters || {};
      const n = {
        id: Store.nextId(db, 'NTF'),
        targetRole: item.targetRole,
        targetPegawaiId: item.targetPegawaiId || null,
        judul: item.judul || 'Notifikasi',
        pesan: item.pesan || '',
        ikon: item.ikon || 'bell',
        warna: item.warna || 'primary',
        href: item.href || 'dashboard.html',
        dibaca: false,
        dibuatPada: item.dibuatPada || new Date().toISOString(),
      };
      db.notifikasi.unshift(n);
      if (db.notifikasi.length > 60) db.notifikasi.length = 60;
      return n;
    },
    /** Tandai satu notifikasi milik sesi sebagai dibaca */
    bacaNotif(db, id, sesi) {
      const n = (db.notifikasi || []).find((x) => x.id === id && Store._milikSesi(x, sesi));
      if (n) n.dibaca = true;
      return n;
    },
    /** Tandai seluruh notifikasi milik sesi sebagai dibaca */
    bacaSemuaNotif(db, sesi) {
      let n = 0;
      (db.notifikasi || []).forEach((x) => {
        if (Store._milikSesi(x, sesi) && !x.dibaca) { x.dibaca = true; n += 1; }
      });
      return n;
    },
  };

  window.Store = Store;
})();
