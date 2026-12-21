/**
 * Layout — sidebar & topbar per peran, cek sesi login simulasi.
 * Pakai di tiap halaman: Layout.init({ role:'accounting', active:'job-freelance', title:'Pencatatan Job Freelance' })
 * Semua halaman berada di pages/<role>/<file>.html (kedalaman 2).
 */
(function () {
  const SESSION_KEY = 'wmc_proto_session';

  const ROLE_LABEL = { owner: 'Owner', hrd: 'HRD', accounting: 'Accounting', pegawai: 'Pegawai' };
  const ROLE_DESC = {
    owner: 'Kelola user, tarif, persetujuan pembayaran & laporan',
    hrd: 'Kelola data pegawai, komponen gaji tetap & absensi',
    accounting: 'Catat job, hitung gaji, ajukan, bayar & lihat jurnal',
    pegawai: 'Lihat riwayat pembayaran & unduh slip gaji pribadi',
  };
  const ROLE_ICON = { owner: 'shield-check', hrd: 'people', accounting: 'calculator', pegawai: 'person-badge' };

  // [file tanpa .html, label, ikon bootstrap-icons, (opsional) judul grup]
  const MENUS = {
    owner: [
      ['dashboard', 'Dashboard', 'speedometer2'],
      ['persetujuan', 'Persetujuan Pembayaran', 'patch-check', 'Penggajian'],
      ['tarif', 'Jenis Pekerjaan & Tarif', 'tags', 'Data Master'],
      ['user', 'Data User', 'person-gear'],
      ['jurnal', 'Jurnal Umum', 'journal-text', 'Laporan'],
      ['laporan', 'Laporan Penggajian', 'file-earmark-bar-graph'],
      ['profil', 'Profil', 'person-circle', 'Akun'],
    ],
    hrd: [
      ['dashboard', 'Dashboard', 'speedometer2'],
      ['pegawai', 'Data Pegawai', 'people', 'Data Master'],
      ['komponen-gaji', 'Komponen Gaji Tetap', 'cash-stack'],
      ['absensi', 'Data Absensi', 'calendar-check'],
      ['profil', 'Profil', 'person-circle', 'Akun'],
    ],
    accounting: [
      ['dashboard', 'Dashboard', 'speedometer2'],
      ['job-freelance', 'Pencatatan Job Freelance', 'clipboard-plus', 'Transaksi'],
      ['gaji-tetap', 'Gaji Pegawai Tetap', 'person-badge'],
      ['rekap-freelance', 'Rekap Upah Freelance', 'collection'],
      ['pengajuan', 'Status Pengajuan', 'send-check'],
      ['pembayaran', 'Pembayaran', 'wallet2'],
      ['jurnal', 'Jurnal Umum', 'journal-text', 'Laporan'],
      ['profil', 'Profil', 'person-circle', 'Akun'],
    ],
    pegawai: [
      ['dashboard', 'Beranda', 'house'],
      ['riwayat', 'Riwayat & Slip Pembayaran', 'receipt'],
      ['profil', 'Profil', 'person-circle', 'Akun'],
    ],
  };

  const Layout = {
    ROLE_LABEL, ROLE_DESC, ROLE_ICON, MENUS,

    session() {
      try { return JSON.parse(localStorage.getItem(SESSION_KEY)); } catch (e) { return null; }
    },
    login(user, activeRole) {
      const sesi = Object.assign({}, user);
      delete sesi.password;
      sesi.primaryRole = user.primaryRole || user.role;
      sesi.role = activeRole || user.role;
      localStorage.setItem(SESSION_KEY, JSON.stringify(sesi));
    },
    switchRole(targetRole) {
      const sesi = Layout.session();
      if (!sesi) { Layout.logout(); return; }
      const db = Store.get();
      const akun = db.users.find((u) => u.username === sesi.username);
      if (!akun || !akun.aktif) { Layout.logout(); return; }
      const roles = Store.rolesUser(db, akun);
      if (!roles.includes(targetRole)) return;
      Layout.login(akun, targetRole);
      location.href = `../${targetRole}/dashboard.html`;
    },
    logout() {
      localStorage.removeItem(SESSION_KEY);
      location.href = '../../index.html';
    },

    init(opt) {
      const sesi = Layout.session();
      if (!sesi) { location.href = '../../index.html'; return; }
      // Sesi mengikuti data user terbaru: akun yang dinonaktifkan/hilang harus login ulang
      const db = Store.get();
      const akun = db.users.find((u) => u.username === sesi.username);
      if (!akun || !akun.aktif) { Layout.logout(); return; }
      if (akun.role === 'pegawai') {
        const peg = db.pegawai.find((p) => p.id === akun.pegawaiId);
        if (!peg || !peg.aktif) { Layout.logout(); return; }
      }
      const roles = Store.rolesUser(db, akun);
      const activeRole = roles.includes(sesi.role) ? sesi.role : akun.role;
      const s = Object.assign({}, akun, {
        nama: Store.namaUser(db, akun),
        primaryRole: akun.role,
        role: activeRole,
        roles,
      });
      delete s.password;
      Layout.login(s, activeRole);
      if (s.role !== opt.role) { location.href = `../${s.role}/dashboard.html`; return; }

      document.title = `${opt.title} · SI Penggajian WMC`;

      // Sidebar
      let menuHtml = '';
      MENUS[opt.role].forEach(([file, label, icon, group]) => {
        if (group) menuHtml += `<div class="menu-group">${group}</div>`;
        const act = file === opt.active ? ' active' : '';
        menuHtml += `<a class="menu-link${act}" href="../${opt.role}/${file}.html"${act ? ' aria-current="page"' : ''}>
          <i class="bi bi-${icon}"></i><span>${label}</span></a>`;
      });
      const brand = `
        <div class="brand">
          <div class="logo-tile"><img src="../../assets/images/logo.jpeg" alt="Logo Wira Medical Care"></div>        </div>`;
      const sidebar = document.getElementById('sidebar');
      sidebar.className = 'app-sidebar offcanvas-lg offcanvas-start';
      sidebar.tabIndex = -1;
      sidebar.innerHTML = `
        <div class="offcanvas-header d-lg-none">${brand}
          <button type="button" class="btn-close" data-bs-dismiss="offcanvas" data-bs-target="#sidebar" aria-label="Tutup"></button></div>
        <div class="d-none d-lg-block">${brand}</div>
        <nav class="menu">${menuHtml}</nav>`;

      // Topbar
      const top = document.getElementById('topbar');
      top.className = 'app-topbar';
      top.innerHTML = `
        <button class="btn btn-light d-lg-none me-2" data-bs-toggle="offcanvas" data-bs-target="#sidebar" aria-label="Menu"><i class="bi bi-list"></i></button>
        <h1 class="page-title">${opt.title}</h1>
        <span class="badge text-bg-light border ms-3 d-none d-md-inline"><i class="bi bi-calendar3 me-1"></i>Periode aktif: ${Fmt.periode(db.periodeAktif)}</span>
        <div class="ms-auto d-flex align-items-center gap-2">
          <div class="dropdown" id="notifWrap">
            <button class="btn btn-notif" id="btnNotif" type="button" data-bs-toggle="dropdown" data-bs-auto-close="outside" aria-expanded="false" aria-label="Notifikasi">
              <i class="bi bi-bell"></i>
              <span class="notif-badge d-none" id="notifBadge">0</span>
            </button>
            <div class="dropdown-menu dropdown-menu-end notif-dropdown" aria-labelledby="btnNotif">
              <div class="notif-head">
                <span class="fw-semibold">Notifikasi</span>
                <button type="button" class="btn btn-link btn-sm p-0 text-decoration-none" id="btnNotifBacaSemua">Tandai semua dibaca</button>
              </div>
              <div class="notif-list" id="notifList"></div>
              <button type="button" class="notif-foot" id="btnNotifSemua">Lihat semua notifikasi <i class="bi bi-arrow-right ms-1"></i></button>
            </div>
          </div>
          <div class="dropdown">
            <button class="btn btn-light dropdown-toggle d-flex align-items-center gap-2" data-bs-toggle="dropdown">
              <span class="avatar">${s.nama.split(' ').map((w) => w[0]).slice(0, 2).join('')}</span>
              <span class="text-start d-none d-sm-block lh-sm"><span class="d-block fw-semibold small">${Fmt.esc(s.nama)}</span>
              <span class="d-block text-muted" style="font-size:.75rem">${ROLE_LABEL[s.role]}</span></span>
            </button>
            <ul class="dropdown-menu dropdown-menu-end">
              <li><a class="dropdown-item" href="../${s.role}/profil.html"><i class="bi bi-person-circle me-2"></i>Profil</a></li>
              ${s.role === 'owner' || s.role === 'accounting' ? `<li><button class="dropdown-item" id="btnTtdPeran"><i class="bi bi-pen me-2"></i>Tanda Tangan ${ROLE_LABEL[s.role]}</button></li>` : ''}
              ${roles.length > 1 ? `<li><button class="dropdown-item" id="btnGantiPeran"><i class="bi bi-arrow-left-right me-2"></i>Ganti Peran</button></li>` : ''}
              <li><hr class="dropdown-divider"></li>
              <li><button class="dropdown-item" id="btnLogout"><i class="bi bi-box-arrow-right me-2"></i>Keluar</button></li>
            </ul>
          </div>
        </div>`;

      const renderNotif = () => {
        const curDb = Store.get();
        const semua = Store.notifikasiUser(curDb, s);
        const unread = semua.filter((n) => !n.dibaca).length;
        const badge = document.getElementById('notifBadge');
        badge.textContent = unread > 99 ? '99+' : unread;
        badge.classList.toggle('d-none', !unread);
        document.getElementById('btnNotifBacaSemua').classList.toggle('d-none', !unread);

        const top5 = semua.slice(0, 5);
        document.getElementById('notifList').innerHTML = top5.length ? top5.map((n) => `
          <a href="${Fmt.esc(n.href)}" class="notif-item${n.dibaca ? '' : ' belum'}" data-notif-id="${n.id}">
            <div class="notif-icon bg-${n.warna}-subtle text-${n.warna}-emphasis"><i class="bi bi-${Fmt.esc(n.ikon)}"></i></div>
            <div class="flex-grow-1 min-w-0">
              <div class="fw-semibold small">${Fmt.esc(n.judul)}</div>
              <div class="small text-muted">${Fmt.esc(n.pesan)}</div>
              <div class="text-muted mt-1" style="font-size:.74rem">${Fmt.waktuRelatif(n.dibuatPada)}</div>
            </div>
            ${n.dibaca ? '' : '<span class="notif-dot" aria-label="Belum dibaca"></span>'}
          </a>`).join('')
          : '<div class="text-center text-muted small py-4"><i class="bi bi-bell-slash me-1"></i>Belum ada notifikasi</div>';
      };

      document.getElementById('notifList').addEventListener('click', (e) => {
        const a = e.target.closest('[data-notif-id]');
        if (!a) return;
        const curDb = Store.get();
        Store.bacaNotif(curDb, a.dataset.notifId, s);
        Store.save(curDb);
        renderNotif();
      });
      document.getElementById('btnNotifBacaSemua').addEventListener('click', () => {
        const curDb = Store.get();
        Store.bacaSemuaNotif(curDb, s);
        Store.save(curDb);
        renderNotif();
      });
      document.getElementById('btnNotifSemua').addEventListener('click', () => {
        const dd = bootstrap.Dropdown.getInstance(document.getElementById('btnNotif'));
        if (dd) dd.hide();
        UI.modalNotifikasi(s);
      });
      window.addEventListener('wmc:notif-updated', renderNotif);
      renderNotif();

      const btnTtd = document.getElementById('btnTtdPeran');
      if (btnTtd) btnTtd.addEventListener('click', () => UI.modalTtd(s.role));
      const btnGanti = document.getElementById('btnGantiPeran');
      if (btnGanti) btnGanti.addEventListener('click', () => UI.modalGantiPeran(s, Layout.switchRole));
      document.getElementById('btnLogout').addEventListener('click', Layout.logout);
      return s;
    },
  };

  window.Layout = Layout;
})();
