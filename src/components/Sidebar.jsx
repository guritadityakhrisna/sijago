// File: 02-versi-react-src/src/components/Sidebar.jsx
// Sidebar menu navigasi (#sidebar).
// Markup ini dikonversi dari index.html versi 1 (class -> className, style -> objek, onclick -> onClick).
export default function Sidebar() {
  return (
    <aside className="sidebar" id="sidebar">
      <div style={{ margin: '14px 10px 0', flex: 'none' }}>
        <img
          alt="Elektronika Stigabaya"
          style={{ display: 'block', width: '100%', height: 'auto' }}
          src="assets/logo-stigabaya.png"
        />
      </div>
      <div className="brand">
        <div className="brand-mark">
          <svg viewBox="0 0 24 24" fill="none" stroke="#0FBFB0" strokeWidth="1.6">
            <path d="M9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3" />
            <rect x="7" y="7" width="10" height="10" rx="2" />
          </svg>
        </div>
        <div className="brand-text">
          <div className="name">Gurit's Si Jago</div>
          <div className="tag">
            Aplikasi <b>S</b>
            istem <b>I</b>
            nformasi <b>J</b>
            {'urnal &'} <b>A</b>
            genda <b>G</b>
            uru <b>O</b>
            nline
          </div>
        </div>
      </div>
      <div className="who">
        <div className="who-avatar" id="whoAvatar">
          GA
        </div>
        <div className="who-info">
          <div className="value" id="whoKelas">
            Gurit Aditya Khrisna
          </div>
          <div className="label" id="whoLabel">
            Guru Teknik Elektronika
          </div>
        </div>
      </div>
      <nav className="menu">
        <a className="menu-item active" href="#" data-page="dashboard">
          <svg
            className="ic"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <path d="M3 12l9-9 9 9M5 10v10h14V10" />
          </svg>
          Dashboard
        </a>{' '}
        <a className="menu-item" href="#" data-page="cptpatp">
          <svg
            className="ic"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <path d="M4 19V5a2 2 0 012-2h8l6 6v10a2 2 0 01-2 2H6a2 2 0 01-2-2z" />
            <path d="M14 3v6h6" />
            <path d="M8 12h8M8 16h5" />
          </svg>
          CP-TP-ATP
        </a>
        <div className="menu-item" id="protaProsemToggle">
          <svg
            className="ic"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <rect x="3" y="4" width="18" height="17" rx="2" />
            <path d="M3 9h18M8 2v4M16 2v4" />
            <path d="M6.5 13.5l3 3 6-6" />
          </svg>
          {'Prota & Prosem'}
          <svg
            className="chev"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M6 9l6 6 6-6" />
          </svg>
        </div>
        <div className="submenu" id="protaProsemSub">
          <a href="#" data-page="prota">
            Prota
          </a>{' '}
          <a href="#" data-page="prosem">
            Prosem
          </a>
        </div>
        <a className="menu-item" href="#" data-page="kehadiran">
          <svg
            className="ic"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <path d="M9 12l2 2 4-4" />
            <circle cx="12" cy="12" r="9" />
          </svg>
          Kehadiran
        </a>{' '}
        <a className="menu-item" href="#" data-page="jurnal">
          <svg
            className="ic"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <path d="M4 19V5a2 2 0 012-2h8l6 6v10a2 2 0 01-2 2H6a2 2 0 01-2-2z" />
            <path d="M14 3v6h6" />
            <path d="M8 13h8M8 17h5" />
          </svg>
          Jurnal Mengajar
        </a>
        <div className="menu-item" id="nilaiToggle">
          <svg
            className="ic"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <path d="M6 3h9l5 5v13H6z" />
            <path d="M9 12h6M9 16h6M9 8h2" />
          </svg>
          Nilai
          <svg
            className="chev"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M6 9l6 6 6-6" />
          </svg>
        </div>
        <div className="submenu" id="nilaiSub">
          <a href="#" data-page="sumatif">
            Sumatif
          </a>{' '}
          <a href="#" data-page="formatif">
            Formatif
          </a>{' '}
          <a href="#" data-page="nilaiakhir">
            Nilai Akhir
          </a>
        </div>
        <a className="menu-item" href="#" data-page="prakerin">
          <svg
            className="ic"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <rect x="3" y="7" width="18" height="13" rx="2" />
            <path d="M9 7V5a2 2 0 012-2h2a2 2 0 012 2v2M3 13h18" />
          </svg>
          Magang/Prakerin
        </a>{' '}
        <a className="menu-item" href="#" data-page="laporan">
          <svg
            className="ic"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <path d="M4 19V5a2 2 0 012-2h8l6 6v10a2 2 0 01-2 2H6a2 2 0 01-2-2z" />
            <path d="M14 3v6h6" />
          </svg>
          Laporan
        </a>{' '}
        <a className="menu-item" href="#" data-page="rpp">
          <svg
            className="ic"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <path d="M4 19.5A2.5 2.5 0 016.5 17H20" />
            <path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z" />
            <path d="M9 7h7M9 11h7" />
          </svg>
          RPP/ Modul Ajar
        </a>{' '}
        <a className="menu-item" href="#" data-page="bahanajar">
          <svg
            className="ic"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <rect x="3" y="4" width="18" height="14" rx="2" />
            <path d="M8 21h8M12 18v3" />
            <path d="M9.5 9l4 2.5-4 2.5z" />
          </svg>
          Bahan Ajar
        </a>{' '}
        <a className="menu-item" href="#" data-page="lkpd">
          <svg
            className="ic"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <path d="M4 19.5A2.5 2.5 0 016.5 17H20" />
            <path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z" />
            <path d="M9 7h7M9 11h7M9 15h4" />
          </svg>
          LKPD
        </a>{' '}
        <a className="menu-item" href="#" data-page="asesmen">
          <svg
            className="ic"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <path d="M9 12l2 2 4-4" />
            <circle cx="12" cy="12" r="9" />
          </svg>
          Assesmen dan Refleksi
        </a>{' '}
        <a className="menu-item" href="#" data-page="media">
          <svg
            className="ic"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <rect x="3" y="4" width="18" height="14" rx="2" />
            <path d="M8 21h8M12 18v3" />
            <path d="M9.5 9l4 2.5-4 2.5z" />
          </svg>
          Media Pembelajaran
        </a>{' '}
        <a className="menu-item" href="#" data-page="sintaks">
          <svg
            className="ic"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <path d="M9 6l6 6-6 6" />
            <path d="M4 6h1M4 12h1M4 18h1" />
          </svg>
          Sintaks Pembelajaran
        </a>{' '}
        <a className="menu-item" href="#" data-page="mendalam">
          <svg
            className="ic"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <circle cx="12" cy="12" r="9" />
            <path d="M12 7v5l3.5 2" />
          </svg>
          Pembelajaran Mendalam
        </a>{' '}
        <a className="menu-item" href="#" data-page="link">
          <svg
            className="ic"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <path d="M10 13a5 5 0 007.07 0l2.83-2.83a5 5 0 00-7.07-7.07l-1.5 1.5" />
            <path d="M14 11a5 5 0 00-7.07 0L4.1 13.83a5 5 0 007.07 7.07l1.5-1.5" />
          </svg>
          Link
        </a>{' '}
        <a className="menu-item" href="#" data-page="sistemberfikir">
          <svg
            className="ic"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <circle cx="12" cy="6" r="2.2" />
            <circle cx="6" cy="17" r="2.2" />
            <circle cx="18" cy="17" r="2.2" />
            <path d="M12 8.2v3M10.2 13.8L7.6 15.2M13.8 13.8l2.6 1.4" />
          </svg>
          Sistem Berfikir
        </a>
        <div className="menu-item" id="pengaturanToggle">
          <svg
            className="ic"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <circle cx="12" cy="12" r="3" />
            <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 11-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 11-2.83-2.83l.06-.06A1.65 1.65 0 004.6 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 112.83-2.83l.06.06A1.65 1.65 0 009 4.6a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 112.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z" />
          </svg>
          Pengaturan
          <svg
            className="chev"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M6 9l6 6 6-6" />
          </svg>
        </div>
        <div className="submenu" id="pengaturanSub">
          <a href="#" data-page="pengaturan" data-tab="siswa" className="active">
            Data Siswa
          </a>{' '}
          <a href="#" data-page="pengaturan" data-tab="master">
            Data Master
          </a>{' '}
          <a href="#" data-page="pengaturan" data-tab="kelas">
            {'Kelas & Wali Kelas'}
          </a>{' '}
          <a href="#" data-page="pengaturan" data-tab="akun">
            {'Akun & Login'}
          </a>{' '}
          <a href="#" data-page="backup">
            {'Backup & Tahun Ajaran'}
          </a>{' '}
          <a href="#" data-page="arsip">
            Arsip Tahun Pelajaran
          </a>
        </div>
        <a className="menu-item" href="#" data-page="profil">
          <svg
            className="ic"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <circle cx="12" cy="8" r="3.5" />
            <path d="M4.5 20a7.5 7.5 0 0115 0" />
          </svg>
          Profil
        </a>
      </nav>
      <div className="logout-wrap">
        <a className="logout" href="#" id="logoutBtn">
          <svg
            className="ic"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4" />
            <path d="M16 17l5-5-5-5M21 12H9" />
          </svg>
          Keluar
        </a>
      </div>
    </aside>
  );
}
