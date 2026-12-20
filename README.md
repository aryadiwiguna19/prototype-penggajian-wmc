# Prototype SI Penggajian & Penjurnalan — CV Wira Medical Care

Prototype antarmuka website (HTML, CSS, JS, Bootstrap 5) dengan data dummy.

## Cara membuka
1. Ekstrak folder ini, lalu buka di VS Code (**File → Open Folder**).
2. Pasang ekstensi **Live Server** (Ritwick Dey). Klik kanan `index.html` → **Open with Live Server**.
   Bisa juga klik dua kali `index.html` untuk dibuka langsung di browser.
3. Perlu internet karena Bootstrap dimuat dari CDN.

## Akun demo
| Peran | Username | Password |
|---|---|---|
| Owner | `owner` | `owner123` |
| HRD | `hrd` | `hrd123` |
| Accounting | `accounting` | `accounting123` |
| Pegawai tetap | `pegawai` | `pegawai123` |
| Pegawai freelance | `freelance` | `freelance123` |

Login menggunakan username dan password masing-masing akun. Owner dapat menambah atau mengubah user beserta passwordnya di menu **Data User**, serta mengunggah tanda tangan di menu **Persetujuan Pembayaran** / dropdown akun **Tanda Tangan Owner**. Klik **Reset Data Demo** di halaman login untuk mengembalikan data awal.

## Melanjutkan dengan Claude Code
Buka terminal di folder ini, jalankan `claude`, lalu ketik misalnya:

> Baca CLAUDE.md dan docs/PRD.md, lalu kerjakan Tahap 1 (halaman Accounting).

Lanjutkan tahap demi tahap sesuai PRD bagian 11.

## Status
- ✅ Fondasi: login, layout, data dummy, store, halaman acuan **Pencatatan Job Freelance**
- ✅ Accounting (7 halaman), Owner (6), HRD (4), Pegawai (2) + cetak slip — total 20 halaman dengan login
- ✅ Uji alur menyeluruh (skenario PRD bagian 10)
- ✅ Responsif HP dan tampilan cetak (jurnal, laporan, slip)
- ✅ Penyesuaian DFD/ERD revisi: komponen gaji baru, lembur, Data Absensi (HRD), Data User (Owner)
- Rincian tahapan: checklist di `docs/PRD.md` bagian 11
