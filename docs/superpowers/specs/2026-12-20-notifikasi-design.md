# Desain Fitur Notifikasi Lintas Peran — Prototype SI Penggajian WMC

**Tanggal:** 2026-12-20  
**Pendekatan:** Log Notifikasi Persisten (`db.notifikasi` di `localStorage`) + Seed Awal

## 1. Tujuan & Batasan
- Menyediakan ikon lonceng notifikasi di topbar setiap halaman peran (**Owner**, **HRD**, **Accounting**, **Pegawai**) dengan badge jumlah notifikasi belum dibaca, dropdown ringkas (maks. 5 item terbaru), tombol **Tandai semua dibaca**, dan tombol **Lihat semua notifikasi →** yang membuka modal daftar notifikasi terpisah sesuai role aktif (dan khusus `pegawai`, terisolasi berdasarkan `pegawaiId`).
- Tetap berjalan 100% statis (HTML + CSS + Vanilla JS + Bootstrap 5.3 + `localStorage`).

## 2. Model Data (`assets/js/data.js`, `SEED.versi: 5`)
Setiap item di `db.notifikasi` memiliki struktur:
```js
{
  id: 'NTF-0001',
  targetRole: 'owner' | 'hrd' | 'accounting' | 'pegawai',
  targetPegawaiId: null | 'P002', // wajib diisi bila targetRole === 'pegawai'
  judul: 'Pengajuan pembayaran baru',
  pesan: 'Accounting mengajukan gaji pegawai tetap periode November 2026. Total: Rp20.550.000',
  ikon: 'file-earmark-text',
  warna: 'warning' | 'success' | 'danger' | 'info' | 'primary',
  href: 'persetujuan.html?id=PG-0003', // relatif terhadap pages/<targetRole>/
  dibaca: false,
  dibuatPada: '2026-11-25T09:30:00'
}
```
Counters `SEED.counters.NTF` dimulai dari jumlah seed awal.

## 3. Store Helpers (`assets/js/store.js`)
- `Store.notifikasiUser(db, sesi)`: filter `n.targetRole === sesi.role` (dan `n.targetPegawaiId === sesi.pegawaiId` untuk `pegawai`), urut terbaru dulu (`dibuatPada` desc, `id` desc).
- `Store.tambahNotif(db, item)`: menambah entri baru (`dibaca: false`, `dibuatPada: new Date().toISOString()`), memangkas log jika > 50 entri.
- `Store.bacaNotif(db, id, sesi)`: menandai `dibaca = true` hanya jika milik `sesi`.
- `Store.bacaSemuaNotif(db, sesi)`: menandai semua notifikasi milik `sesi` sebagai `dibaca = true`.

## 4. Pemicu Notifikasi Lintas Peran
| Aksi | Halaman Sumber | Target Role | Ringkasan Pesan & Tujuan |
|---|---|---|---|
| Ajukan gaji tetap / rekap freelance | `accounting/gaji-tetap.html`, `accounting/rekap-freelance.html` | `owner` | *Pengajuan pembayaran baru* → `persetujuan.html?id=...` |
| Setujui pengajuan | `owner/persetujuan.html` | `accounting` | *Pengajuan disetujui Owner* → `pembayaran.html` |
| Tolak pengajuan | `owner/persetujuan.html` | `accounting` | *Pengajuan ditolak Owner* + catatan → `pengajuan.html?status=ditolak` |
| Ubah / tambah / nonaktifkan tarif | `owner/tarif.html` | `accounting` | *Master tarif diperbarui* → `job-freelance.html` |
| Tambah / ubah status aktif user pegawai | `owner/user.html` | `hrd` | *Akun user pegawai diperbarui* → `pegawai.html` |
| Proses pembayaran & buat jurnal | `accounting/pembayaran.html` | `pegawai` (per `pegawaiId`), `owner`, `hrd` | Pegawai: *Gaji/Upah dibayar* → `riwayat.html?id=...`; Owner: *Pembayaran diproses & terjurnal* → `jurnal.html?id=...`; HRD: *Pembayaran gaji selesai* → `dashboard.html` |
| Tambah pegawai baru | `hrd/pegawai.html` | `accounting` | *Pegawai baru ditambahkan* → `gaji-tetap.html` / `job-freelance.html` |
| Ubah komponen gaji tetap | `hrd/komponen-gaji.html` | `accounting`, `owner` | *Komponen gaji diperbarui* → `gaji-tetap.html` / `persetujuan.html` |

## 5. Antarmuka Topbar & Modal (`layout.js`, `utils.js`, `style.css`)
- Topbar menempatkan tombol lonceng `.btn-notif` + badge merah `.notif-badge` di sebelah kiri dropdown profil.
- Dropdown `.notif-dropdown` menampilkan header (*Notifikasi* | *Tandai semua dibaca*), daftar maksimal 5 item terbaru (ikon berwarna, judul, pesan, `Fmt.waktuRelatif`, titik merah unread), dan footer (*Lihat semua notifikasi →*).
- `UI.modalNotifikasi(sesi)` menampilkan modal berfilter (**Semua** / **Belum dibaca**), tombol **Tandai semua dibaca**, dan daftar lengkap notifikasi milik `sesi.role` (serta `sesi.pegawaiId` untuk pegawai).
