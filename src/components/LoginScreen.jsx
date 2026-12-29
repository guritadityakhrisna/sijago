// File: 02-versi-react-src/src/components/LoginScreen.jsx
// Layar login (#loginScreen).
// Markup ini dikonversi dari index.html versi 1 (class -> className, style -> objek, onclick -> onClick).
export default function LoginScreen() {
  return (
    <div id="loginScreen">
      <div className="login-card">
        <div className="login-brand">
          <div className="mark">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#0FBFB0"
              strokeWidth="1.6"
            >
              <path d="M9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3" />
              <rect x="7" y="7" width="10" height="10" rx="2" />
            </svg>
          </div>
          <div>
            <div className="name">Gurit's Si Jago</div>
            <div className="tag">{'Sistem Informasi Jurnal & Agenda Guru Online'}</div>
          </div>
        </div>
        <div className="login-title">Masuk</div>
        <div className="login-sub">Silakan login untuk membuka aplikasi.</div>
        <div className="login-error" id="loginError">
          Username atau password salah.
        </div>
        <form id="loginForm" autoComplete="off">
          <div className="login-field">
            <label>Username</label>
            <div className="wrap">
              <input type="text" id="loginUser" placeholder="Username" autoComplete="username" />
            </div>
          </div>
          <div className="login-field">
            <label>Password</label>
            <div className="wrap">
              <input
                type="password"
                id="loginPass"
                placeholder="Password"
                autoComplete="current-password"
              />{' '}
              <button type="button" className="togglepw" id="loginTogglePw" tabIndex="-1">
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                >
                  <path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
              </button>
            </div>
          </div>
          <label className="login-remember">
            <input type="checkbox" id="loginRemember" /> Ingat saya di perangkat ini
          </label>{' '}
          <button type="submit" className="login-btn">
            Masuk
          </button>
        </form>
        <div className="login-hint">
          Login tersimpan di perangkat ini saja.
          <br />
          Hubungi admin bila lupa username/password.
        </div>
      </div>
    </div>
  );
}
