# Rencana Implementasi Fitur Notifikasi

> **Spec:** `docs/superpowers/specs/2026-12-20-notifikasi-design.md`

**Goal:** Menambahkan sistem notifikasi lintas 4 peran lengkap dengan badge lonceng di topbar, dropdown ringkas, modal semua notifikasi per role, dan pemicu otomatis pada setiap aksi antar-peran.

**Tech Stack:** Vanilla JS, Bootstrap 5.3 Dropdown & Modal, Bootstrap Icons, `localStorage` (`Store`).

---

### Task 1: Seed Data & Store Helpers
- **Files:** `assets/js/data.js`, `assets/js/store.js`
- Tambah `SEED.notifikasi` untuk `owner`, `accounting`, `hrd`, dan `pegawai` (`P002`, `F001`), `counters.NTF`, serta naikkan `SEED.versi` ke `5`.
- Tambah `Store.notifikasiUser`, `Store.tambahNotif`, `Store.bacaNotif`, `Store.bacaSemuaNotif` di `assets/js/store.js`.

### Task 2: Formatter Waktu, Modal Notifikasi, Styling, & Topbar Bell
- **Files:** `assets/js/utils.js`, `assets/css/style.css`, `assets/js/layout.js`
- Tambah `Fmt.waktuRelatif(iso)` dan `UI.modalNotifikasi(sesi)` di `assets/js/utils.js`.
- Tambah styling `.btn-notif`, `.notif-badge`, `.notif-dropdown`, `.notif-item`, `.notif-icon`, `.notif-dot` di `assets/css/style.css`.
- Render tombol lonceng + dropdown di `Layout.init` (`assets/js/layout.js`) dengan dukungan update otomatis via event `wmc:notif-updated`.

### Task 3: Hubungkan Pemicu Notifikasi Lintas Peran
- **Files:** `pages/accounting/gaji-tetap.html`, `pages/accounting/rekap-freelance.html`, `pages/accounting/pembayaran.html`, `pages/owner/persetujuan.html`, `pages/owner/tarif.html`, `pages/owner/user.html`, `pages/hrd/pegawai.html`, `pages/hrd/komponen-gaji.html`
- Panggil `Store.tambahNotif(db, ...)` sebelum `Store.save(db)` pada setiap aksi transaksi utama.

### Task 4: Verifikasi Menyeluruh
- Perbarui `verify.js` untuk menguji `SEED.versi === 5`, pemisahan notifikasi per role dan `pegawaiId`, `bacaNotif` / `bacaSemuaNotif`, `Fmt.waktuRelatif`, serta sintaks seluruh file HTML & JS.
