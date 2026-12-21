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
    /** Format ISO datetime menjadi waktu relatif singkat atau tanggal */
    waktuRelatif(iso) {
      if (!iso) return '-';
      const d = new Date(iso);
      if (isNaN(d.getTime())) return '-';
      const diff = Math.floor((Date.now() - d.getTime()) / 1000);
      if (diff >= 0 && diff < 60) return 'Baru saja';
      if (diff >= 60 && diff < 3600) return Math.floor(diff / 60) + ' menit yang lalu';
      if (diff >= 3600 && diff < 86400) return Math.floor(diff / 3600) + ' jam yang lalu';
      if (diff >= 86400 && diff < 7 * 86400) return Math.floor(diff / 86400) + ' hari yang lalu';
      return Fmt.tanggal(iso.slice(0, 10));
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

    /** Modal daftar seluruh notifikasi terpisah sesuai role aktif */
    modalNotifikasi(sesi) {
      const s = sesi || (window.Layout && Layout.session());
      if (!s) return null;
      const roleLbl = (window.Layout && Layout.ROLE_LABEL && Layout.ROLE_LABEL[s.role]) || s.role;
      const el = ensure('notifModal', `
        <div class="modal fade" id="notifModal" tabindex="-1" aria-labelledby="notifModalTitle" aria-hidden="true">
          <div class="modal-dialog modal-lg modal-dialog-scrollable"><div class="modal-content">
            <div class="modal-header">
              <h5 class="modal-title" id="notifModalTitle"><i class="bi bi-bell me-2"></i>Notifikasi</h5>
              <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Tutup"></button>
            </div>
            <div class="px-3 py-2 border-bottom bg-light-subtle d-flex flex-wrap align-items-center gap-2">
              <div class="btn-group btn-group-sm" role="group" aria-label="Filter notifikasi">
                <button type="button" class="btn btn-primary" data-nf-tab="semua">Semua</button>
                <button type="button" class="btn btn-outline-primary" data-nf-tab="belum">Belum dibaca <span class="badge text-bg-danger ms-1" id="nfCountUnread">0</span></button>
              </div>
              <button type="button" class="btn btn-sm btn-link text-decoration-none ms-auto p-0" id="nfBacaSemua">Tandai semua dibaca</button>
            </div>
            <div class="modal-body p-0" id="nfBody"></div>
            <div class="modal-footer">
              <button type="button" class="btn btn-light" data-bs-dismiss="modal">Tutup</button>
            </div>
          </div></div>
        </div>`);

      el.querySelector('#notifModalTitle').innerHTML = `<i class="bi bi-bell me-2"></i>Semua Notifikasi · ${Fmt.esc(roleLbl)}`;
      let tab = 'semua';

      const renderList = () => {
        const db = Store.get();
        const semua = Store.notifikasiUser(db, s);
        const belum = semua.filter((n) => !n.dibaca);
        const list = tab === 'belum' ? belum : semua;

        el.querySelector('#nfCountUnread').textContent = belum.length;
        el.querySelector('#nfBacaSemua').classList.toggle('d-none', !belum.length);
        el.querySelectorAll('[data-nf-tab]').forEach((b) => {
          const aktif = b.dataset.nfTab === tab;
          b.className = `btn ${aktif ? 'btn-primary' : 'btn-outline-primary'}`;
        });

        el.querySelector('#nfBody').innerHTML = list.length ? list.map((n) => `
          <a href="${Fmt.esc(n.href)}" class="notif-item${n.dibaca ? '' : ' belum'}" data-nf-item="${n.id}">
            <div class="notif-icon bg-${n.warna}-subtle text-${n.warna}-emphasis"><i class="bi bi-${Fmt.esc(n.ikon)}"></i></div>
            <div class="flex-grow-1 min-w-0">
              <div class="fw-semibold small">${Fmt.esc(n.judul)}</div>
              <div class="small text-muted">${Fmt.esc(n.pesan)}</div>
              <div class="text-muted mt-1" style="font-size:.75rem">${Fmt.waktuRelatif(n.dibuatPada)}</div>
            </div>
            ${n.dibaca ? '' : '<span class="notif-dot" aria-label="Belum dibaca"></span>'}
          </a>`).join('')
          : `<div class="text-center text-muted py-5"><i class="bi bi-bell-slash fs-3 d-block mb-1"></i>${tab === 'belum' ? 'Semua notifikasi sudah dibaca.' : 'Belum ada notifikasi.'}</div>`;
      };

      el.onclick = (e) => {
        const t = e.target.closest('[data-nf-tab]');
        if (t) { tab = t.dataset.nfTab; renderList(); return; }
        if (e.target.closest('#nfBacaSemua')) {
          const db = Store.get();
          Store.bacaSemuaNotif(db, s);
          Store.save(db);
          renderList();
          window.dispatchEvent(new CustomEvent('wmc:notif-updated'));
          return;
        }
        const item = e.target.closest('[data-nf-item]');
        if (item) {
          const db = Store.get();
          Store.bacaNotif(db, item.dataset.nfItem, s);
          Store.save(db);
          window.dispatchEvent(new CustomEvent('wmc:notif-updated'));
        }
      };

      renderList();
      bootstrap.Modal.getOrCreateInstance(el).show();
      return el;
    },

    /** HTML rincian lengkap satu pengajuan (dipakai Accounting & Owner) */
    detailPengajuan(p, opt) {
      const db = Store.get();
      const peg = (id) => db.pegawai.find((x) => x.id === id) || { nama: id, jabatan: '-' };
      const roleSesi = window.Layout && Layout.session && Layout.session() && Layout.session().role;
      const unduhSlip = p.status === 'dibayar' && ((opt && opt.bisaUnduhSlip) || roleSesi === 'accounting');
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
          <thead><tr><th>Pegawai</th><th class="num">Gaji Pokok</th><th class="num">Tunj. Makan</th><th class="num">Tunj. Transport</th><th class="num">Lembur</th><th class="num">Bruto</th><th class="num">Potongan Kasbon</th><th class="num">Diterima</th>${unduhSlip ? '<th class="text-end">Slip</th>' : ''}</tr></thead>
          <tbody>${p.detail.length ? p.detail.map((d) => `<tr>
            <td><div class="fw-medium">${Fmt.esc(peg(d.pegawaiId).nama)}</div><div class="small text-muted">${Fmt.esc(peg(d.pegawaiId).jabatan)}</div></td>
            <td class="num">${Fmt.rupiah(d.gajiPokok)}</td><td class="num">${Fmt.rupiah(d.tunjanganMakan)}</td>
            <td class="num">${Fmt.rupiah(d.tunjanganTransport)}</td><td class="num">${d.lembur ? Fmt.rupiah(d.lembur) : '-'}</td>
            <td class="num">${Fmt.rupiah(d.bruto)}</td>
            <td class="num">${d.potonganKasbon ? '−' + Fmt.rupiah(d.potonganKasbon) : '-'}</td>
            <td class="num fw-semibold">${Fmt.rupiah(d.total)}</td>
            ${unduhSlip ? `<td class="text-end text-nowrap"><button type="button" class="btn btn-sm btn-outline-primary py-0 px-2" data-unduh-slip-pg="${p.id}|${d.pegawaiId}"><i class="bi bi-download me-1"></i>Slip PDF</button></td>` : ''}</tr>`).join('') : UI.emptyRow(unduhSlip ? 9 : 8)}</tbody>
          <tfoot><tr class="table-light fw-semibold"><td>Total (${p.detail.length} pegawai)</td>
            ${['gajiPokok', 'tunjanganMakan', 'tunjanganTransport', 'lembur', 'bruto'].map((k) => `<td class="num">${Fmt.rupiah(jml(k))}</td>`).join('')}
            <td class="num">${jml('potonganKasbon') ? '−' + Fmt.rupiah(jml('potonganKasbon')) : '-'}</td><td class="num">${Fmt.rupiah(p.total)}</td>${unduhSlip ? '<td></td>' : ''}</tr></tfoot>
        </table></div>`;
      } else {
        const rows = p.detail.map((d) => {
          const jobs = d.jobIds.map((id) => db.jobFreelance.find((j) => j.id === id)).filter(Boolean);
          return `<tr class="table-light">
              <td><div class="fw-semibold">${Fmt.esc(peg(d.pegawaiId).nama)}</div><div class="small text-muted">${Fmt.esc(peg(d.pegawaiId).jabatan)}</div></td>
              <td class="text-muted small" colspan="2">${d.jumlahJob} job</td>
              <td class="num fw-semibold">${Fmt.rupiah(d.total)}</td>
              ${unduhSlip ? `<td class="text-end text-nowrap"><button type="button" class="btn btn-sm btn-outline-primary py-0 px-2" data-unduh-slip-pg="${p.id}|${d.pegawaiId}"><i class="bi bi-download me-1"></i>Slip PDF</button></td>` : ''}</tr>` +
            jobs.map((j) => {
              const jen = db.jenisPekerjaan.find((x) => x.id === j.jenisId);
              return `<tr class="small"><td class="ps-4 text-muted">${j.id} · ${Fmt.tanggal(j.tanggal)}</td>
                <td>${Fmt.esc(jen ? jen.nama : j.jenisId)}</td><td>${Fmt.esc(j.lokasi)}</td>
                <td class="num">${Fmt.rupiah(j.nominal)}</td>${unduhSlip ? '<td></td>' : ''}</tr>`;
            }).join('');
        }).join('');
        tabel = `<div class="table-responsive"><table class="table table-sm align-middle">
          <thead><tr><th>Pegawai / Job</th><th>Jenis Pekerjaan</th><th>Lokasi</th><th class="num">Tarif</th>${unduhSlip ? '<th class="text-end">Slip</th>' : ''}</tr></thead>
          <tbody>${rows || UI.emptyRow(unduhSlip ? 5 : 4)}</tbody>
          <tfoot><tr class="fw-semibold"><td colspan="3">Total (${p.detail.length} pegawai, ${p.detail.reduce((s, d) => s + d.jumlahJob, 0)} job)</td><td class="num">${Fmt.rupiah(p.total)}</td>${unduhSlip ? '<td></td>' : ''}</tr></tfoot>
        </table></div>`;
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
    /** Info pengguna & gambar tanda tangan berdasarkan peran ('owner' | 'accounting') */
    infoTtd(db, role, username, fallbackTanggal) {
      const key = role === 'accounting' ? 'ttdAccounting' : 'ttdOwner';
      const u = (username && db.users.find((x) => x.username === username))
        || db.users.find((x) => x.role === role && x.aktif)
        || db.users.find((x) => x.role === role);
      const nama = u ? (window.Store ? Store.namaUser(db, u) : u.nama) : (role === 'accounting' ? 'Accounting' : 'Owner');
      const tanggal = fallbackTanggal || Fmt.hariIni();
      const ttd = db[key] || null;
      return { nama, tanggal, gambar: ttd && ttd.gambar, w: (ttd && ttd.w) || 320, h: (ttd && ttd.h) || 110 };
    },

    /** Info atasan yang menyetujui pengajuan beserta tanda tangan Owner (jika sudah diunggah) */
    atasanPengajuan(db, p) {
      const tanggal = (p && (p.tanggalDisetujui || (p.pembayaran && p.pembayaran.tanggal))) || Fmt.hariIni();
      return UI.infoTtd(db, 'owner', p && p.disetujuiOleh, tanggal);
    },

    /** Visual SVG/IMG tanda tangan untuk HTML */
    _ttdVisualHtml(info) {
      if (!info) return '';
      if (info.gambar) return `<img class="slip-ttd-img" src="${info.gambar}" alt="Tanda tangan ${Fmt.esc(info.nama)}">`;
      return `<svg viewBox="0 0 160 52" width="144" height="46" role="img" aria-label="Tanda tangan ${Fmt.esc(info.nama)}">
        <path d="M12 38 C20 12, 32 10, 30 32 C28 43, 40 15, 50 26 C57 34, 62 15, 74 22 C82 27, 80 35, 96 28 C110 22, 126 27, 148 24" fill="none" stroke="#114b27" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M18 42 Q80 36 144 39" fill="none" stroke="#114b27" stroke-width="1.2" stroke-linecap="round" opacity=".7"/>
      </svg>`;
    },

    /** HTML blok tanda tangan tunggal (Owner) */
    ttdHtml(db, p, opt) {
      const o = Object.assign({ keterangan: 'Mengetahui / Menyetujui,', jabatan: 'Owner', catatan: true }, opt || {});
      const atasan = UI.atasanPengajuan(db, p);
      return `<div class="slip-ttd">
        <div class="slip-ttd-box">
          <div class="small">Denpasar, ${Fmt.tanggal(atasan.tanggal)}</div>
          <div class="small text-muted">${Fmt.esc(o.keterangan)}</div>
          <div class="small fw-semibold">${Fmt.esc(o.jabatan)}</div>
          <div class="slip-ttd-svg">${UI._ttdVisualHtml(atasan)}</div>
          <div class="fw-semibold text-decoration-underline">${Fmt.esc(atasan.nama)}</div>
          ${o.catatan ? `<div class="text-muted" style="font-size:.72rem">${atasan.gambar ? 'Tanda tangan resmi Owner' : 'Disetujui melalui sistem'} · ${Fmt.tanggal(atasan.tanggal)}</div>` : ''}
        </div>
      </div>`;
    },

    /** HTML blok tanda tangan dua kolom (Jurnal Umum & Slip: Accounting & Owner) */
    ttdDuaKolomHtml(opt) {
      const o = opt || {};
      const renderCol = (col) => `
        <div>
          <div class="small ${col.sublabel ? 'text-muted' : 'fw-semibold'}">${Fmt.esc(col.label)}</div>
          ${col.sublabel ? `<div class="small fw-semibold">${Fmt.esc(col.sublabel)}</div>` : ''}
          <div class="slip-ttd-line">${col.kosong ? '' : UI._ttdVisualHtml(col.info)}</div>
          <div class="small fw-semibold">${Fmt.esc(col.kosong ? col.nama : col.info.nama)}</div>
        </div>`;
      return `<div class="slip-ttd-dual">
        ${o.judulAtas ? `<div class="text-center small fw-semibold mb-2">${Fmt.esc(o.judulAtas)}</div>` : ''}
        <div class="slip-ttd-grid">${renderCol(o.kiri)}${renderCol(o.kanan)}</div>
      </div>`;
    },

    /** Konversi file gambar tanda tangan menjadi PNG terkompresi (maks. 400×160 px) untuk localStorage & PDF */
    bacaGambarTtd(file) {
      return new Promise((resolve, reject) => {
        if (!file || !/^image\/(png|jpeg|webp)$/i.test(file.type)) {
          reject(new Error('Format file harus PNG, JPG, atau WEBP.'));
          return;
        }
        if (file.size > 2 * 1024 * 1024) {
          reject(new Error('Ukuran gambar maksimal 2 MB.'));
          return;
        }
        const reader = new FileReader();
        reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
        reader.onload = () => {
          const img = new Image();
          img.onerror = () => reject(new Error('File bukan gambar yang valid.'));
          img.onload = () => {
            const maxW = 400;
            const maxH = 160;
            const scale = Math.min(1, maxW / img.width, maxH / img.height);
            const w = Math.max(1, Math.round(img.width * scale));
            const h = Math.max(1, Math.round(img.height * scale));
            const c = document.createElement('canvas');
            c.width = w;
            c.height = h;
            const ctx = c.getContext('2d');
            ctx.drawImage(img, 0, 0, w, h);
            resolve({ gambar: c.toDataURL('image/png'), w, h });
          };
          img.src = reader.result;
        };
        reader.readAsDataURL(file);
      });
    },

    /** Modal bagi Owner atau Accounting untuk mengunggah, mengganti, atau menghapus tanda tangan */
    modalTtd(role, onUpdate) {
      const peran = role === 'accounting' ? 'accounting' : 'owner';
      const label = peran === 'accounting' ? 'Accounting' : 'Owner';
      const key = peran === 'accounting' ? 'ttdAccounting' : 'ttdOwner';
      const el = ensure('ttdOwnerModal', `
        <div class="modal fade" id="ttdOwnerModal" tabindex="-1" aria-labelledby="ttdOwnerTitle" aria-hidden="true">
          <div class="modal-dialog modal-dialog-centered"><div class="modal-content">
            <div class="modal-header">
              <h5 class="modal-title" id="ttdOwnerTitle"><i class="bi bi-pen me-2"></i>Tanda Tangan</h5>
              <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Tutup"></button>
            </div>
            <div class="modal-body">
              <div class="border rounded-3 p-3 text-center bg-light mb-3" id="ttdPreviewWrap"></div>
              <div class="mb-2">
                <label class="form-label" for="ttdFileInput">Unggah gambar tanda tangan (PNG / JPG / WEBP)</label>
                <input class="form-control" type="file" id="ttdFileInput" accept="image/png,image/jpeg,image/webp">
                <div class="invalid-feedback" id="ttdFileErr"></div>
              </div>
            </div>
            <div class="modal-footer">
              <button type="button" class="btn btn-outline-danger me-auto d-none" id="btnHapusTtd"><i class="bi bi-trash me-1"></i>Hapus</button>
              <button type="button" class="btn btn-light" data-bs-dismiss="modal">Tutup</button>
              <button type="button" class="btn btn-primary" id="btnSimpanTtd" disabled><i class="bi bi-save me-1"></i>Simpan Tanda Tangan</button>
            </div>
          </div></div>
        </div>`);

      el.querySelector('#ttdOwnerTitle').innerHTML = `<i class="bi bi-pen me-2"></i>Tanda Tangan ${label}`;
      const modal = bootstrap.Modal.getOrCreateInstance(el);
      const inp = el.querySelector('#ttdFileInput');
      const err = el.querySelector('#ttdFileErr');
      const wrap = el.querySelector('#ttdPreviewWrap');
      const btnSimpan = el.querySelector('#btnSimpanTtd');
      const btnHapus = el.querySelector('#btnHapusTtd');
      let draft = null;

      const renderPreview = () => {
        const db = Store.get();
        const cur = draft || db[key];
        if (cur && cur.gambar) {
          wrap.innerHTML = `<img src="${cur.gambar}" alt="Pratinjau tanda tangan" class="slip-ttd-img mb-1">
            <div class="small text-muted">${draft ? 'Pratinjau baru (belum disimpan)' : `Tersimpan sejak ${Fmt.tanggal(cur.tanggal)}`}</div>`;
        } else {
          wrap.innerHTML = '<div class="text-muted small py-2"><i class="bi bi-image me-1"></i>Belum ada gambar tanda tangan yang diunggah. Dokumen sementara memakai tanda tangan digital bawaan.</div>';
        }
        btnHapus.classList.toggle('d-none', !(db[key] && db[key].gambar) || !!draft);
        btnSimpan.disabled = !draft;
      };

      inp.value = '';
      inp.classList.remove('is-invalid');
      draft = null;
      renderPreview();

      inp.onchange = async () => {
        inp.classList.remove('is-invalid');
        const file = inp.files && inp.files[0];
        if (!file) { draft = null; renderPreview(); return; }
        try {
          draft = await UI.bacaGambarTtd(file);
          renderPreview();
        } catch (e) {
          draft = null;
          err.textContent = e.message;
          inp.classList.add('is-invalid');
          renderPreview();
        }
      };

      btnSimpan.onclick = () => {
        if (!draft) return;
        const db = Store.get();
        const sesi = window.Layout ? Layout.session() : null;
        db[key] = {
          gambar: draft.gambar, w: draft.w, h: draft.h,
          tanggal: Fmt.hariIni(), oleh: (sesi && sesi.username) || peran,
        };
        Store.save(db);
        modal.hide();
        UI.toast(`Tanda tangan ${label} disimpan dan dilampirkan ke dokumen`);
        window.dispatchEvent(new CustomEvent('wmc:ttd-updated'));
        if (typeof onUpdate === 'function') onUpdate();
      };

      btnHapus.onclick = () => {
        const db = Store.get();
        db[key] = null;
        Store.save(db);
        draft = null;
        inp.value = '';
        renderPreview();
        UI.toast('Tanda tangan unggahan dihapus');
        window.dispatchEvent(new CustomEvent('wmc:ttd-updated'));
        if (typeof onUpdate === 'function') onUpdate();
      };

      modal.show();
      return el;
    },

    modalTtdOwner(onUpdate) { return UI.modalTtd('owner', onUpdate); },

    slip(db, p, d) {
      const peg = db.pegawai.find((x) => x.id === d.pegawaiId) || { nama: d.pegawaiId, nip: '-', jabatan: '-' };
      const by = p.pembayaran || {};
      const acc = UI.infoTtd(db, 'accounting', p.dibuatOleh, by.tanggal || p.tanggalDiajukan);
      const atasan = UI.atasanPengajuan(db, p);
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
          <div class="text-end"><div class="fw-bold">${p.jenis === 'tetap' ? 'SLIP GAJI' : 'SLIP / REKAP UPAH FREELANCE'}</div><div class="small">Periode ${Fmt.periode(p.periode)}</div></div>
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
        ${UI.ttdDuaKolomHtml({
          kiri: { label: 'Dibuat oleh,', sublabel: 'Accounting', info: acc },
          kanan: { label: 'Disetujui oleh,', sublabel: 'Owner', info: atasan },
        })}
        <div class="small text-muted mt-3">Slip ini dibuat otomatis oleh sistem dari pembayaran yang telah disetujui Owner dan diproses Accounting.</div>
      </div>`;
    },

    /** Normalisasi karakter non-WinAnsi agar font standar jsPDF tidak rusak/hilang */
    _pdfTxt(s) {
      return String(s == null ? '' : s)
        .replace(/→/g, ' - ')
        .replace(/[−–—]/g, '-')
        .replace(/•/g, '*')
        .replace(/…/g, '...');
    },

    /** Tinggi halaman aktif jsPDF (portrait/landscape) */
    _pdfPageH(doc) {
      return doc.internal && doc.internal.pageSize && doc.internal.pageSize.getHeight
        ? doc.internal.pageSize.getHeight()
        : 297;
    },

    /** Kop dokumen PDF terpusat (Jurnal & Laporan) */
    _pdfKopCenter(doc, db, judul, subjudul, L, R) {
      const mid = (L + R) / 2;
      let y = 17;
      doc.setFont('helvetica', 'bold'); doc.setFontSize(13); doc.setTextColor(15, 35, 22);
      doc.text(UI._pdfTxt(db.perusahaan.nama.toUpperCase()), mid, y, { align: 'center' });
      y += 4.8;
      doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5); doc.setTextColor(95, 108, 100);
      doc.text(UI._pdfTxt(db.perusahaan.alamat), mid, y, { align: 'center' });
      y += 3.5;
      doc.setDrawColor(21, 128, 61); doc.setLineWidth(0.7); doc.line(L, y, R, y);
      doc.setLineWidth(0.25); doc.line(L, y + 1.1, R, y + 1.1);
      y += 7;
      doc.setFont('helvetica', 'bold'); doc.setFontSize(11.5); doc.setTextColor(15, 23, 20);
      doc.text(UI._pdfTxt(judul), mid, y, { align: 'center' });
      y += 4.5;
      doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.setTextColor(65, 78, 70);
      doc.text(UI._pdfTxt(subjudul), mid, y, { align: 'center' });
      return y + 6.5;
    },

    /** Gambar tanda tangan (vektor bawaan / unggahan PNG) untuk satu kolom PDF */
    _pdfGambarTtd(doc, xCenter, yImg, info) {
      if (info && info.gambar) {
        const maxW = 44;
        const maxH = 15;
        const scale = Math.min(maxW / info.w, maxH / info.h);
        const w = info.w * scale;
        const h = info.h * scale;
        doc.addImage(info.gambar, 'PNG', xCenter - w / 2, yImg + (maxH - h) / 2, w, h);
      } else {
        doc.setDrawColor(17, 75, 39);
        doc.setLineWidth(0.55);
        const sx = xCenter - 18;
        const sy = yImg + 9.5;
        doc.lines([
          [3, -6, 6, -7, 5, 1],
          [1, 3, 4, -5, 7, -2],
          [2, 2, 4, -5, 7, -3],
          [2, 1, 2, 4, 6, 1],
          [4, -2, 8, -1, 14, -2],
        ], sx, sy);
        doc.setLineWidth(0.3);
        doc.line(sx + 2, sy + 2.5, sx + 34, sy + 1.5);
      }
    },

    /** Gambar tanda tangan tunggal di jsPDF (Slip & Laporan) */
    _pdfTtd(doc, xCenter, y, atasan, opt) {
      const o = Object.assign({ keterangan: 'Mengetahui / Menyetujui,', jabatan: 'Owner' }, opt || {});
      const pageH = UI._pdfPageH(doc);
      if (y + 38 > pageH - 12) { doc.addPage(); y = 18; }
      const nama = UI._pdfTxt(atasan.nama);
      doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.setTextColor(30, 41, 35);
      doc.text(`Denpasar, ${Fmt.tanggal(atasan.tanggal)}`, xCenter, y, { align: 'center' });
      doc.setTextColor(95, 110, 100);
      doc.text(UI._pdfTxt(o.keterangan), xCenter, y + 4.5, { align: 'center' });
      doc.setFont('helvetica', 'bold'); doc.setTextColor(30, 41, 35);
      doc.text(UI._pdfTxt(o.jabatan), xCenter, y + 9, { align: 'center' });

      UI._pdfGambarTtd(doc, xCenter, y + 10.5, atasan);

      doc.setFont('helvetica', 'bold'); doc.setFontSize(9.5); doc.setTextColor(20, 30, 25);
      doc.text(nama, xCenter, y + 29, { align: 'center' });
      const tw = doc.getTextWidth(nama);
      doc.setDrawColor(30, 41, 35); doc.setLineWidth(0.25);
      doc.line(xCenter - tw / 2, y + 30, xCenter + tw / 2, y + 30);

      doc.setFont('helvetica', 'normal'); doc.setFontSize(7.5); doc.setTextColor(100, 115, 105);
      doc.text(`${atasan.gambar ? 'Tanda tangan resmi Owner' : 'Disetujui melalui sistem'} · ${Fmt.tanggal(atasan.tanggal)}`, xCenter, y + 34, { align: 'center' });
      return y + 38;
    },

    /** Gambar tanda tangan 2 kolom di jsPDF (Jurnal Umum & Slip: Accounting & Owner) */
    _pdfTtdDuaKolom(doc, L, R, y, opt) {
      const o = opt || {};
      const pageH = UI._pdfPageH(doc);
      const hasSub = !!(o.kiri && o.kiri.sublabel) || !!(o.kanan && o.kanan.sublabel);
      const blockH = (o.judulAtas ? 6 : 0) + (hasSub ? 4 : 0) + 34;
      if (y + blockH > pageH - 12) { doc.addPage(); y = 18; }
      const mid = (L + R) / 2;
      const xKiri = L + (R - L) * 0.25;
      const xKanan = L + (R - L) * 0.75;

      if (o.judulAtas) {
        doc.setFont('helvetica', 'bold'); doc.setFontSize(9.5); doc.setTextColor(25, 35, 30);
        doc.text(UI._pdfTxt(o.judulAtas), mid, y, { align: 'center' });
        y += 7;
      }

      const drawCol = (xc, col) => {
        doc.setFont('helvetica', col.sublabel ? 'normal' : 'bold'); doc.setFontSize(9);
        doc.setTextColor(col.sublabel ? 95 : 25, col.sublabel ? 110 : 35, col.sublabel ? 100 : 30);
        doc.text(UI._pdfTxt(col.label), xc, y, { align: 'center' });
        let off = 0;
        if (col.sublabel) {
          doc.setFont('helvetica', 'bold'); doc.setFontSize(9); doc.setTextColor(25, 35, 30);
          doc.text(UI._pdfTxt(col.sublabel), xc, y + 4.5, { align: 'center' });
          off = 4;
        }
        if (!col.kosong) UI._pdfGambarTtd(doc, xc, y + 2.5 + off, col.info);
        doc.setDrawColor(145, 160, 152); doc.setLineWidth(0.3);
        doc.line(xc - 28, y + 19.5 + off, xc + 28, y + 19.5 + off);
        const namaTxt = UI._pdfTxt(col.kosong ? col.nama : col.info.nama);
        doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.setTextColor(20, 30, 25);
        const namaLines = doc.splitTextToSize(namaTxt, 66);
        doc.text(namaLines, xc, y + 24.5 + off, { align: 'center' });
      };

      drawCol(xKiri, o.kiri);
      drawCol(xKanan, o.kanan);
      return y + (hasSub ? 36 : 32);
    },

    /** Fallback unduh dokumen HTML mandiri bila CDN jsPDF tidak tersedia */
    _downloadHtmlFallback(filename, title, innerHtml) {
      const html = `<!DOCTYPE html><html lang="id"><head><meta charset="UTF-8"><title>${Fmt.esc(title)}</title>
        <style>body{font-family:system-ui,-apple-system,sans-serif;color:#111;margin:24px;font-size:13px}.slip{max-width:820px;margin:0 auto}
        .slip-kop{display:flex;justify-content:space-between;padding-bottom:10px;margin-bottom:12px;border-bottom:3px double #15803d}
        .slip-info{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:14px}
        table{width:100%;border-collapse:collapse;margin-bottom:12px}th,td{padding:6px 8px;border-bottom:1px solid #e5e7eb;text-align:left;vertical-align:top}
        th{background:#f8fafa;font-size:11px;text-transform:uppercase}.num{text-align:right;white-space:nowrap}
        .slip-sub td{background:#f4f8f5;font-weight:700;color:#116632;font-size:11px;text-transform:uppercase}
        .slip-total{padding:10px 14px;border-radius:8px;background:#ecfdf1;border:1px solid #c6efd3}
        .slip-ttd{display:flex;justify-content:flex-end;margin-top:20px}.slip-ttd-box{text-align:center;min-width:220px}
        .slip-ttd-dual{margin-top:20px}.slip-ttd-grid{display:grid;grid-template-columns:1fr 1fr;gap:24px;text-align:center}
        .slip-ttd-line{border-bottom:1px solid #8a9990;height:56px;display:flex;align-items:center;justify-content:center;margin:4px auto 6px;max-width:210px}
        .slip-ttd-img{max-width:180px;max-height:52px;object-fit:contain}
        .fw-bold,.fw-semibold{font-weight:700}.small{font-size:12px}.text-muted{color:#6b7280}.text-end{text-align:right}.text-center{text-align:center}.mb-2{margin-bottom:8px}.fst-italic{font-style:italic}</style>
        </head><body>${innerHtml}</body></html>`;
      const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = filename;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    },

    /** Unduh langsung Slip Gaji / Rekap Upah Freelance pegawai sebagai PDF */
    downloadSlipPdf(db, p, d) {
      const peg = db.pegawai.find((x) => x.id === d.pegawaiId) || { nama: d.pegawaiId, nip: '-', jabatan: '-', status: p.jenis };
      const by = p.pembayaran || {};
      const acc = UI.infoTtd(db, 'accounting', p.dibuatOleh, by.tanggal || p.tanggalDiajukan);
      const atasan = UI.atasanPengajuan(db, p);
      const jenisJudul = p.jenis === 'tetap' ? 'SLIP GAJI' : 'SLIP / REKAP UPAH FREELANCE';
      const baseName = `${p.jenis === 'tetap' ? 'Slip_Gaji' : 'Slip_Upah_Freelance'}_${peg.nip}_${p.periode}`;

      if (!window.jspdf || !window.jspdf.jsPDF) {
        UI._downloadHtmlFallback(baseName + '.html', `${jenisJudul} ${Fmt.periode(p.periode)}`, UI.slip(db, p, d));
        return;
      }

      const { jsPDF } = window.jspdf;
      const doc = new jsPDF({ orientation: 'p', unit: 'mm', format: 'a4' });
      const L = 16;
      const R = 194;
      let y = 18;

      doc.setFont('helvetica', 'bold'); doc.setFontSize(13); doc.setTextColor(21, 128, 61);
      doc.text(UI._pdfTxt(db.perusahaan.nama), L, y);
      doc.setFontSize(11.5); doc.setTextColor(15, 23, 20);
      doc.text(jenisJudul, R, y, { align: 'right' });

      y += 5;
      doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5); doc.setTextColor(100, 115, 105);
      doc.text(UI._pdfTxt(db.perusahaan.alamat), L, y);
      doc.setTextColor(30, 41, 35);
      doc.text(`Periode ${Fmt.periode(p.periode)}`, R, y, { align: 'right' });

      y += 4;
      doc.setDrawColor(21, 128, 61); doc.setLineWidth(0.7); doc.line(L, y, R, y);
      doc.setLineWidth(0.25); doc.line(L, y + 1.1, R, y + 1.1);
      y += 8;

      const infoRow = (l1, v1, l2, v2) => {
        doc.setFont('helvetica', 'normal'); doc.setFontSize(8); doc.setTextColor(105, 115, 110);
        doc.text(l1, L, y);
        doc.text(l2, 108, y);
        doc.setFont('helvetica', 'bold'); doc.setFontSize(9.2); doc.setTextColor(20, 30, 25);
        const s1 = doc.splitTextToSize(UI._pdfTxt(v1 || '-'), 84);
        const s2 = doc.splitTextToSize(UI._pdfTxt(v2 || '-'), 84);
        doc.text(s1, L, y + 4.2);
        doc.text(s2, 108, y + 4.2);
        y += Math.max(s1.length, s2.length) * 4.2 + 5.8;
      };
      infoRow('Nama', peg.nama, 'NIP', peg.nip);
      infoRow(peg.status === 'freelance' ? 'Posisi' : 'Jabatan', peg.jabatan, 'Rekening', `${peg.bank || '-'} ${Fmt.rekening(peg.noRekening)}`);
      infoRow('Tanggal dibayar', `${Fmt.tanggal(by.tanggal)} · ${by.akunKas === '1-101' ? 'Tunai (kas)' : 'Transfer bank'}`, 'No. bukti', `${by.noBukti || '-'} · ${p.id}`);

      const rowLine = (yy, col1, col2, bold, bg) => {
        if (bg) {
          doc.setFillColor(bg[0], bg[1], bg[2]);
          doc.rect(L, yy - 4.3, R - L, 6.5, 'F');
        }
        doc.setFont('helvetica', bold ? 'bold' : 'normal'); doc.setFontSize(9);
        doc.setTextColor(bg ? 17 : 25, bg ? 102 : 35, bg ? 50 : 30);
        doc.text(UI._pdfTxt(col1), L + 2, yy);
        if (col2 !== '') doc.text(UI._pdfTxt(col2), R - 2, yy, { align: 'right' });
        doc.setDrawColor(225, 232, 228); doc.setLineWidth(0.2); doc.line(L, yy + 2.2, R, yy + 2.2);
        return yy + 6.5;
      };

      if (p.jenis === 'tetap') {
        y = rowLine(y, 'PENDAPATAN', '', true, [244, 248, 245]);
        y = rowLine(y, 'Gaji pokok', Fmt.rupiah(d.gajiPokok), false);
        y = rowLine(y, 'Tunjangan makan', Fmt.rupiah(d.tunjanganMakan), false);
        y = rowLine(y, 'Tunjangan transport', Fmt.rupiah(d.tunjanganTransport), false);
        y = rowLine(y, 'Lembur', Fmt.rupiah(d.lembur), false);
        y = rowLine(y, 'Total pendapatan (bruto)', Fmt.rupiah(d.bruto), true);
        y = rowLine(y, 'POTONGAN', '', true, [244, 248, 245]);
        y = rowLine(y, 'Potongan kasbon', d.potonganKasbon ? '-' + Fmt.rupiah(d.potonganKasbon) : Fmt.rupiah(0), false);
        y = rowLine(y, 'Total potongan', d.potonganKasbon ? '-' + Fmt.rupiah(d.potonganKasbon) : Fmt.rupiah(0), true);
      } else {
        const jobs = d.jobIds.map((id) => db.jobFreelance.find((j) => j.id === id)).filter(Boolean)
          .sort((a, b) => a.tanggal.localeCompare(b.tanggal));
        const headerJob = (yy) => {
          doc.setFillColor(244, 248, 245);
          doc.rect(L, yy - 4.3, R - L, 6.8, 'F');
          doc.setFont('helvetica', 'bold'); doc.setFontSize(8); doc.setTextColor(75, 90, 82);
          doc.text('TANGGAL', L + 2, yy);
          doc.text('JENIS PEKERJAAN', L + 27, yy);
          doc.text('LOKASI', L + 93, yy);
          doc.text('TARIF', R - 2, yy, { align: 'right' });
          doc.setDrawColor(215, 224, 219); doc.line(L, yy + 2.5, R, yy + 2.5);
          return yy + 6.8;
        };
        y = headerJob(y);
        jobs.forEach((j) => {
          const jen = db.jenisPekerjaan.find((x) => x.id === j.jenisId);
          doc.setFont('helvetica', 'normal'); doc.setFontSize(8.6);
          const jenLines = doc.splitTextToSize(UI._pdfTxt(jen ? jen.nama : j.jenisId), 63);
          const lokLines = doc.splitTextToSize(UI._pdfTxt(j.lokasi || '-'), 50);
          const rowH = Math.max(jenLines.length, lokLines.length) * 4.2 + 2.6;
          if (y + rowH > 268) { doc.addPage(); y = headerJob(20); }
          doc.setTextColor(25, 35, 30);
          doc.text(Fmt.tanggal(j.tanggal), L + 2, y);
          doc.text(jenLines, L + 27, y);
          doc.text(lokLines, L + 93, y);
          doc.text(Fmt.rupiah(j.nominal), R - 2, y, { align: 'right' });
          doc.setDrawColor(230, 236, 233); doc.line(L, y + rowH - 3.6, R, y + rowH - 3.6);
          y += rowH;
        });
        y = rowLine(y, `Jumlah ${d.jumlahJob} job`, Fmt.rupiah(d.total), true, [248, 250, 249]);
      }

      y += 3;
      if (y > 246) { doc.addPage(); y = 20; }
      doc.setFillColor(236, 253, 241); doc.setDrawColor(198, 239, 211);
      doc.roundedRect(L, y, R - L, 17, 2.5, 2.5, 'FD');
      doc.setFont('helvetica', 'bold'); doc.setFontSize(10); doc.setTextColor(20, 30, 25);
      doc.text('Jumlah diterima', L + 4, y + 6.5);
      doc.setFontSize(13); doc.setTextColor(21, 128, 61);
      doc.text(Fmt.rupiah(d.total), R - 4, y + 6.8, { align: 'right' });
      doc.setFont('helvetica', 'italic'); doc.setFontSize(8.5); doc.setTextColor(55, 70, 60);
      const terbilangText = Fmt.terbilang(d.total);
      doc.text(terbilangText.charAt(0).toUpperCase() + terbilangText.slice(1), L + 4, y + 12.5);
      y += 26;

      y = UI._pdfTtdDuaKolom(doc, L, R, y, {
        kiri: { label: 'Dibuat oleh,', sublabel: 'Accounting', info: acc },
        kanan: { label: 'Disetujui oleh,', sublabel: 'Owner', info: atasan },
      });

      if (y > 278) { doc.addPage(); y = 20; }
      doc.setFont('helvetica', 'normal'); doc.setFontSize(7.6); doc.setTextColor(110, 120, 115);
      doc.text('Slip ini dibuat otomatis oleh sistem dari pembayaran yang telah disetujui Owner dan diproses Accounting.', L, y + 3);
      doc.text(`Diunduh ${Fmt.tanggal(Fmt.hariIni())}`, R, y + 3, { align: 'right' });

      doc.save(baseName + '.pdf');
    },

    /** Unduh rekap pembayaran yang diterima pegawai sebagai PDF (dengan tanda tangan Owner) */
    downloadRekapPegawaiPdf(db, peg, list, tahun) {
      const labelTh = tahun ? `Tahun ${tahun}` : 'Semua Tahun';
      const baseName = `Rekap_Pembayaran_${peg.nip}_${tahun || 'Semua'}`;
      const atasan = UI.atasanPengajuan(db, list[0] && list[0].pengajuan);

      if (!window.jspdf || !window.jspdf.jsPDF) {
        const rowsHtml = list.map(({ pengajuan: p, detail: d }) => `<tr>
          <td>${Fmt.periode(p.periode)}</td><td>${UI.jenisPengajuan(p.jenis)}${p.jenis === 'freelance' ? ` (${d.jumlahJob} job)` : ''}</td>
          <td>${Fmt.tanggal(p.pembayaran.tanggal)}</td><td>${Fmt.esc(p.pembayaran.noBukti)}</td><td class="num">${Fmt.rupiah(d.total)}</td></tr>`).join('');
        const tot = list.reduce((s, x) => s + x.detail.total, 0);
        const body = `<div class="slip"><div class="slip-kop"><div><div class="fw-bold">${Fmt.esc(db.perusahaan.nama)}</div><div class="small text-muted">${Fmt.esc(db.perusahaan.alamat)}</div></div>
          <div class="text-end"><div class="fw-bold">REKAP PEMBAYARAN PEGAWAI</div><div class="small">${labelTh}</div></div></div>
          <div class="slip-info"><div><span class="small text-muted">Nama / NIP</span><div class="fw-bold">${Fmt.esc(peg.nama)} (${peg.nip})</div></div>
          <div><span class="small text-muted">${peg.status === 'freelance' ? 'Posisi' : 'Jabatan'}</span><div class="fw-bold">${Fmt.esc(peg.jabatan)}</div></div></div>
          <table><thead><tr><th>Periode</th><th>Jenis</th><th>Tgl Bayar</th><th>No. Bukti</th><th class="num">Diterima</th></tr></thead>
          <tbody>${rowsHtml}</tbody><tfoot><tr class="fw-bold"><td colspan="4">Total diterima (${list.length} pembayaran)</td><td class="num">${Fmt.rupiah(tot)}</td></tr></tfoot></table>
          ${UI.ttdHtml(db, list[0] && list[0].pengajuan)}</div>`;
        UI._downloadHtmlFallback(baseName + '.html', `Rekap Pembayaran ${peg.nama}`, body);
        return;
      }

      const { jsPDF } = window.jspdf;
      const doc = new jsPDF({ orientation: 'p', unit: 'mm', format: 'a4' });
      const L = 16;
      const R = 194;
      let y = 18;

      doc.setFont('helvetica', 'bold'); doc.setFontSize(13); doc.setTextColor(21, 128, 61);
      doc.text(UI._pdfTxt(db.perusahaan.nama), L, y);
      doc.setFontSize(11.5); doc.setTextColor(15, 23, 20);
      doc.text('REKAP PEMBAYARAN PEGAWAI', R, y, { align: 'right' });
      y += 5;
      doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5); doc.setTextColor(100, 115, 105);
      doc.text(UI._pdfTxt(db.perusahaan.alamat), L, y);
      doc.setTextColor(30, 41, 35);
      doc.text(labelTh, R, y, { align: 'right' });
      y += 4;
      doc.setDrawColor(21, 128, 61); doc.setLineWidth(0.7); doc.line(L, y, R, y);
      doc.setLineWidth(0.25); doc.line(L, y + 1.1, R, y + 1.1);
      y += 8;

      doc.setFont('helvetica', 'bold'); doc.setFontSize(9.5); doc.setTextColor(20, 30, 25);
      doc.text(UI._pdfTxt(`${peg.nama} (${peg.nip})`), L, y);
      doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5); doc.setTextColor(95, 110, 100);
      doc.text(UI._pdfTxt(`${peg.status === 'freelance' ? 'Posisi' : 'Jabatan'}: ${peg.jabatan} · Rekening: ${peg.bank || '-'} ${Fmt.rekening(peg.noRekening)}`), L, y + 4.5);
      y += 11;

      const header = (yy) => {
        doc.setFillColor(244, 248, 245);
        doc.rect(L, yy - 4.3, R - L, 6.8, 'F');
        doc.setFont('helvetica', 'bold'); doc.setFontSize(8); doc.setTextColor(75, 90, 82);
        doc.text('PERIODE', L + 2, yy);
        doc.text('JENIS', L + 34, yy);
        doc.text('TGL DIBAYAR', L + 84, yy);
        doc.text('NO. BUKTI', L + 111, yy);
        doc.text('JUMLAH', R - 2, yy, { align: 'right' });
        doc.setDrawColor(215, 224, 219); doc.line(L, yy + 2.5, R, yy + 2.5);
        return yy + 6.8;
      };
      y = header(y);
      list.forEach(({ pengajuan: p, detail: d }) => {
        doc.setFont('helvetica', 'normal'); doc.setFontSize(8.6);
        const jenisLines = doc.splitTextToSize(UI._pdfTxt(UI.jenisPengajuan(p.jenis) + (p.jenis === 'freelance' ? ` (${d.jumlahJob} job)` : '')), 47);
        const buktiLines = doc.splitTextToSize(UI._pdfTxt(p.pembayaran.noBukti || '-'), 30);
        const rowH = Math.max(jenisLines.length, buktiLines.length) * 4.2 + 2.6;
        if (y + rowH > 266) { doc.addPage(); y = header(20); }
        doc.setTextColor(25, 35, 30);
        doc.text(Fmt.periode(p.periode), L + 2, y);
        doc.text(jenisLines, L + 34, y);
        doc.text(Fmt.tanggal(p.pembayaran.tanggal), L + 84, y);
        doc.text(buktiLines, L + 111, y);
        doc.text(Fmt.rupiah(d.total), R - 2, y, { align: 'right' });
        doc.setDrawColor(230, 236, 233); doc.line(L, y + rowH - 3.6, R, y + rowH - 3.6);
        y += rowH;
      });

      const tot = list.reduce((s, x) => s + x.detail.total, 0);
      y += 2;
      if (y > 246) { doc.addPage(); y = 20; }
      doc.setFillColor(236, 253, 241); doc.setDrawColor(198, 239, 211);
      doc.roundedRect(L, y, R - L, 11, 2, 2, 'FD');
      doc.setFont('helvetica', 'bold'); doc.setFontSize(9.5); doc.setTextColor(20, 30, 25);
      doc.text(`Total diterima (${list.length} pembayaran)`, L + 4, y + 7);
      doc.setFontSize(11); doc.setTextColor(21, 128, 61);
      doc.text(Fmt.rupiah(tot), R - 4, y + 7, { align: 'right' });
      y += 20;

      y = UI._pdfTtd(doc, 160, y, atasan);
      if (y > 278) { doc.addPage(); y = 20; }
      doc.setFont('helvetica', 'normal'); doc.setFontSize(7.6); doc.setTextColor(110, 120, 115);
      doc.text(`Rekap Pembayaran Resmi · ${UI._pdfTxt(db.perusahaan.nama)}`, L, y + 3);
      doc.text(`Diunduh ${Fmt.tanggal(Fmt.hariIni())}`, R, y + 3, { align: 'right' });
      doc.save(baseName + '.pdf');
    },

    /** Unduh Buku Jurnal Umum sebagai dokumen PDF formal (TTD Accounting & Owner) */
    downloadJurnalPdf(db, list, periode) {
      const namaAkun = (k) => { const a = db.akun.find((x) => x.kode === k); return a ? a.nama : k; };
      const labelPeriode = periode ? 'Periode ' + Fmt.periode(periode) : 'Semua Periode';
      const baseName = periode ? `Jurnal_Umum_${periode}` : 'Jurnal_Umum_Semua_Periode';
      const td = list.reduce((s, j) => s + j.baris.reduce((a, b) => a + b.debit, 0), 0);
      const tk = list.reduce((s, j) => s + j.baris.reduce((a, b) => a + b.kredit, 0), 0);
      const accInfo = UI.infoTtd(db, 'accounting', null, Fmt.hariIni());
      const ownerInfo = UI.infoTtd(db, 'owner', null, Fmt.hariIni());

      if (!window.jspdf || !window.jspdf.jsPDF) {
        const rowsHtml = UI.jurnalRows(list);
        const body = `<div class="slip"><div class="slip-kop" style="display:block;text-align:center">
          <div class="fw-bold" style="font-size:16px">${Fmt.esc(db.perusahaan.nama).toUpperCase()}</div>
          <div class="small text-muted">${Fmt.esc(db.perusahaan.alamat)}</div>
          <div class="fw-bold" style="margin-top:8px;font-size:14px">JURNAL UMUM</div>
          <div class="small">${labelPeriode}</div></div>
          <table><thead><tr><th>Tanggal</th><th>No. Bukti</th><th>Keterangan</th><th>Akun</th><th class="num">Debit</th><th class="num">Kredit</th></tr></thead>
          <tbody>${rowsHtml}</tbody><tfoot><tr class="fw-bold"><td colspan="4">Total (${list.length} transaksi) · ${td === tk ? 'Seimbang' : 'Tidak seimbang'}</td>
          <td class="num">${Fmt.rupiah(td)}</td><td class="num">${Fmt.rupiah(tk)}</td></tr></tfoot></table>
          ${UI.ttdDuaKolomHtml({
            judulAtas: 'Mengetahui,',
            kiri: { label: 'Accounting', info: accInfo },
            kanan: { label: 'Menyetujui,', info: ownerInfo },
          })}</div>`;
        UI._downloadHtmlFallback(baseName + '.html', `Jurnal Umum ${labelPeriode}`, body);
        return;
      }

      const { jsPDF } = window.jspdf;
      const doc = new jsPDF({ orientation: 'p', unit: 'mm', format: 'a4' });
      const L = 14;
      const R = 196;
      let y = UI._pdfKopCenter(doc, db, 'JURNAL UMUM', labelPeriode, L, R);

      const drawHeader = (yy) => {
        doc.setFillColor(241, 245, 243);
        doc.rect(L, yy - 4.4, R - L, 7, 'F');
        doc.setDrawColor(148, 163, 153); doc.setLineWidth(0.35);
        doc.line(L, yy - 4.4, R, yy - 4.4);
        doc.line(L, yy + 2.6, R, yy + 2.6);
        doc.setFont('helvetica', 'bold'); doc.setFontSize(7.8); doc.setTextColor(45, 58, 50);
        doc.text('TANGGAL', L + 1.5, yy);
        doc.text('NO. BUKTI', L + 23, yy);
        doc.text('KETERANGAN', L + 49, yy);
        doc.text('AKUN', L + 89, yy);
        doc.text('DEBIT', R - 27, yy, { align: 'right' });
        doc.text('KREDIT', R - 1.5, yy, { align: 'right' });
        return yy + 6.8;
      };
      y = drawHeader(y);

      list.forEach((j) => {
        doc.setFont('helvetica', 'normal'); doc.setFontSize(8.1);
        const ketLines = doc.splitTextToSize(UI._pdfTxt(j.keterangan || '-'), 37);
        const buktiLines = doc.splitTextToSize(UI._pdfTxt(j.noBukti || '-'), 24);
        const barisInfo = j.baris.map((b) => {
          const indent = b.kredit ? 3.5 : 0;
          const akunLines = doc.splitTextToSize(UI._pdfTxt(`${b.akun}  ${namaAkun(b.akun)}`), 38 - indent);
          return { b, indent, akunLines, h: akunLines.length * 3.9 + 2 };
        });
        const akunTotalH = barisInfo.reduce((s, x) => s + x.h, 0);
        const leftH = Math.max(ketLines.length * 4.1, buktiLines.length * 4.1 + 3.8) + 2;
        const entryH = Math.max(akunTotalH, leftH) + 2;

        if (y + entryH > 266) {
          doc.addPage();
          y = drawHeader(18);
        }

        const startY = y;
        doc.setFont('helvetica', 'normal'); doc.setFontSize(8.1); doc.setTextColor(25, 35, 30);
        doc.text(Fmt.tanggal(j.tanggal), L + 1.5, startY);

        doc.setFont('helvetica', 'bold'); doc.setFontSize(8.1);
        doc.text(buktiLines, L + 23, startY);
        doc.setFont('helvetica', 'normal'); doc.setFontSize(7.3); doc.setTextColor(105, 115, 110);
        doc.text(j.id || '', L + 23, startY + buktiLines.length * 3.9 + 0.5);

        doc.setFont('helvetica', 'normal'); doc.setFontSize(8.1); doc.setTextColor(25, 35, 30);
        doc.text(ketLines, L + 49, startY);

        let curY = startY;
        barisInfo.forEach((item, idx) => {
          doc.setFont('helvetica', 'normal'); doc.setFontSize(8.1); doc.setTextColor(25, 35, 30);
          doc.text(item.akunLines, L + 89 + item.indent, curY);
          if (item.b.debit) doc.text(Fmt.rupiah(item.b.debit), R - 27, curY, { align: 'right' });
          if (item.b.kredit) doc.text(Fmt.rupiah(item.b.kredit), R - 1.5, curY, { align: 'right' });
          curY += item.h;
          if (idx < barisInfo.length - 1) {
            doc.setDrawColor(235, 239, 237); doc.setLineWidth(0.15);
            doc.line(L + 89, curY - 1.8, R, curY - 1.8);
          }
        });

        y = startY + entryH - 1;
        doc.setDrawColor(195, 206, 200); doc.setLineWidth(0.3);
        doc.line(L, y - 1.2, R, y - 1.2);
        y += 3.5;
      });

      if (y > 260) { doc.addPage(); y = 20; }
      doc.setFillColor(241, 245, 243);
      doc.rect(L, y - 4.4, R - L, 7.5, 'F');
      doc.setDrawColor(120, 136, 126); doc.setLineWidth(0.4);
      doc.line(L, y - 4.4, R, y - 4.4);
      doc.line(L, y + 3.1, R, y + 3.1);
      doc.setFont('helvetica', 'bold'); doc.setFontSize(8.3); doc.setTextColor(15, 23, 20);
      const totLabel = doc.splitTextToSize(`Total (${list.length} transaksi) · ${td === tk ? 'Seimbang' : 'Tidak seimbang'}`, 122)[0];
      doc.text(totLabel, L + 1.5, y + 0.5);
      doc.text(Fmt.rupiah(td), R - 27, y + 0.5, { align: 'right' });
      doc.text(Fmt.rupiah(tk), R - 1.5, y + 0.5, { align: 'right' });
      y += 14;

      y = UI._pdfTtdDuaKolom(doc, L, R, y, {
        judulAtas: 'Mengetahui,',
        kiri: { label: 'Accounting', info: accInfo },
        kanan: { label: 'Menyetujui,', info: ownerInfo },
      });

      if (y > 276) { doc.addPage(); y = 20; }
      doc.setFont('helvetica', 'normal'); doc.setFontSize(7.8); doc.setTextColor(110, 120, 115);
      doc.text(`Dokumen Jurnal Umum Resmi · ${UI._pdfTxt(db.perusahaan.nama)}`, L, y + 3);
      doc.text(`Diunduh ${Fmt.tanggal(Fmt.hariIni())}`, R, y + 3, { align: 'right' });

      doc.save(baseName + '.pdf');
    },

    /** Unduh Laporan Penggajian (Per Periode + Rekap, atau Per Pegawai) sebagai PDF formal */
    downloadLaporanPdf(db, opt) {
      const o = opt || {};
      const hanya = !!o.hanyaDibayar;
      const lolos = (st) => st && st !== 'draft' && st !== 'ditolak' && (!hanya || st === 'dibayar');
      const atasan = UI.atasanPengajuan(db, { disetujuiOleh: o.oleh, tanggalDisetujui: Fmt.hariIni() });
      const statusLabel = { draft: 'Draft', diajukan: 'Diajukan', disetujui: 'Disetujui', ditolak: 'Ditolak', dibayar: 'Dibayar' };

      if (!window.jspdf || !window.jspdf.jsPDF) {
        const title = o.tab === 'pegawai' ? `Laporan Penggajian Per Pegawai ${Fmt.periode(o.periodePegawai)}` : 'Laporan Penggajian Per Periode';
        const elTarget = document.getElementById(o.tab === 'pegawai' ? 'tabPegawai' : 'tabPeriode');
        const body = `<div class="slip">${elTarget ? elTarget.innerHTML : ''}${UI.ttdHtml(db, { disetujuiOleh: o.oleh, tanggalDisetujui: Fmt.hariIni() })}</div>`;
        UI._downloadHtmlFallback(`Laporan_Penggajian_${o.tab || 'periode'}.html`, title, body);
        return;
      }

      const { jsPDF } = window.jspdf;

      if (o.tab === 'pegawai') {
        const per = o.periodePegawai;
        const doc = new jsPDF({ orientation: 'l', unit: 'mm', format: 'a4' });
        const L = 14;
        const R = 283;
        const sub = `Periode ${Fmt.periode(per)}${hanya ? ' · Hanya yang sudah dibayar' : ''}`;
        let y = UI._pdfKopCenter(doc, db, 'LAPORAN PENGGAJIAN PER PEGAWAI', sub, L, R);

        const peng = db.pengajuan.filter((p) => p.periode === per && lolos(p.status))
          .sort((a, b) => (a.jenis === 'tetap' ? 0 : 1) - (b.jenis === 'tetap' ? 0 : 1));
        const rows = [];
        peng.forEach((p) => p.detail.forEach((d) => {
          const peg = db.pegawai.find((x) => x.id === d.pegawaiId) || { nama: d.pegawaiId, jabatan: '-', nip: '' };
          rows.push({
            peg, jenis: p.jenis, status: p.status,
            rincian: p.jenis === 'tetap' ? peg.jabatan : `${peg.jabatan} (${d.jumlahJob} job)`,
            bruto: p.jenis === 'tetap' ? d.bruto : d.total,
            lembur: d.lembur || 0,
            potongan: d.potonganKasbon || 0,
            diterima: d.total,
            bayar: p.pembayaran,
          });
        }));

        const drawHdr = (yy) => {
          doc.setFillColor(241, 245, 243);
          doc.rect(L, yy - 4.4, R - L, 7, 'F');
          doc.setDrawColor(148, 163, 153); doc.setLineWidth(0.35);
          doc.line(L, yy - 4.4, R, yy - 4.4);
          doc.line(L, yy + 2.6, R, yy + 2.6);
          doc.setFont('helvetica', 'bold'); doc.setFontSize(7.6); doc.setTextColor(45, 58, 50);
          doc.text('PEGAWAI', L + 1.5, yy);
          doc.text('STATUS', L + 50, yy);
          doc.text('RINCIAN', L + 70, yy);
          doc.text('BRUTO', L + 142, yy, { align: 'right' });
          doc.text('POTONGAN', L + 170, yy, { align: 'right' });
          doc.text('DITERIMA', L + 200, yy, { align: 'right' });
          doc.text('REKENING', L + 203, yy);
          doc.text('PEMBAYARAN', L + 237, yy);
          return yy + 6.8;
        };
        y = drawHdr(y);

        const sum = (list, k) => list.reduce((a, r) => a + r[k], 0);
        const drawPegRow = (r) => {
          doc.setFont('helvetica', 'normal'); doc.setFontSize(8);
          const namaL = doc.splitTextToSize(UI._pdfTxt(r.peg.nama), 46);
          const rincL = doc.splitTextToSize(UI._pdfTxt(r.rincian), 38);
          const rekL = doc.splitTextToSize(UI._pdfTxt(`${r.peg.bank || '-'} ${Fmt.rekening(r.peg.noRekening)}`), 32);
          const bayarStr = r.bayar ? `${Fmt.tanggal(r.bayar.tanggal)}\n${r.bayar.noBukti || '-'}` : (statusLabel[r.status] || r.status);
          const bayL = doc.splitTextToSize(UI._pdfTxt(bayarStr), 31);
          const brSub = r.lembur ? 1 : 0;
          const maxL = Math.max(namaL.length + (r.peg.nip ? 1 : 0), rincL.length, rekL.length, bayL.length, 1 + brSub);
          const rowH = maxL * 3.8 + 2.6;
          if (y + rowH > 192) { doc.addPage(); y = drawHdr(18); }

          doc.setFont('helvetica', 'bold'); doc.setTextColor(20, 30, 25);
          doc.text(namaL, L + 1.5, y);
          if (r.peg.nip) {
            doc.setFont('helvetica', 'normal'); doc.setFontSize(7.2); doc.setTextColor(100, 112, 105);
            doc.text(UI._pdfTxt(r.peg.nip), L + 1.5, y + namaL.length * 3.8);
          }
          doc.setFont('helvetica', 'normal'); doc.setFontSize(8); doc.setTextColor(25, 35, 30);
          doc.text(r.jenis === 'tetap' ? 'Tetap' : 'Freelance', L + 50, y);
          doc.text(rincL, L + 70, y);
          doc.text(Fmt.rupiah(r.bruto), L + 142, y, { align: 'right' });
          if (r.lembur) {
            doc.setFontSize(7); doc.setTextColor(100, 112, 105);
            doc.text(`lembur ${Fmt.rupiah(r.lembur)}`, L + 142, y + 3.8, { align: 'right' });
          }
          doc.setFontSize(8); doc.setTextColor(25, 35, 30);
          doc.text(r.potongan ? '-' + Fmt.rupiah(r.potongan) : '-', L + 170, y, { align: 'right' });
          doc.setFont('helvetica', 'bold');
          doc.text(Fmt.rupiah(r.diterima), L + 200, y, { align: 'right' });
          doc.setFont('helvetica', 'normal');
          doc.text(rekL, L + 203, y);
          doc.text(bayL, L + 237, y);
          doc.setDrawColor(230, 236, 233); doc.setLineWidth(0.2);
          doc.line(L, y + rowH - 3.4, R, y + rowH - 3.4);
          y += rowH;
        };

        const drawSumRow = (label, list, bg) => {
          if (y + 8 > 192) { doc.addPage(); y = drawHdr(18); }
          doc.setFillColor(bg[0], bg[1], bg[2]);
          doc.rect(L, y - 4.2, R - L, 6.8, 'F');
          doc.setFont('helvetica', 'bold'); doc.setFontSize(8.2); doc.setTextColor(17, 75, 39);
          doc.text(UI._pdfTxt(label), L + 1.5, y);
          doc.text(Fmt.rupiah(sum(list, 'bruto')), L + 142, y, { align: 'right' });
          const pTot = sum(list, 'potongan');
          doc.text(pTot ? '-' + Fmt.rupiah(pTot) : '-', L + 170, y, { align: 'right' });
          doc.text(Fmt.rupiah(sum(list, 'diterima')), L + 200, y, { align: 'right' });
          doc.setDrawColor(195, 206, 200); doc.line(L, y + 2.6, R, y + 2.6);
          y += 7.2;
        };

        if (!rows.length) {
          doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.setTextColor(110, 120, 115);
          doc.text('Belum ada data pada periode dan filter ini.', (L + R) / 2, y + 4, { align: 'center' });
          y += 12;
        } else {
          [['tetap', 'Pegawai Tetap'], ['freelance', 'Pegawai Freelance']].forEach(([jenis, label]) => {
            const subList = rows.filter((r) => r.jenis === jenis);
            if (!subList.length) return;
            subList.forEach(drawPegRow);
            drawSumRow(`Subtotal ${label} (${subList.length} orang)`, subList, [244, 248, 245]);
          });
          drawSumRow(`Total Keseluruhan (${rows.length} orang)`, rows, [236, 253, 241]);
        }

        y += 6;
        y = UI._pdfTtd(doc, 246, y, atasan);
        if (y > 196) { doc.addPage(); y = 18; }
        doc.setFont('helvetica', 'normal'); doc.setFontSize(7.6); doc.setTextColor(110, 120, 115);
        doc.text(`Laporan Penggajian Resmi · ${UI._pdfTxt(db.perusahaan.nama)}`, L, y + 2);
        doc.text(`Diunduh ${Fmt.tanggal(Fmt.hariIni())}`, R, y + 2, { align: 'right' });
        doc.save(`Laporan_Penggajian_Pegawai_${per || 'Periode'}.pdf`);
        return;
      }

      // Tab Per Periode + Rekap Rinci (A4 Portrait)
      const doc = new jsPDF({ orientation: 'p', unit: 'mm', format: 'a4' });
      const L = 14;
      const R = 196;
      const semuaPeriode = Array.from(new Set(
        (db.ringkasanHistoris || []).map((h) => h.periode).concat(db.pengajuan.map((p) => p.periode))
      )).sort().reverse();
      let y = UI._pdfKopCenter(doc, db, 'LAPORAN PENGGAJIAN PER PERIODE', hanya ? 'Hanya yang sudah dibayar' : 'Seluruh periode tercatat', L, R);

      const drawHdrPer = (yy) => {
        doc.setFillColor(241, 245, 243);
        doc.rect(L, yy - 4.4, R - L, 7, 'F');
        doc.setDrawColor(148, 163, 153); doc.setLineWidth(0.35);
        doc.line(L, yy - 4.4, R, yy - 4.4); doc.line(L, yy + 2.6, R, yy + 2.6);
        doc.setFont('helvetica', 'bold'); doc.setFontSize(7.8); doc.setTextColor(45, 58, 50);
        doc.text('PERIODE', L + 1.5, yy);
        doc.text('GAJI TETAP', L + 68, yy, { align: 'right' });
        doc.text('UPAH FREELANCE', L + 104, yy, { align: 'right' });
        doc.text('TOTAL', L + 138, yy, { align: 'right' });
        doc.text('KETERANGAN', L + 142, yy);
        return yy + 6.8;
      };
      y = drawHdrPer(y);

      let tt = 0;
      let tf = 0;
      semuaPeriode.forEach((per) => {
        const r = Store.ringkasanPeriode(db, per);
        const t = lolos(r.tetap.status) ? r.tetap.nilai : 0;
        const f = lolos(r.freelance.status) ? r.freelance.nilai : 0;
        tt += t; tf += f;
        let ket = r.historis ? 'Data historis' : '';
        if (!ket) {
          const stParts = [];
          if (t && r.tetap.status !== 'dibayar') stParts.push(`Tetap: ${statusLabel[r.tetap.status]}`);
          if (f && r.freelance.status !== 'dibayar') stParts.push(`Freelance: ${statusLabel[r.freelance.status]}`);
          ket = stParts.length ? stParts.join(', ') : (t + f > 0 ? 'Dibayar' : '-');
        }
        doc.setFont('helvetica', 'normal'); doc.setFontSize(8.2);
        const ketLines = doc.splitTextToSize(UI._pdfTxt(ket), 39);
        const rowH = ketLines.length * 4.1 + 2.5;
        if (y + rowH > 268) { doc.addPage(); y = drawHdrPer(18); }
        doc.setTextColor(25, 35, 30);
        doc.text(Fmt.periode(per), L + 1.5, y);
        doc.text(t ? Fmt.rupiah(t) : '-', L + 68, y, { align: 'right' });
        doc.text(f ? Fmt.rupiah(f) : '-', L + 104, y, { align: 'right' });
        doc.setFont('helvetica', 'bold');
        doc.text(Fmt.rupiah(t + f), L + 138, y, { align: 'right' });
        doc.setFont('helvetica', 'normal'); doc.setTextColor(80, 92, 85);
        doc.text(ketLines, L + 142, y);
        doc.setDrawColor(230, 236, 233); doc.setLineWidth(0.2);
        doc.line(L, y + rowH - 3.4, R, y + rowH - 3.4);
        y += rowH;
      });

      doc.setFillColor(241, 245, 243);
      doc.rect(L, y - 4.2, R - L, 7, 'F');
      doc.setDrawColor(120, 136, 126); doc.setLineWidth(0.4);
      doc.line(L, y - 4.2, R, y - 4.2); doc.line(L, y + 2.8, R, y + 2.8);
      doc.setFont('helvetica', 'bold'); doc.setFontSize(8.4); doc.setTextColor(15, 23, 20);
      doc.text(`Total (${semuaPeriode.length} periode)`, L + 1.5, y + 0.4);
      doc.text(Fmt.rupiah(tt), L + 68, y + 0.4, { align: 'right' });
      doc.text(Fmt.rupiah(tf), L + 104, y + 0.4, { align: 'right' });
      doc.text(Fmt.rupiah(tt + tf), L + 138, y + 0.4, { align: 'right' });
      y += 12;

      // Rekap Rinci Periode Terpilih (jika ada)
      const perR = o.periodeRekap;
      if (perR) {
        if (y > 165) { doc.addPage(); y = 20; }
        const grup = (jenis) => {
          const p = Store.pengajuanPeriode(db, jenis, perR);
          const ok = p && lolos(p.status);
          const det = ok ? p.detail : [];
          const bruto = det.reduce((s, d) => s + (jenis === 'tetap' ? d.bruto : d.total), 0);
          const potongan = det.reduce((s, d) => s + (d.potonganKasbon || 0), 0);
          const bersih = det.reduce((s, d) => s + d.total, 0);
          const komp = jenis === 'tetap' ? [['Gaji pokok', 'gajiPokok'], ['Tunjangan makan', 'tunjanganMakan'], ['Tunjangan transport', 'tunjanganTransport'], ['Lembur', 'lembur']]
            .map(([lbl, k]) => [lbl, det.reduce((s, d) => s + (d[k] || 0), 0)]) : [];
          return { p, ok, orang: det.length, komp, bruto, potongan, bersih };
        };
        const t = grup('tetap');
        const f = grup('freelance');
        const tot = { bruto: t.bruto + f.bruto, potongan: t.potongan + f.potongan, bersih: t.bersih + f.bersih };

        doc.setFont('helvetica', 'bold'); doc.setFontSize(10.5); doc.setTextColor(17, 75, 39);
        doc.text(`REKAP PENGGAJIAN · PERIODE ${Fmt.periode(perR).toUpperCase()}`, L, y);
        y += 5;

        const rRow = (lbl, val, bold, indent, bg) => {
          if (y > 268) { doc.addPage(); y = 20; }
          if (bg) { doc.setFillColor(bg[0], bg[1], bg[2]); doc.rect(L, y - 4, R - L, 6, 'F'); }
          doc.setFont('helvetica', bold ? 'bold' : 'normal'); doc.setFontSize(8.5);
          doc.setTextColor(indent ? 95 : 25, indent ? 108 : 35, indent ? 100 : 30);
          doc.text(UI._pdfTxt(lbl), L + 2 + (indent ? 4 : 0), y);
          if (val !== '') doc.text(UI._pdfTxt(val), R - 2, y, { align: 'right' });
          doc.setDrawColor(232, 237, 234); doc.setLineWidth(0.2); doc.line(L, y + 2, R, y + 2);
          y += 5.8;
        };

        const stInf = (g) => (!g.p ? 'Belum ada pengajuan' : !g.ok ? `${statusLabel[g.p.status]} (tidak dihitung)` : `${statusLabel[g.p.status]} · ${g.p.id}`);
        rRow(`A. Rekap Pegawai Tetap (${t.orang} orang) — ${stInf(t)}`, '', true, false, [244, 248, 245]);
        t.komp.forEach(([lbl, v]) => rRow(lbl, Fmt.rupiah(v), false, true));
        rRow('Gaji bruto', Fmt.rupiah(t.bruto), false, false);
        rRow('Total potongan', t.potongan ? '-' + Fmt.rupiah(t.potongan) : Fmt.rupiah(0), false, false);
        rRow('Gaji bersih', Fmt.rupiah(t.bersih), true, false);
        y += 2;
        rRow(`B. Rekap Pegawai Freelance (${f.orang} orang) — ${stInf(f)}`, '', true, false, [244, 248, 245]);
        rRow('Upah bruto', Fmt.rupiah(f.bruto), false, false);
        rRow('Total potongan', f.potongan ? '-' + Fmt.rupiah(f.potongan) : Fmt.rupiah(0), false, false);
        rRow('Upah bersih', Fmt.rupiah(f.bersih), true, false);
        y += 2;
        rRow('C. Total Keseluruhan', '', true, false, [236, 253, 241]);
        rRow('Total bruto', Fmt.rupiah(tot.bruto), false, false);
        rRow('Total potongan', tot.potongan ? '-' + Fmt.rupiah(tot.potongan) : Fmt.rupiah(0), false, false);
        rRow('Total bersih dibayarkan', Fmt.rupiah(tot.bersih), true, false, [236, 253, 241]);
        y += 6;
      }

      y = UI._pdfTtd(doc, 160, y, atasan);
      if (y > 276) { doc.addPage(); y = 20; }
      doc.setFont('helvetica', 'normal'); doc.setFontSize(7.6); doc.setTextColor(110, 120, 115);
      doc.text(`Laporan Penggajian Resmi · ${UI._pdfTxt(db.perusahaan.nama)}`, L, y + 3);
      doc.text(`Diunduh ${Fmt.tanggal(Fmt.hariIni())}`, R, y + 3, { align: 'right' });

      doc.save(`Laporan_Penggajian_Periode_${perR || 'Semua'}.pdf`);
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
                ${seimbang ? '' : '<span class="badge text-bg-danger mt-1">Tidak seimbang</span>'}</td>` : ''}
            <td class="${b.kredit ? 'ps-4' : ''}"><span class="text-muted small me-1">${b.akun}</span>${Fmt.esc(namaAkun(b.akun))}</td>
            <td class="num">${b.debit ? Fmt.rupiah(b.debit) : ''}</td>
            <td class="num">${b.kredit ? Fmt.rupiah(b.kredit) : ''}</td>
          </tr>`).join('');
      }).join('');
    },

    /** Render halaman Profil + Ubah Password untuk seluruh peran sesuai atribut ERD User */
    mountProfil(containerId, sesi) {
      const root = document.getElementById(containerId);
      if (!root || !sesi) return null;
      const db = Store.get();
      const p = Store.profilUser(db, sesi);
      if (!p) return null;
      const roleLabel = (window.Layout && Layout.ROLE_LABEL && Layout.ROLE_LABEL[p.role]) || p.role;
      const inisial = p.nama.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();
      const rek = p.noRekening ? `${p.bank ? p.bank + ' · ' : ''}${Fmt.rekening(p.noRekening)}` : '-';
      const statusBadge = p.aktif
        ? '<span class="badge bg-success-subtle text-success-emphasis border border-success-subtle">AKTIF</span>'
        : '<span class="badge text-bg-secondary">NONAKTIF</span>';
      const rows = [
        ['Username', Fmt.esc(p.username)],
        ['Nama', Fmt.esc(p.nama)],
        ['Jenis Pegawai', Fmt.esc(p.jenisPegawai + (p.jabatan ? ' · ' + p.jabatan : ''))],
        ['Status', statusBadge],
      ];
      if (p.pegawaiId) {
        rows.push(
          ['No. Telp', Fmt.esc(p.noTelp)],
          ['No. KTP', Fmt.esc(p.noKtp)],
          ['Alamat', Fmt.esc(p.alamat)],
          ['No. Rekening', Fmt.esc(rek)],
          ['Gaji Pokok', p.gajiPokok != null ? Fmt.rupiah(p.gajiPokok) : '-'],
          ['Tunjangan Makan', p.tunjanganMakan != null ? Fmt.rupiah(p.tunjanganMakan) : '-'],
          ['Tunjangan Transport', p.tunjanganTransport != null ? Fmt.rupiah(p.tunjanganTransport) : '-']
        );
      }

      const passField = (id, label, auto, hint) => `
        <div class="mb-3">
          <label class="form-label" for="${id}">${label}</label>
          <div class="input-group has-validation">
            <input class="form-control" id="${id}" type="password" maxlength="40" autocomplete="${auto}">
            <button class="btn btn-outline-secondary" type="button" data-toggle-pass="${id}" aria-label="Tampilkan password"><i class="bi bi-eye"></i></button>
            <div class="invalid-feedback" id="err-${id}"></div>
          </div>
          ${hint ? `<div class="form-text">${hint}</div>` : ''}
        </div>`;

      root.innerHTML = `
        <div class="row g-3 align-items-start">
          <div class="col-lg-6">
            <div class="card">
              <div class="card-header">Profil</div>
              <div class="card-body">
                <div class="d-flex align-items-center gap-3 pb-3 mb-2 border-bottom">
                  <div class="avatar-lg">${Fmt.esc(inisial)}</div>
                  <div>
                    <div class="fs-5 fw-bold lh-sm">${Fmt.esc(p.nama)}</div>
                    <div class="small text-muted">${Fmt.esc(roleLabel)}${p.nip ? ' · ' + Fmt.esc(p.nip) : ''}</div>
                  </div>
                </div>
                <div>${rows.map(([lbl, val]) => `<div class="profil-row"><div class="profil-lbl">${lbl}</div><div class="profil-val">${val}</div></div>`).join('')}</div>
                <div class="small text-muted mt-3">Perubahan data diri dilakukan oleh HRD / Owner.</div>
              </div>
            </div>
          </div>
          <div class="col-lg-6">
            <div class="card">
              <div class="card-header">Ubah password</div>
              <div class="card-body">
                <form id="formUbahPass" novalidate autocomplete="off">
                  ${passField('pPassLama', 'Password lama', 'current-password')}
                  ${passField('pPassBaru', 'Password baru', 'new-password', 'Minimal 4 karakter.')}
                  ${passField('pPassUlang', 'Ulangi password baru', 'new-password')}
                  <button type="submit" class="btn btn-primary">Simpan Password</button>
                </form>
              </div>
            </div>
          </div>
        </div>`;

      root.querySelectorAll('[data-toggle-pass]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const inp = document.getElementById(btn.dataset.togglePass);
          const show = inp.type === 'password';
          inp.type = show ? 'text' : 'password';
          btn.innerHTML = `<i class="bi bi-eye${show ? '-slash' : ''}"></i>`;
        });
      });

      ['pPassLama', 'pPassBaru', 'pPassUlang'].forEach((id) => {
        document.getElementById(id).addEventListener('input', () => {
          document.getElementById(id).classList.remove('is-invalid');
        });
      });

      document.getElementById('formUbahPass').addEventListener('submit', (e) => {
        e.preventDefault();
        const fLama = document.getElementById('pPassLama');
        const fBaru = document.getElementById('pPassBaru');
        const fUlang = document.getElementById('pPassUlang');
        [fLama, fBaru, fUlang].forEach((el) => el.classList.remove('is-invalid'));

        const curDb = Store.get();
        if (!fLama.value) {
          document.getElementById('err-pPassLama').textContent = 'Password lama wajib diisi.';
          fLama.classList.add('is-invalid'); fLama.focus(); return;
        }
        if (fBaru.value.length < 4) {
          document.getElementById('err-pPassBaru').textContent = 'Password baru minimal 4 karakter.';
          fBaru.classList.add('is-invalid'); fBaru.focus(); return;
        }
        if (fUlang.value !== fBaru.value) {
          document.getElementById('err-pPassUlang').textContent = 'Konfirmasi password baru tidak sama.';
          fUlang.classList.add('is-invalid'); fUlang.focus(); return;
        }
        const res = Store.ubahPassword(curDb, p.username, fLama.value, fBaru.value);
        if (!res.ok) {
          const target = res.field === 'baru' ? fBaru : fLama;
          document.getElementById(`err-${target.id}`).textContent = res.error;
          target.classList.add('is-invalid'); target.focus(); return;
        }
        Store.save(curDb);
        e.target.reset();
        root.querySelectorAll('[data-toggle-pass]').forEach((btn) => {
          document.getElementById(btn.dataset.togglePass).type = 'password';
          btn.innerHTML = '<i class="bi bi-eye"></i>';
        });
        UI.toast('Password berhasil diperbarui');
      });

      return root;
    },

    /** Kartu pilihan peran (dipakai di layar Pilih Peran setelah login dan modal Ganti Peran) */
    roleCardsHtml(roles, activeRole) {
      const L = window.Layout || {};
      const lbl = L.ROLE_LABEL || {};
      const desc = L.ROLE_DESC || {};
      const icon = L.ROLE_ICON || {};
      return roles.map((r) => {
        const aktif = r === activeRole;
        return `<button type="button" class="card role-card w-100 text-start p-3 mb-2${aktif ? ' border-primary bg-success-subtle' : ''}" data-pilih-role="${Fmt.esc(r)}">
          <div class="d-flex align-items-center gap-3">
            <div class="stat-icon ${aktif ? 'bg-primary text-white' : 'bg-success-subtle text-success-emphasis'}"><i class="bi bi-${Fmt.esc(icon[r] || 'person-badge')}"></i></div>
            <div class="flex-grow-1 min-w-0">
              <div class="fw-semibold d-flex align-items-center gap-2">${Fmt.esc(lbl[r] || r)}
                ${aktif ? '<span class="badge text-bg-primary">Aktif</span>' : ''}
              </div>
              <div class="small text-muted">${Fmt.esc(desc[r] || '')}</div>
            </div>
            <i class="bi bi-chevron-right text-muted"></i>
          </div>
        </button>`;
      }).join('');
    },

    /** Modal Ganti Peran di topbar untuk akun dengan lebih dari satu peran */
    modalGantiPeran(sesi, onPick) {
      const roles = (sesi && sesi.roles) || [];
      if (roles.length <= 1) return null;
      const el = ensure('gantiPeranModal', `
        <div class="modal fade" id="gantiPeranModal" tabindex="-1" aria-labelledby="gantiPeranTitle" aria-hidden="true">
          <div class="modal-dialog modal-dialog-centered"><div class="modal-content">
            <div class="modal-header">
              <h5 class="modal-title" id="gantiPeranTitle"><i class="bi bi-arrow-left-right me-2"></i>Ganti Peran</h5>
              <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Tutup"></button>
            </div>
            <div class="modal-body">
              <p class="small text-muted mb-3">Pilih peran yang ingin Anda gunakan sekarang:</p>
              <div id="gantiPeranList"></div>
            </div>
            <div class="modal-footer">
              <button type="button" class="btn btn-light" data-bs-dismiss="modal">Tutup</button>
            </div>
          </div></div>
        </div>`);

      el.querySelector('#gantiPeranList').innerHTML = UI.roleCardsHtml(roles, sesi.role);
      const modal = bootstrap.Modal.getOrCreateInstance(el);
      el.onclick = (e) => {
        const b = e.target.closest('[data-pilih-role]');
        if (!b) return;
        const r = b.dataset.pilihRole;
        modal.hide();
        if (r !== sesi.role && typeof onPick === 'function') onPick(r);
      };
      modal.show();
      return el;
    },
  };

  if (typeof document !== 'undefined' && document.addEventListener && !document._wmcSlipDelegated) {
    document._wmcSlipDelegated = true;
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-unduh-slip-pg]');
      if (!btn) return;
      const [pgId, pegId] = btn.dataset.unduhSlipPg.split('|');
      const db = Store.get();
      const p = db.pengajuan.find((x) => x.id === pgId);
      const d = p && p.detail.find((x) => x.pegawaiId === pegId);
      if (!p || !d) return;
      UI.downloadSlipPdf(db, p, d);
      const peg = db.pegawai.find((x) => x.id === pegId);
      UI.toast(`Slip ${peg ? peg.nama : pegId} (${Fmt.periode(p.periode)}) diunduh`);
    });
  }

  window.Fmt = Fmt;
  window.UI = UI;
})();
