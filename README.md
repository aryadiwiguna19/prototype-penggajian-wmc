# Prototype SI Penggajian & Penjurnalan — CV Wira Medical Care

Prototype antarmuka website (HTML, CSS, JS, Bootstrap 5) dengan data dummy.

## Cara membuka
1. Ekstrak folder ini, lalu buka di VS Code (**File → Open Folder**).
2. Pasang ekstensi **Live Server** (Ritwick Dey). Klik kanan `index.html` → **Open with Live Server**.
   Bisa juga klik dua kali `index.html` untuk dibuka langsung di browser.
3. Perlu internet karena Bootstrap dimuat dari CDN.

## Akun demo
| Peran | Username |
|---|---|
| Owner | `owner` |
| HRD | `hrd` |
| Accounting | `accounting` |
| Pegawai tetap | `pegawai` |
| Pegawai freelance | `freelance` |

Tanpa password (login simulasi). Klik **Reset Data Demo** di halaman login untuk mengembalikan data awal.

## Melanjutkan dengan Claude Code
Buka terminal di folder ini, jalankan `claude`, lalu ketik misalnya:

> Baca CLAUDE.md dan docs/PRD.md, lalu kerjakan Tahap 1 (halaman Accounting).

Lanjutkan tahap demi tahap sesuai PRD bagian 11.

## Status
- ✅ Fondasi: login, layout, data dummy, store, halaman acuan **Pencatatan Job Freelance**
- ✅ Accounting (7 halaman), Owner (5), HRD (3), Pegawai (2) + cetak slip
- ✅ Uji alur menyeluruh skenario 1–8 (PRD bagian 10)
- ✅ Responsif HP dan tampilan cetak (jurnal, laporan, slip)
- ⏳ Halaman lain: lihat checklist di `docs/PRD.md`
