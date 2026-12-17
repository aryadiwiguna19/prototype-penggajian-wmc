/**
 * Fmt — format tampilan;  UI — toast, modal konfirmasi, badge status.
 */
(function () {
  const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  const rp = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 });

  const Fmt = {
    /** 1250000 → "Rp1.250.000" */
    rupiah(n) { return rp.format(n || 0).replace(/\s/g, ''); },
    /** '2026-11-03' → '3 Nov 2026' */
    tanggal(iso) {
      if (!iso) return '-';
      const d = new Date(iso + 'T00:00:00');
      return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
    },
    /** '2026-11' → 'November 2026' */
    periode(p) {
      if (!p) return '-';
      const [y, m] = p.split('-');
      return BULAN[Number(m) - 1] + ' ' + y;
    },
    /** daftar periode (YYYY-MM) mundur n bulan dari periode p, termasuk p */
    daftarPeriode(p, n) {
      const [y, m] = p.split('-').map(Number);
      const out = [];
      for (let i = 0; i < n; i++) {
        const d = new Date(y, m - 1 - i, 1);
        out.push(d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'));
      }
      return out;
    },
    /** '0110223344551' → '•••• 4551' */
    rekening(no) { return no ? '•••• ' + String(no).slice(-4) : '-'; },
    hariIni() {
      const d = new Date();
      return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    },
    /** 1250000 → "satu juta dua ratus lima puluh ribu rupiah" */
    terbilang(n) {
      const s = ['', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan', 'sepuluh', 'sebelas'];
      const t = (x) => {
        if (x < 12) return s[x];
        if (x < 20) return t(x - 10) + ' belas';
        if (x < 100) return t(Math.floor(x / 10)) + ' puluh ' + t(x % 10);
        if (x < 200) return 'seratus ' + t(x - 100);
        if (x < 1000) return t(Math.floor(x / 100)) + ' ratus ' + t(x % 100);
        if (x < 2000) return 'seribu ' + t(x - 1000);
        if (x < 1e6) return t(Math.floor(x / 1000)) + ' ribu ' + t(x % 1000);
        if (x < 1e9) return t(Math.floor(x / 1e6)) + ' juta ' + t(x % 1e6);
        return t(Math.floor(x / 1e9)) + ' miliar ' + t(x % 1e9);
      };
      n = Math.round(n || 0);
      return ((n ? t(n) : 'nol') + ' rupiah').replace(/\s+/g, ' ').trim();
    },
    /** escape teks untuk dimasukkan ke innerHTML */
    esc(s) {
      return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    },
  };

  const STATUS = {
    draft: ['Draft', 'secondary'],
    diajukan: ['Diajukan', 'warning'],
    disetujui: ['Disetujui', 'biru'],
    ditolak: ['Ditolak', 'danger'],
    dibayar: ['Dibayar', 'success'],
    tercatat: ['Tercatat', 'info'],
    direkap: ['Masuk Rekap', 'warning'],
  };

  function ensure(id, html) {
    let el = document.getElementById(id);
    if (!el) {
      const wrap = document.createElement('div');
      wrap.innerHTML = html.trim();
      el = wrap.firstChild;
      document.body.appendChild(el);
    }
    return el;
  }

  const UI = {
    statusBadge(status) {
      const [label, color] = STATUS[status] || [status, 'secondary'];
      const text = color === 'warning' || color === 'info' ? ' text-dark' : '';
      return `<span class="badge rounded-pill text-bg-${color}${text}">${label}</span>`;
    },

    /** UI.toast('Data tersimpan')  |  UI.toast('Gagal', 'danger') */
    toast(msg, type) {
      const area = ensure('toastArea', '<div id="toastArea" class="toast-container position-fixed bottom-0 end-0 p-3"></div>');
      const el = document.createElement('div');
      el.className = `toast align-items-center text-bg-${type || 'success'} border-0`;
      el.setAttribute('role', 'status');
      el.innerHTML = `<div class="d-flex"><div class="toast-body">${Fmt.esc(msg)}</div>
        <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Tutup"></button></div>`;
      area.appendChild(el);
      const t = new bootstrap.Toast(el, { delay: 3000 });
      el.addEventListener('hidden.bs.toast', () => el.remove());
      t.show();
    },

    /**
     * Modal konfirmasi. Mengembalikan Promise<boolean>.
     * UI.confirm({ title, body (html), okText, okClass:'btn-danger' })
     */
    confirm(opt) {
      const o = Object.assign({ title: 'Konfirmasi', body: 'Lanjutkan?', okText: 'Ya, lanjutkan', okClass: 'btn-primary' }, opt);
      const el = ensure('confirmModal', `
        <div class="modal fade" id="confirmModal" tabindex="-1" aria-hidden="true">
          <div class="modal-dialog modal-dialog-centered"><div class="modal-content">
            <div class="modal-header"><h5 class="modal-title"></h5>
              <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Tutup"></button></div>
            <div class="modal-body"></div>
            <div class="modal-footer">
              <button type="button" class="btn btn-light" data-bs-dismiss="modal">Batal</button>
              <button type="button" class="btn" data-ok>OK</button>
            </div>
          </div></div>
        </div>`);
      el.querySelector('.modal-title').textContent = o.title;
      el.querySelector('.modal-body').innerHTML = o.body;
      const ok = el.querySelector('[data-ok]');
      ok.className = 'btn ' + o.okClass;
      ok.textContent = o.okText;
      const modal = bootstrap.Modal.getOrCreateInstance(el);
      return new Promise((resolve) => {
        let result = false;
        const onOk = () => { result = true; modal.hide(); };
        ok.addEventListener('click', onOk, { once: true });
        el.addEventListener('hidden.bs.modal', () => { ok.removeEventListener('click', onOk); resolve(result); }, { once: true });
        modal.show();
      });
    },

    /** baris "Belum ada data" untuk tbody */
    emptyRow(colspan, text) {
      return `<tr><td colspan="${colspan}" class="text-center text-muted py-4"><i class="bi bi-inbox me-1"></i>${text || 'Belum ada data'}</td></tr>`;
    },

    /** Status absensi: [label, huruf] — warna di kelas CSS .absen-<status> */
    ABSENSI: { hadir: ['Hadir', 'H'], izin: ['Izin', 'I'], sakit: ['Sakit', 'S'], alpha: ['Alpha', 'A'] },
    /** Ringkasan kehadiran satu pegawai (hasil Store.rekapAbsensi) → deretan label kecil */
    rekapAbsensi(r) {
      if (!r.total) return '<span class="small text-muted">Absensi belum diisi</span>';
      return Object.entries(UI.ABSENSI).map(([k, [label]]) =>
        `<span class="absen-label ${r[k] ? 'absen-' + k : 'absen-kosong'}">${label} ${r[k]}</span>`).join(' ');
    },

    /** 'tetap' → 'Gaji Pegawai Tetap', 'freelance' → 'Upah Freelance' */
    jenisPengajuan(jenis) {
      return jenis === 'tetap' ? 'Gaji Pegawai Tetap' : 'Upah Freelance';
    },

    /**
     * Modal tampilan (tanpa tombol OK). UI.modal({ title, body (html), size:'lg'|'xl', footer (html) })
     * Mengembalikan elemen modal.
     */
    modal(opt) {
      const o = Object.assign({ title: '', body: '', size: 'lg', footer: '' }, opt);
      const el = ensure('viewModal', `
        <div class="modal fade" id="viewModal" tabindex="-1" aria-hidden="true">
          <div class="modal-dialog modal-dialog-scrollable"><div class="modal-content">
            <div class="modal-header"><h5 class="modal-title"></h5>
              <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Tutup"></button></div>
            <div class="modal-body"></div>
            <div class="modal-footer"></div>
          </div></div>
        </div>`);
      el.querySelector('.modal-dialog').className = `modal-dialog modal-dialog-scrollable modal-${o.size}`;
      el.querySelector('.modal-title').textContent = o.title;
      el.querySelector('.modal-body').innerHTML = o.body;
      el.querySelector('.modal-footer').innerHTML = o.footer +
        '<button type="button" class="btn btn-light" data-bs-dismiss="modal">Tutup</button>';
      bootstrap.Modal.getOrCreateInstance(el).show();
      return el;
    },

    /** HTML rincian lengkap satu pengajuan (dipakai Accounting & Owner) */
    detailPengajuan(p) {
      const db = Store.get();
      const peg = (id) => db.pegawai.find((x) => x.id === id) || { nama: id, jabatan: '-' };
      const info = `
        <div class="row g-2 small mb-3">
          <div class="col-sm-6 col-lg-3"><div class="text-muted">No. Pengajuan</div><div class="fw-semibold">${p.id}</div></div>
          <div class="col-sm-6 col-lg-3"><div class="text-muted">Jenis</div><div class="fw-semibold">${UI.jenisPengajuan(p.jenis)}</div></div>
          <div class="col-sm-6 col-lg-3"><div class="text-muted">Periode</div><div class="fw-semibold">${Fmt.periode(p.periode)}</div></div>
          <div class="col-sm-6 col-lg-3"><div class="text-muted">Status</div><div>${UI.statusBadge(p.status)}</div></div>
        </div>`;
      const catatan = p.catatanOwner && (p.status === 'ditolak' || p.status === 'draft')
        ? `<div class="alert alert-danger py-2 small"><i class="bi bi-chat-left-text me-1"></i><b>Catatan penolakan Owner:</b> ${Fmt.esc(p.catatanOwner)}</div>` : '';

      let tabel;
      if (p.jenis === 'tetap') {
        const jml = (k) => p.detail.reduce((s, d) => s + (d[k] || 0), 0);
        tabel = `<div class="table-responsive"><table class="table table-sm align-middle tabel-rapat">
          <thead><tr><th>Pegawai</th><th class="num">Gaji Pokok</th><th class="num">Tunj. Makan</th><th class="num">Tunj. Transport</th><th class="num">Lembur</th><th class="num">Bruto</th><th class="num">Potongan Kasbon</th><th class="num">Diterima</th></tr></thead>
          <tbody>${p.detail.length ? p.detail.map((d) => `<tr>
            <td><div class="fw-medium">${Fmt.esc(peg(d.pegawaiId).nama)}</div><div class="small text-muted">${Fmt.esc(peg(d.pegawaiId).jabatan)}</div></td>
            <td class="num">${Fmt.rupiah(d.gajiPokok)}</td><td class="num">${Fmt.rupiah(d.tunjanganMakan)}</td>
            <td class="num">${Fmt.rupiah(d.tunjanganTransport)}</td><td class="num">${d.lembur ? Fmt.rupiah(d.lembur) : '-'}</td>
            <td class="num">${Fmt.rupiah(d.bruto)}</td>
            <td class="num">${d.potonganKasbon ? '−' + Fmt.rupiah(d.potonganKasbon) : '-'}</td>
            <td class="num fw-semibold">${Fmt.rupiah(d.total)}</td></tr>`).join('') : UI.emptyRow(8)}</tbody>
          <tfoot><tr class="table-light fw-semibold"><td>Total (${p.detail.length} pegawai)</td>
            ${['gajiPokok', 'tunjanganMakan', 'tunjanganTransport', 'lembur', 'bruto'].map((k) => `<td class="num">${Fmt.rupiah(jml(k))}</td>`).join('')}
            <td class="num">${jml('potonganKasbon') ? '−' + Fmt.rupiah(jml('potonganKasbon')) : '-'}</td><td class="num">${Fmt.rupiah(p.total)}</td></tr></tfoot>
        </table></div>`;
      } else {
        const rows = p.detail.map((d) => {
          const jobs = d.jobIds.map((id) => db.jobFreelance.find((j) => j.id === id)).filter(Boolean);
          return `<tr class="table-light">
              <td><div class="fw-semibold">${Fmt.esc(peg(d.pegawaiId).nama)}</div><div class="small text-muted">${Fmt.esc(peg(d.pegawaiId).jabatan)}</div></td>
              <td class="text-muted small" colspan="2">${d.jumlahJob} job</td>
              <td class="num fw-semibold">${Fmt.rupiah(d.total)}</td></tr>` +
            jobs.map((j) => {
              const jen = db.jenisPekerjaan.find((x) => x.id === j.jenisId);
              return `<tr class="small"><td class="ps-4 text-muted">${j.id} · ${Fmt.tanggal(j.tanggal)}</td>
                <td>${Fmt.esc(jen ? jen.nama : j.jenisId)}</td><td>${Fmt.esc(j.lokasi)}</td>
                <td class="num">${Fmt.rupiah(j.nominal)}</td></tr>`;
            }).join('');
        }).join('');
        tabel = `<div class="table-responsive"><table class="table table-sm align-middle">
          <thead><tr><th>Pegawai / Job</th><th>Jenis Pekerjaan</th><th>Lokasi</th><th class="num">Tarif</th></tr></thead>
          <tbody>${rows || UI.emptyRow(4)}</tbody>
          <tfoot><tr class="fw-semibold"><td colspan="3">Total (${p.detail.length} pegawai, ${p.detail.reduce((s, d) => s + d.jumlahJob, 0)} job)</td><td class="num">${Fmt.rupiah(p.total)}</td></tr></tfoot>
        </table></div>
        <div class="locked-hint mb-3"><i class="bi bi-lock-fill me-1"></i>Tarif setiap job diambil dari master tarif Owner.</div>`;
      }

      const bayar = p.pembayaran ? `
        <div class="alert alert-success py-2 small"><i class="bi bi-check-circle me-1"></i>
          Dibayar ${Fmt.tanggal(p.pembayaran.tanggal)} via ${p.pembayaran.akunKas === '1-101' ? 'Kas' : 'Transfer Bank'}
          · No. bukti <b>${Fmt.esc(p.pembayaran.noBukti)}</b>${p.jurnalId ? ` · Jurnal <b>${p.jurnalId}</b>` : ''}</div>` : '';
      const riwayat = (p.riwayat || []).length ? `
        <h6 class="mt-3">Riwayat</h6>
        <ul class="list-unstyled small mb-0 timeline">${p.riwayat.map((r) => `
          <li><span class="text-muted">${Fmt.tanggal(r.tanggal)}</span> · <b>${Fmt.esc(r.aksi)}</b> <span class="text-muted">oleh ${Fmt.esc(r.oleh)}</span></li>`).join('')}</ul>` : '';
      return info + catatan + bayar + tabel + riwayat;
    },

    /**
     * HTML slip pembayaran satu pegawai (dipakai halaman Pegawai, juga untuk cetak).
     * UI.slip(db, pengajuan, detail) — detail = baris milik pegawai di pengajuan itu
     */
    slip(db, p, d) {
      const peg = db.pegawai.find((x) => x.id === d.pegawaiId) || { nama: d.pegawaiId, nip: '-', jabatan: '-' };
      const by = p.pembayaran || {};
      const baris = (label, nilai, cls) => `<tr class="${cls || ''}"><td>${label}</td><td class="num">${nilai}</td></tr>`;
      let isi;
      if (p.jenis === 'tetap') {
        isi = `<table class="table table-sm slip-table mb-0"><tbody>
          <tr class="slip-sub"><td colspan="2">Pendapatan</td></tr>
          ${baris('Gaji pokok', Fmt.rupiah(d.gajiPokok))}
          ${baris('Tunjangan makan', Fmt.rupiah(d.tunjanganMakan))}
          ${baris('Tunjangan transport', Fmt.rupiah(d.tunjanganTransport))}
          ${baris('Lembur', Fmt.rupiah(d.lembur))}
          ${baris('Total pendapatan (bruto)', Fmt.rupiah(d.bruto), 'fw-semibold')}
          <tr class="slip-sub"><td colspan="2">Potongan</td></tr>
          ${baris('Potongan kasbon', d.potonganKasbon ? '−' + Fmt.rupiah(d.potonganKasbon) : Fmt.rupiah(0))}
          ${baris('Total potongan', d.potonganKasbon ? '−' + Fmt.rupiah(d.potonganKasbon) : Fmt.rupiah(0), 'fw-semibold')}
        </tbody></table>`;
      } else {
        const jobs = d.jobIds.map((id) => db.jobFreelance.find((j) => j.id === id)).filter(Boolean)
          .sort((a, b) => a.tanggal.localeCompare(b.tanggal));
        isi = `<table class="table table-sm slip-table mb-0">
          <thead><tr><th>Tanggal</th><th>Jenis pekerjaan</th><th>Lokasi</th><th class="num">Tarif</th></tr></thead>
          <tbody>${jobs.length ? jobs.map((j) => {
            const jen = db.jenisPekerjaan.find((x) => x.id === j.jenisId);
            return `<tr><td class="text-nowrap">${Fmt.tanggal(j.tanggal)}</td><td>${Fmt.esc(jen ? jen.nama : j.jenisId)}</td>
              <td>${Fmt.esc(j.lokasi)}</td><td class="num">${Fmt.rupiah(j.nominal)}</td></tr>`;
          }).join('') : UI.emptyRow(4)}</tbody>
          <tfoot><tr class="fw-semibold"><td colspan="3">Jumlah ${d.jumlahJob} job</td><td class="num">${Fmt.rupiah(d.total)}</td></tr></tfoot>
        </table>`;
      }
      return `<div class="slip">
        <div class="slip-kop">
          <div><div class="fw-bold">${Fmt.esc(db.perusahaan.nama)}</div><div class="small text-muted">${Fmt.esc(db.perusahaan.alamat)}</div></div>
          <div class="text-end"><div class="fw-bold">${p.jenis === 'tetap' ? 'SLIP GAJI' : 'SLIP UPAH FREELANCE'}</div><div class="small">Periode ${Fmt.periode(p.periode)}</div></div>
        </div>
        <div class="row g-2 small slip-info">
          <div class="col-6"><span class="text-muted">Nama</span><div class="fw-semibold">${Fmt.esc(peg.nama)}</div></div>
          <div class="col-6"><span class="text-muted">NIP</span><div class="fw-semibold">${peg.nip}</div></div>
          <div class="col-6"><span class="text-muted">${peg.status === 'freelance' ? 'Posisi' : 'Jabatan'}</span><div>${Fmt.esc(peg.jabatan)}</div></div>
          <div class="col-6"><span class="text-muted">Rekening</span><div>${Fmt.esc(peg.bank || '-')} ${Fmt.rekening(peg.noRekening)}</div></div>
          <div class="col-6"><span class="text-muted">Tanggal dibayar</span><div>${Fmt.tanggal(by.tanggal)} · ${by.akunKas === '1-101' ? 'Tunai (kas)' : 'Transfer bank'}</div></div>
          <div class="col-6"><span class="text-muted">No. bukti</span><div>${Fmt.esc(by.noBukti || '-')} · ${p.id}</div></div>
        </div>
        ${isi}
        <div class="slip-total">
          <div class="d-flex justify-content-between align-items-center"><span class="fw-semibold">Jumlah diterima</span><span class="fs-5 fw-bold">${Fmt.rupiah(d.total)}</span></div>
          <div class="small fst-italic text-capitalize">${Fmt.terbilang(d.total)}</div>
        </div>
        <div class="small text-muted mt-2">Slip ini dibuat otomatis oleh sistem dari pembayaran yang telah disetujui Owner dan diproses Accounting.</div>
      </div>`;
    },

    /** Baris <tbody> buku jurnal untuk daftar jurnal (dipakai Accounting & Owner). highlightId opsional. */
    jurnalRows(list, highlightId) {
      const db = Store.get();
      const namaAkun = (k) => { const a = db.akun.find((x) => x.kode === k); return a ? a.nama : k; };
      return list.map((j) => {
        const hl = j.id === highlightId ? ' table-warning' : '';
        const seimbang = Store.jurnalSeimbang(j);
        return j.baris.map((b, i) => `
          <tr class="${i === 0 ? 'jurnal-first' : ''}${hl}"${i === 0 ? ` id="row-${j.id}"` : ''}>
            ${i === 0 ? `<td rowspan="${j.baris.length}" class="text-nowrap">${Fmt.tanggal(j.tanggal)}</td>
              <td rowspan="${j.baris.length}" class="text-nowrap"><div class="fw-medium">${Fmt.esc(j.noBukti)}</div><div class="small text-muted">${j.id}</div></td>
              <td rowspan="${j.baris.length}"><div>${Fmt.esc(j.keterangan)}</div>
                ${j.otomatis ? `<span class="badge text-bg-light border mt-1"><i class="bi bi-lightning-charge-fill text-warning me-1"></i>Otomatis dari pembayaran ${j.pengajuanId}</span>` : ''}
                ${seimbang ? '' : '<span class="badge text-bg-danger mt-1">Tidak seimbang</span>'}</td>` : ''}
            <td class="${b.kredit ? 'ps-4' : ''}"><span class="text-muted small me-1">${b.akun}</span>${Fmt.esc(namaAkun(b.akun))}</td>
            <td class="num">${b.debit ? Fmt.rupiah(b.debit) : ''}</td>
            <td class="num">${b.kredit ? Fmt.rupiah(b.kredit) : ''}</td>
          </tr>`).join('');
      }).join('');
    },
  };

  window.Fmt = Fmt;
  window.UI = UI;
})();
