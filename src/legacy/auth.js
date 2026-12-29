// File: 02-versi-react-src/src/legacy/auth.js
// Login & manajemen akun (disimpan di perangkat).

import { startWelcomeVoice } from './dashboard.js';

// Fungsi ditempelkan ke window agar atribut inline (onclick="...") di HTML tetap bekerja.
Object.assign(window, {
  gmGetAuth, gmShowApp, gmShowLogin, gmShowAkunMsg
});

// ===== Login sederhana (client-side) =====
// Kredensial default disimpan di localStorage. Ganti nilai default di bawah ini
// sekali dari console browser bila mau, atau langsung edit angka di sini sebelum dipakai:
//   localStorage.setItem('gm_auth', JSON.stringify({username:'usernamebaru', password:'passwordbaru'}))
export const GM_DEFAULT_AUTH = { username: 'admin', password: 'admin123' };

export function gmGetAuth(){
  try {
    const saved = JSON.parse(localStorage.getItem('gm_auth') || 'null');
    if(saved && saved.username && saved.password) return saved;
  } catch(e) {}
  return GM_DEFAULT_AUTH;
}

export function gmShowApp(){
  document.getElementById('loginScreen').classList.add('hidden');
  document.getElementById('appRoot').style.display = '';
}

export function gmShowLogin(){
  document.getElementById('appRoot').style.display = 'none';
  document.getElementById('loginScreen').classList.remove('hidden');
  const u = document.getElementById('loginUser');
  if(u) u.focus();
}

(function gmInitAuth(){
  const remembered = localStorage.getItem('gm_session') === 'ok';
  const active = sessionStorage.getItem('gm_session') === 'ok';
  if(remembered || active){ gmShowApp(); } else { gmShowLogin(); }
})();

document.getElementById('loginForm').addEventListener('submit', function(e){
  e.preventDefault();
  const auth = gmGetAuth();
  const u = document.getElementById('loginUser').value.trim();
  const p = document.getElementById('loginPass').value;
  const remember = document.getElementById('loginRemember').checked;
  const errEl = document.getElementById('loginError');

  if(u === auth.username && p === auth.password){
    errEl.classList.remove('show');
    sessionStorage.setItem('gm_session', 'ok');
    if(remember) localStorage.setItem('gm_session', 'ok');
    else localStorage.removeItem('gm_session');
    document.getElementById('loginPass').value = '';
    gmShowApp();
    startWelcomeVoice();
  } else {
    errEl.classList.add('show');
  }
});

document.getElementById('loginTogglePw').addEventListener('click', function(){
  const pw = document.getElementById('loginPass');
  pw.type = pw.type === 'password' ? 'text' : 'password';
});

document.getElementById('logoutBtn').addEventListener('click', function(e){
  e.preventDefault();
  sessionStorage.removeItem('gm_session');
  localStorage.removeItem('gm_session');
  document.getElementById('loginUser').value = '';
  document.getElementById('loginPass').value = '';
  gmShowLogin();
});

export function gmShowAkunMsg(msg){
  const errEl = document.getElementById('akunError');
  const okEl = document.getElementById('akunSuccess');
  okEl.style.display = 'none';
  if(msg){ errEl.textContent = msg; errEl.style.display = 'block'; }
  else errEl.style.display = 'none';
}

document.getElementById('btnSaveAkun').addEventListener('click', function(){
  const auth = gmGetAuth();
  const passLama = document.getElementById('akunPassLama').value;
  const userBaru = document.getElementById('akunUserBaru').value.trim();
  const passBaru = document.getElementById('akunPassBaru').value;
  const passBaruUlang = document.getElementById('akunPassBaruUlang').value;

  if(!passLama){ gmShowAkunMsg('Password saat ini wajib diisi untuk konfirmasi.'); return; }
  if(passLama !== auth.password){ gmShowAkunMsg('Password saat ini salah.'); return; }
  if(!userBaru && !passBaru){ gmShowAkunMsg('Isi username baru dan/atau password baru terlebih dahulu.'); return; }
  if(passBaru && passBaru !== passBaruUlang){ gmShowAkunMsg('Konfirmasi password baru tidak cocok.'); return; }
  if(passBaru && passBaru.length < 4){ gmShowAkunMsg('Password baru minimal 4 karakter.'); return; }

  const newAuth = {
    username: userBaru || auth.username,
    password: passBaru || auth.password
  };
  localStorage.setItem('gm_auth', JSON.stringify(newAuth));

  gmShowAkunMsg(null);
  document.getElementById('akunSuccess').style.display = 'block';
  document.getElementById('akunPassLama').value = '';
  document.getElementById('akunUserBaru').value = '';
  document.getElementById('akunPassBaru').value = '';
  document.getElementById('akunPassBaruUlang').value = '';
  setTimeout(() => { document.getElementById('akunSuccess').style.display = 'none'; }, 3500);
});

// Konstanta modul juga ditempelkan ke window (agar bisa diperiksa lewat console, sama seperti skrip asli).
Object.assign(window, {
  GM_DEFAULT_AUTH
});
