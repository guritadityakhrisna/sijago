// File: 02-versi-react-src/src/components/Topbar.jsx
// Bilah atas: pemilih semester dan profil pengguna.
// Markup ini dikonversi dari index.html versi 1 (class -> className, style -> objek, onclick -> onClick).
export default function Topbar() {
  return (
    <div className="topbar">
      <div className="menu-toggle" id="menuToggle">
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </div>
      <div className="jalan">
        <span id="jalanTeks" />
      </div>
      <div
        className="sem-switch"
        id="semSwitch"
        title="Semester aktif (data Ganjil & Genap tersimpan terpisah)"
      >
        <button type="button" data-sem="Ganjil">
          Ganjil
        </button>{' '}
        <button type="button" data-sem="Genap">
          Genap
        </button>
      </div>
      <div className="user-chip">
        <div className="av" id="chipAvatar">
          GA
        </div>
        <span id="chipName">Gurit Aditya Khrisna</span>
      </div>
    </div>
  );
}
