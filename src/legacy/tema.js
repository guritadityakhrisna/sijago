// File: 02-versi-react-src/src/legacy/tema.js
// Efek tampilan: warna sidebar per menu, tema aksen per halaman, teks berjalan.

/* Sidebar: beri tiap menu warna aksennya sendiri (siklus palet energik) */
export function initSidebar() {
  var P = ['34,211,238', '139,92,246', '236,72,153', '251,191,36', '52,211,153', '59,130,246', '251,146,60', '244,63,94'];
  var items = document.querySelectorAll('.sidebar nav.menu > .menu-item');
  Array.prototype.forEach.call(items, function(el, i){
    var c = P[i % P.length];
    el.style.setProperty('--mcr', c);
    el.style.setProperty('--i', i);
    var nx = el.nextElementSibling;
    if(nx && nx.classList.contains('submenu')) nx.style.setProperty('--mcr', c);
  });
}

/* Tema halaman: tandai halaman aktif pada <html data-page="..."> agar warna aksen mengikuti halaman */
export function initTemaHalaman() {
  function aktif(){
    var pages = document.querySelectorAll('.content-page'), nama = '';
    for(var i = 0; i < pages.length; i++){
      if(pages[i].style.display !== 'none' && getComputedStyle(pages[i]).display !== 'none'){ nama = pages[i].id.replace(/^page/, '').toLowerCase(); break; }
    }
    if(nama && document.documentElement.getAttribute('data-page') !== nama) document.documentElement.setAttribute('data-page', nama);
  }
  window.__ptRefresh = aktif;
  if(typeof window.showPage === 'function'){
    var asli = window.showPage;
    window.showPage = function(){ var r = asli.apply(this, arguments); aktif(); return r; };
  }
  if(window.MutationObserver){
    var mo = new MutationObserver(aktif);
    Array.prototype.forEach.call(document.querySelectorAll('.content-page'), function(p){ mo.observe(p, { attributes: true, attributeFilter: ['style'] }); });
  }
  aktif();
}

export function initTeksBerjalan() {
  function isi(){
    var d = new Date(), el = document.getElementById('jalanTeks');
    if(el) el.textContent = ('⚡ Gurit’s Si Jago — Aplikasi Sistem Informasi Jurnal & Agenda Guru Online   •   📅 ' + d.toLocaleDateString('id-ID', { weekday:'long', day:'numeric', month:'long', year:'numeric' }) + '   •   🕒 ' + d.toLocaleTimeString('id-ID', { hour12:false }).replace(/\./g, ':') + ' WIB      •      ').repeat(4);
  }
  isi(); setInterval(isi, 1000);
}
