# PRD — Prototype Antarmuka Sistem Informasi Penggajian Karyawan dan Penjurnalan
**CV Wira Medical Care** · Skripsi Ni Komang Putri Windari (2301030004) · Program Studi Sistem Informasi Akuntansi

> Versi 2.0 · Status: disesuaikan dengan DFD & ERD revisi · Data: **dummy** (bukan data asli perusahaan)

---

## 1. Latar Belakang Singkat

Penggajian di CV Wira Medical Care masih dilakukan dengan Microsoft Excel dan pesan instan:
- **Pegawai tetap** digaji **bulanan**.
- **Pegawai freelance** dibayar **per pekerjaan (job)** sesuai **tarif** yang ditetapkan Owner.
- Owner memberikan data job → Accounting menghitung → membayar → mencatat jurnal di Excel.

Masalah yang pernah terjadi (Januari 2026): salah input nominal (tarif Rp100.000 diinput Rp1.000.000) dan salah pilih tarif (tarif Rp200.000 diinput Rp100.000). Perhitungan dan jurnal juga dikerjakan terpisah.

## 2. Tujuan Prototype

Prototype antarmuka website yang bisa diklik dan dipakai untuk:
1. Menggambarkan alur sistem usulan: **data pegawai → data job & tarif → perhitungan → persetujuan → pembayaran → jurnal otomatis**.
2. Menunjukkan pengendalian internal (COSO) di antarmuka: tarif terkunci dari master, persetujuan Owner sebelum pembayaran, jurnal otomatis dari transaksi, dan pembagian tugas antarperan.
3. Menjadi bahan **Guerilla Usability Testing** dengan 4 peserta (Owner, HRD, Accounting, Pegawai) sesuai Lampiran 8 proposal.

## 3. Ruang Lingkup

### Termasuk
- Halaman HTML statis + Bootstrap 5 + JavaScript.
- Data dummy disimpan di `localStorage` agar alur antarhalaman terasa nyata (contoh: Accounting mengajukan, lalu Owner bisa menyetujui).
- Login simulasi (pilih akun demo, tanpa autentikasi sungguhan).
- Tombol **Reset Data Demo** untuk mengembalikan data awal sebelum tiap sesi pengujian.

### Tidak termasuk (sesuai Batasan 1.4.1 proposal)
- Backend, server, API, atau database yang terhubung.
- Autentikasi/keamanan sungguhan.
- Deployment dan penerapan operasional.
- Perhitungan pajak PPh 21 dan BPJS secara detail (lihat Asumsi).
- Script SQL rancangan basis data dibuat **terpisah** dan tidak dihubungkan ke prototype.

## 4. Pengguna dan Hak Akses

| Peran | Tanggung jawab di sistem usulan | Tidak boleh |
|---|---|---|
| **Owner** | Mengelola data user, mengelola master jenis pekerjaan & tarif, menyetujui/menolak pengajuan pembayaran, memantau ringkasan, melihat jurnal & laporan | Mengubah perhitungan, memproses pembayaran |
| **HRD** | Mengelola data pegawai (tetap & freelance), mengelola komponen gaji pegawai tetap, mencatat absensi pegawai tetap | Menyetujui, membayar, mengubah tarif |
| **Accounting** | Mencatat job freelance, menyusun perhitungan gaji tetap (termasuk lembur & potongan kasbon) & rekap freelance per periode, mengajukan ke Owner, memproses pembayaran yang sudah disetujui, melihat/mencetak jurnal | Mengubah tarif, menyetujui pengajuannya sendiri |
| **Pegawai** | Melihat riwayat pembayaran dan slip miliknya sendiri | Melihat data pegawai lain |

> Pembagian tugas ini adalah wujud **lingkungan pengendalian** dan **aktivitas pengendalian** COSO (segregation of duties): yang menetapkan tarif (Owner) ≠ yang mencatat dan menghitung (Accounting) ≠ yang mengelola data pegawai (HRD).

## 5. Alur Status

### 5.1 Job freelance
`Tercatat` → `Masuk Rekap` (sudah masuk pengajuan periode) → `Dibayar`

### 5.2 Pengajuan pembayaran (batch per periode, per jenis: tetap / freelance)
```
Draft ──(Accounting: Ajukan)──► Diajukan ──(Owner: Setujui)──► Disetujui ──(Accounting: Bayar)──► Dibayar + Jurnal otomatis
                                    │
                                    └──(Owner: Tolak + catatan)──► Ditolak ──(Accounting: Perbaiki)──► Draft
```
Aturan:
- Pembayaran **hanya bisa** diproses jika status `Disetujui`.
- Saat `Dibayar`, sistem **otomatis membuat jurnal**. Accounting tidak menginput jurnal manual.
- Pengajuan yang `Ditolak` wajib memiliki catatan alasan dari Owner.
- Satu periode hanya boleh memiliki satu pengajuan aktif per jenis (tetap / freelance).

### 5.3 Absensi pegawai tetap
- Status: `Hadir`, `Izin`, `Sakit`, `Alpha`. Satu pegawai hanya punya satu status per tanggal.
- Hari kerja Senin–Sabtu. Tanggal yang akan datang belum dapat diisi.
- Rekap kehadiran **hanya informasi** saat Accounting menghitung gaji. Pengaruhnya terhadap gaji belum dikonfirmasi perusahaan, jadi tidak masuk rumus.

### 5.4 User
- Username unik dan tidak dapat diubah. Akun tidak dihapus, hanya dinonaktifkan; hanya user aktif yang bisa login.
- Role Pegawai wajib terhubung ke satu pegawai dari data HRD, dan satu pegawai hanya punya satu akun.
- Owner tidak dapat menonaktifkan atau mengubah role akunnya sendiri.

## 6. Daftar Halaman

Semua halaman memakai layout yang sama: sidebar menu per peran, topbar (nama & peran pengguna, periode aktif, logout), dan area konten.

### Umum
| Kode | File | Isi |
|---|---|---|
| U-01 | `index.html` | Login simulasi: pilih level pengguna (kartu dibaca dari data user aktif) atau isi username. Tombol Reset Data Demo. **✅ sudah dibuat** |

### Owner — `pages/owner/`
| Kode | File | Isi |
|---|---|---|
| O-01 | `dashboard.html` | Kartu ringkasan: total pembayaran bulan ini (tetap/freelance), jumlah pengajuan menunggu persetujuan, jumlah job bulan ini. Grafik batang total per bulan (6 bulan). Daftar pengajuan menunggu dengan tombol "Tinjau". |
| O-02 | `tarif.html` | Master jenis pekerjaan & tarif per posisi (Perawat / Sopir / Petugas Jenazah). Tambah/ubah/nonaktifkan tarif. Riwayat perubahan tarif (tanggal berlaku). |
| O-03 | `persetujuan.html` | Daftar pengajuan (filter status). Detail pengajuan: rincian per pegawai; untuk freelance, rincian job + tarif. Tombol **Setujui** / **Tolak** (wajib catatan). Konfirmasi via modal. |
| O-04 | `jurnal.html` | Buku jurnal (read-only), filter periode. |
| O-05 | `laporan.html` | Rekap pembayaran per periode dan per pegawai (termasuk lembur), tombol cetak (`window.print()`). |
| O-06 | `user.html` | **Data User** (DFD proses 1.2). Tabel username, nama, role, pegawai terkait, status aktif. Tambah/ubah via modal, nonaktifkan/aktifkan (tanpa hapus). Password ditampilkan tetapi tidak dipakai. |

### HRD — `pages/hrd/`
| Kode | File | Isi |
|---|---|---|
| H-01 | `dashboard.html` | Jumlah pegawai tetap/freelance aktif, pegawai baru, ringkasan absensi periode aktif (termasuk jumlah alpha), daftar singkat. |
| H-02 | `pegawai.html` | Tabel pegawai + pencarian + filter status (tetap/freelance) & aktif/nonaktif. Form tambah/ubah via modal: NIP, nama, status, jabatan/posisi, no HP, bank & no rekening (disamarkan `•••• 1234` di tabel), tanggal masuk, aktif. |
| H-03 | `komponen-gaji.html` | Komponen gaji pegawai tetap: gaji pokok, tunjangan makan, tunjangan transport. Ubah per pegawai. |
| H-04 | `absensi.html` | **Data Absensi** pegawai tetap. Pilih periode → tabel pegawai × tanggal (H/I/S/A), klik sel untuk mengubah, atau "Input per Tanggal" untuk semua pegawai. Ringkasan hadir/izin/sakit/alpha per pegawai. |

### Accounting — `pages/accounting/`
| Kode | File | Isi |
|---|---|---|
| A-01 | `dashboard.html` | To-do: job belum direkap, pengajuan ditolak (perlu perbaikan), pengajuan disetujui (siap dibayar). Ringkasan periode aktif. |
| A-02 | `job-freelance.html` | **Pencatatan job freelance.** Pilih pegawai → posisi terisi otomatis → pilih jenis pekerjaan (hanya yang punya tarif untuk posisi tsb) → **tarif terisi otomatis & tidak bisa diketik**. Tabel job per periode dengan filter. Job yang sudah masuk rekap tidak bisa dihapus/diubah. **✅ sudah dibuat (halaman acuan pola)** |
| A-03 | `gaji-tetap.html` | Pilih periode → "Buat Perhitungan" → tabel per pegawai tetap (gaji pokok, tunjangan makan, tunjangan transport, lembur dan potongan kasbon yang bisa diisi, total) beserta rekap kehadiran sebagai informasi. Simpan sebagai Draft → Ajukan ke Owner. |
| A-04 | `rekap-freelance.html` | Pilih periode → sistem mengelompokkan job `Tercatat` per pegawai (jumlah job, total). Expand untuk melihat rincian job. Simpan Draft → Ajukan ke Owner. |
| A-05 | `pembayaran.html` | Daftar pengajuan `Disetujui` → tombol **Proses Bayar** (modal: tanggal bayar, metode Kas/Transfer Bank, no bukti). Setelah dibayar, tampil link ke jurnal yang terbentuk. Tab riwayat pembayaran. |
| A-06 | `jurnal.html` | Buku jurnal: tanggal, no bukti, keterangan, akun, debit, kredit, total seimbang. Filter periode. Tombol cetak. Badge "Otomatis dari pembayaran PG-xxxx". |
| A-07 | `pengajuan.html` | Semua pengajuan milik Accounting + status + catatan penolakan Owner. Tombol "Perbaiki" untuk yang ditolak. |

### Pegawai — `pages/pegawai/`
| Kode | File | Isi |
|---|---|---|
| P-01 | `dashboard.html` | Pembayaran terakhir, total diterima tahun ini. |
| P-02 | `riwayat.html` | Daftar pembayaran milik sendiri (hanya status `Dibayar`). Klik untuk slip: pegawai tetap → komponen gaji, lembur, potongan; freelance → daftar job + tarif + total. Tombol cetak slip. |

**Total: 20 halaman** (1 umum + 6 Owner + 4 HRD + 7 Accounting + 2 Pegawai).

## 7. Aturan Penjurnalan (Asumsi, konfirmasi ke Accounting)

Bagan akun dummy:
| Kode | Nama Akun |
|---|---|
| 1-101 | Kas |
| 1-102 | Bank |
| 1-130 | Piutang Karyawan (kasbon) |
| 5-101 | Beban Gaji Pegawai Tetap |
| 5-102 | Beban Upah Freelance |

Perhitungan gaji tetap per pegawai:
- Bruto = gaji pokok + tunjangan makan + tunjangan transport + lembur
- Total diterima = bruto − potongan kasbon
- Lembur diisi Accounting dalam rupiah per pegawai per periode (bukan jam × tarif).

Jurnal otomatis saat pengajuan `Dibayar`:
- **Pegawai tetap**
  - D 5-101 Beban Gaji Pegawai Tetap = total bruto (gaji pokok + tunjangan makan + tunjangan transport + lembur)
  - K 1-130 Piutang Karyawan = total potongan kasbon (jika > 0)
  - K 1-101 Kas / 1-102 Bank = total neto dibayar
- **Freelance**
  - D 5-102 Beban Upah Freelance = total job
  - K 1-101 Kas / 1-102 Bank = total job

Debit wajib sama dengan kredit. Tampilkan baris total dan tanda "Seimbang".

## 8. Asumsi Data Dummy

- Nama pegawai **fiktif**. Data asli perusahaan tidak dipakai, sesuai etika & privasi data di subbab 3.3.2.
- 5 pegawai tetap dan 10 pegawai freelance (mewakili ±100 freelance di perusahaan).
- Posisi freelance: Perawat, Sopir, Petugas Jenazah. Tarif = jenis pekerjaan × posisi.
- Komponen gaji tetap: gaji pokok, tunjangan makan, tunjangan transport. Lembur dan potongan kasbon diisi per periode. Tanpa PPh 21/BPJS.
- Absensi 5 pegawai tetap untuk Oktober dan November 2026. Tanggal 30 November sengaja kosong untuk bahan uji.
- Periode data: Oktober 2026 (sudah dibayar & dijurnal), November 2026 (berjalan: gaji tetap sudah diajukan, job freelance tercatat tapi belum direkap).
- Semua angka ada di `assets/js/data.js`.

## 9. Kebutuhan Non-Fungsional (Antarmuka)

- Bahasa Indonesia di seluruh antarmuka.
- Format uang `Rp1.250.000` (`Intl.NumberFormat('id-ID')`), tanggal `3 Nov 2026`.
- Responsif: nyaman di laptop (utama) dan tetap terbaca di HP (sidebar menjadi offcanvas).
- Konsisten: warna status — Draft (abu), Diajukan (kuning), Disetujui (biru), Ditolak (merah), Dibayar (hijau).
- Setiap aksi penting (ajukan, setujui, tolak, bayar, hapus) memakai **modal konfirmasi** dan menampilkan **toast** setelah berhasil.
- Validasi form ditampilkan di dekat field (Bootstrap `is-invalid`).
- Tidak ada `alert()` / `confirm()` bawaan browser.
- Halaman bisa dibuka langsung dari file (`file://`) atau via Live Server, tanpa build step.

## 10. Skenario Uji (Lampiran 8 proposal → halaman)

| No | Peran | Skenario | Halaman |
|---|---|---|---|
| 1 | Owner | Lihat ringkasan informasi pembayaran karyawan | O-01 |
| 2 | Owner | Tinjau proses penggajian & penjurnalan → setujui pengajuan gaji tetap November | O-03, O-04 |
| 3 | HRD | Lihat dan tambah data pegawai freelance baru | H-02 |
| 4 | Accounting | Tinjau perhitungan gaji tetap November & statusnya | A-03, A-07 |
| 5 | Accounting | Catat job freelance baru, buat rekap freelance November, ajukan | A-02, A-04 |
| 6 | Accounting | Proses bayar pengajuan yang disetujui → lihat jurnal otomatis | A-05, A-06 |
| 7 | Pegawai | Lihat riwayat & slip pembayaran pribadi | P-02 |
| 8 | HRD | Isi absensi pegawai tetap 30 November, lihat ringkasan | H-04 |
| 9 | Owner | Tambah user baru role Pegawai, lalu login dengan user itu | O-06, U-01 |
| 10 | Semua | Jelaskan fungsi menu, sebutkan bagian yang membingungkan | semua |

Sebelum tiap peserta: klik **Reset Data Demo** di halaman login.

## 11. Tahapan Pengerjaan (untuk Claude Code)

- [x] **Tahap 0 — Fondasi:** struktur folder, `data.js`, `store.js`, `layout.js`, `utils.js`, `style.css`, `index.html`, halaman acuan A-02, `_template.html`.
- [x] **Tahap 1 — Accounting:** A-01, A-03, A-04, A-05, A-06, A-07 (inti alur). Tema warna diselaraskan dengan logo (`assets/images/logo.jpeg`).
- [x] **Tahap 2 — Owner:** O-01 s.d. O-05.
- [x] **Tahap 3 — HRD:** H-01 s.d. H-03.
- [x] **Tahap 4 — Pegawai:** P-01, P-02 + tampilan cetak slip.
- [x] **Tahap 5 — Uji alur menyeluruh:** jalankan skenario uji di atas dari awal setelah reset, perbaiki yang rusak.
- [x] **Tahap 6 — Rapikan:** konsistensi UI, responsif HP, cetak (`@media print`).
- [x] **Tahap 7 — Penyesuaian DFD/ERD:** komponen gaji (tunjangan makan & transport dipisah, tunjangan jabatan dihapus), lembur, H-04 Data Absensi, O-06 Data User, seed versi 2.

Setiap selesai satu tahap: buka di browser, jalankan alur peran tersebut, centang di sini.

## 12. Kriteria Selesai

- Ke-20 halaman bisa dibuka dan menu di sidebar tidak ada yang mati.
- Alur penuh bisa dijalankan setelah reset: HRD tambah freelance → Owner cek tarif → Accounting catat job → rekap → ajukan → Owner setujui → Accounting bayar → jurnal muncul seimbang → Pegawai melihat slip.
- Tarif di pencatatan job tidak bisa diketik manual.
- Pembayaran tidak bisa diproses sebelum disetujui.
- Pegawai hanya melihat datanya sendiri.
- Screenshot tiap halaman bisa langsung dipakai untuk Bab IV (Rancangan Antarmuka).
