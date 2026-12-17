# CLAUDE.md — Panduan untuk Claude Code

Proyek ini adalah **prototype antarmuka** (bukan sistem penuh) untuk skripsi:
"Analisis dan Perancangan Sistem Informasi Penggajian Karyawan dan Penjurnalan Berbasis Website Menggunakan Metode Prototype pada CV Wira Medical Care".

Spesifikasi lengkap ada di **`docs/PRD.md`**. Baca dulu sebelum mengerjakan apa pun, lalu kerjakan sesuai "Tahapan Pengerjaan" di PRD bagian 11 dan centang tahap yang selesai.

## Stack (wajib, sesuai proposal)
- HTML + CSS + JavaScript murni + **Bootstrap 5.3** dan **Bootstrap Icons** via CDN.
- **Tanpa** framework (React/Vue), **tanpa** build step, **tanpa** npm, **tanpa** backend.
- Data dummy di `assets/js/data.js`, disimpan/diubah lewat `assets/js/store.js` (localStorage).

## Batasan penting (jangan dilanggar)
- Jangan membuat backend, API, database sungguhan, atau autentikasi sungguhan. Ini di luar batasan skripsi.
- Jangan memakai nama/data asli perusahaan. Semua data fiktif.
- Jangan memakai `alert()`, `confirm()`, `prompt()`. Pakai modal Bootstrap dan `UI.toast()`.

## Struktur
```
index.html                 login simulasi + reset data demo
pages/<peran>/<halaman>.html   owner | hrd | accounting | pegawai
pages/_template.html       salin ini untuk halaman baru
assets/css/style.css
assets/js/data.js          SEED data dummy (jangan diubah saat runtime)
assets/js/store.js         Store: get/save/reset/nextId + helper query
assets/js/utils.js         Fmt (rupiah, tanggal, periode) + UI (toast, confirm modal, badge status)
assets/js/layout.js        Layout.init({role, active, title}) → sidebar, topbar, cek sesi
docs/PRD.md
```

## Pola halaman
Semua halaman di `pages/<peran>/` ada di kedalaman 2, jadi path aset selalu `../../assets/...`.
Contoh kerangka: lihat `pages/_template.html` dan halaman acuan `pages/accounting/job-freelance.html`.

```html
<body>
  <div class="app">
    <aside id="sidebar"></aside>
    <main class="app-main">
      <header id="topbar"></header>
      <div class="app-content"> ... konten ... </div>
    </main>
  </div>
  <!-- bootstrap bundle, lalu data.js, store.js, utils.js, layout.js, lalu script halaman -->
  <script>
    Layout.init({ role: 'accounting', active: 'job-freelance', title: 'Pencatatan Job Freelance' });
  </script>
</body>
```
- `active` = nama file tanpa `.html`, harus ada di menu `MENUS` pada `layout.js`.
- Ambil data: `const db = Store.get();` → ubah → `Store.save(db);`
- ID baru: `Store.nextId(db, 'JOB')` → `JOB-0028` (menaikkan counter di `db` yang sama, lalu `Store.save(db)`). Pegawai: `Store.nextId(db, 'F', {sep:'', pad:3})` → `F011`.
- Status pengajuan & warnanya ada di `UI.statusBadge(status)`.
- Helper bersama (pakai ulang, jangan duplikasi):
  - `Store.pengajuanPeriode(db, jenis, periode)`, `Store.ubahStatus(p, status, aksi, oleh)` (sekaligus isi `riwayat`), `Store.catatRiwayat`, `Store.lepasJob(db, pengajuanId, [jobIds])`, `Store.hitungDetailTetap(db, potongan, lembur)`, `Store.totalKomponen(k)` (pokok + tunjangan makan + transport, tanpa lembur), `Store.hitungDetailFreelance`, `Store.hitungTotal`.
  - `Store.ringkasanPeriode(db, periode)` → nilai & status tetap/freelance per periode (pakai `ringkasanHistoris` untuk bulan sebelum sistem).
  - Tarif tidak pernah diedit di tempat: ubah = nonaktifkan lama (`nonaktifTanggal`) + tarif baru (`menggantikan`), agar job lama dan riwayat tetap benar.
  - Halaman Pegawai: `Store.pembayaranPegawai(db, pegawaiId)` → [{pengajuan, detail}] (hanya `dibayar`, milik sendiri), `UI.slip(db, pengajuan, detail)` (HTML slip), `Fmt.terbilang(n)`. Cetak slip: isi `#printArea` lalu `body.cetak-slip` + `window.print()`.
  - Absensi (`db.absensi`: {id, pegawaiId, tanggal, status: hadir|izin|sakit|alpha}): `Store.hariKerja(periode)`, `Store.rekapAbsensi(db, pegawaiId, periode)`, `Store.setAbsensi(db, pegawaiId, tanggal, status)` (satu status per tanggal; status kosong = hapus), `UI.ABSENSI`, `UI.rekapAbsensi(rekap)`. Absensi hanya informasi, jangan dipakai di rumus gaji.
  - User (`db.users`: {id, username, nama, role, pegawaiId, aktif}): `Store.namaUser(db, u)`. Tidak ada hapus, hanya nonaktif; username terkunci. `Layout.init` mencocokkan sesi dengan `db.users` dan mengeluarkan akun nonaktif.
  - Tabel dengan banyak kolom angka: tambahkan kelas `tabel-rapat`.
  - Pegawai: status (tetap/freelance) tidak bisa diubah setelah dibuat; tidak ada hapus, hanya nonaktif. No. rekening + bank harus unik. Komponen gaji yang diubah HRD dicatat di `db.riwayatKomponen` ({tanggal, pegawaiId, oleh, keterangan, perubahan[]}); kolom ini tidak ada di seed (dibuat saat pertama dipakai).
  - `UI.detailPengajuan(p)` (HTML rincian lengkap, untuk modal), `UI.modal({title, body, size})`, `UI.jurnalRows(list, highlightId)` (tbody buku jurnal, tabel diberi kelas `table-jurnal`), `UI.jenisPengajuan(jenis)`.
- Tema hijau-putih mengikuti logo: sidebar putih, hijau tua `--wmc-primary` (tombol, menu aktif, teks), hijau logo `--wmc-green` hanya aksen. Badge "Disetujui" memakai kelas `text-bg-biru` agar beda dari "Dibayar".

## Aturan bisnis kunci (lihat PRD bagian 5 dan 7)
- Tarif job **selalu** dari master `db.tarif` (jenis pekerjaan × posisi). Input tarif read-only.
- Gaji tetap: bruto = gaji pokok + tunjangan makan + tunjangan transport + lembur; total = bruto − potongan kasbon. Lembur & kasbon diisi Accounting per periode.
- Alur pengajuan: draft → diajukan → disetujui/ditolak → dibayar. Bayar hanya jika `disetujui`.
- Saat dibayar → buat jurnal otomatis lewat `Store.buatJurnalPembayaran(db, pengajuan, {tanggal, akunKas, noBukti})`, set `pengajuan.jurnalId`, ubah status job terkait menjadi `dibayar`, lalu `Store.save(db)`.
- Status job: `tercatat` → `direkap` (saat masuk pengajuan freelance, isi `job.pengajuanId`) → `dibayar`. Jika pengajuan freelance ditolak lalu diperbaiki/dihapus, job yang dilepas kembali ke `tercatat`.
- Setiap perubahan status pengajuan → tambahkan entri ke `pengajuan.riwayat` ({tanggal, oleh, aksi}).
- Halaman yang masih STUB (berisi "belum dibuat") diganti seluruh isinya; pertahankan `Layout.init` dan urutan script.
- Pegawai hanya melihat data dengan `pegawaiId` miliknya (`Layout.session().pegawaiId`).

## Gaya antarmuka
- Bahasa Indonesia. Uang `Fmt.rupiah()`, tanggal `Fmt.tanggal()`, periode `Fmt.periode('2026-11')` → "November 2026".
- Pakai komponen Bootstrap (card, table, modal, badge, nav-tabs). Kelas tambahan di `style.css`.
- Setiap tabel kosong tampilkan pesan "Belum ada data".
- Responsif: di layar < 768px sel tabel dalam `.table-responsive` tidak membungkus (tabel digeser), jadi selalu bungkus tabel dengan `.table-responsive`. Kartu ringkasan pakai `col-sm-6 col-xl-3` (bukan `col-6`). Aturan HP ditulis di `@media screen and (...)` agar tidak ikut saat cetak.

## Cara cek
Buka `index.html` di browser (atau Live Server di VS Code). Setelah mengubah `data.js`, klik **Reset Data Demo** di halaman login (atau naikkan `SEED.versi` agar data lama di browser otomatis diganti).
