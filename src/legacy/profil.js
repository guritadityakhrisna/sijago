// File: 02-versi-react-src/src/legacy/profil.js
// Galeri Sertifikat & Poster di halaman Profil (upload, pratinjau PDF, lightbox).

import { sb } from './supabase.js';

/* ============================================================
   Profil: galeri Sertifikat & Poster (upload -> isi langsung tampil penuh)
   Gambar tampil besar; PDF dirender per halaman (pdf.js) sehingga isinya terbaca.
   Penyimpanan: Supabase (tabel profil_galeri), cadangan IndexedDB
   ============================================================ */
export function initProfil() {
  'use strict';
  var TB = 'profil_galeri', JENIS = ['sertifikat', 'poster'];
  var PDF_JS = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
  var PDF_WORKER = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
  var PDF_FONTS = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/standard_fonts/';   // font standar untuk PDF tanpa font tertanam
  var PDF_CMAPS = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/cmaps/';
  var PDF_INLINE = 12;     // halaman PDF yang langsung dirender di halaman (sisanya via tombol)
  var SQL =
"create table if not exists public.profil_galeri (\n" +
"  id bigint generated always as identity primary key,\n" +
"  local_id bigint,\n" +
"  jenis text not null check (jenis in ('sertifikat','poster')),\n" +
"  judul text not null,\n" +
"  filename text,\n" +
"  filetype text,\n" +
"  size integer default 0,\n" +
"  data_url text not null,\n" +
"  tanggal date default current_date,\n" +
"  created_at timestamptz default now()\n" +
");\n" +
"create index if not exists profil_galeri_jenis_idx on public.profil_galeri (jenis, id desc);\n\n" +
"alter table public.profil_galeri enable row level security;\n" +
"drop policy if exists \"profil_galeri_all\" on public.profil_galeri;\n" +
"create policy \"profil_galeri_all\" on public.profil_galeri\n" +
"  for all to anon, authenticated using (true) with check (true);\n\n" +
"notify pgrst, 'reload schema';";

  var items = [], uid = 0, serverOk = false, loaded = false, lbList = [], lbIdx = 0, lbUrl = null;
  var mode = 'besar';
  try{ mode = localStorage.getItem('gm_pg_view') === 'kotak' ? 'kotak' : 'besar'; }catch(e){}
  function $(id){ return document.getElementById(id); }
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
  function fmtSize(n){ return n > 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB'; }
  function fmtTgl(t){ try{ return new Date(t + (String(t).length <= 10 ? 'T00:00:00' : '')).toLocaleDateString('id-ID', { day:'numeric', month:'short', year:'numeric' }); }catch(e){ return t || ''; } }
  function msg(j, t, err){ var el = $('pgMsg_' + j); if(!el) return; el.style.color = err ? '#dc2626' : 'var(--green)'; el.textContent = t; if(t){ clearTimeout(el._t); el._t = setTimeout(function(){ el.textContent = ''; }, 4500); } }
  function isPdf(it){ return /pdf/i.test(it.filetype || '') || /\.pdf$/i.test(it.filename || ''); }
  function judulDari(nama){ return String(nama || 'Tanpa judul').replace(/\.[a-z0-9]+$/i, '').replace(/[_-]+/g, ' ').trim() || 'Tanpa judul'; }
  function isMissing(e){ return /PGRST205|42P01|Could not find the table|does not exist|schema cache/i.test(((e && e.message) || '') + ' ' + ((e && e.code) || '')); }

  /* ---------- IndexedDB cadangan lokal ---------- */
  var DBN = 'sijago_galeri', ST = 'items';
  function openDb(){
    return new Promise(function(res, rej){
      if(!window.indexedDB){ rej(new Error('IndexedDB tidak tersedia')); return; }
      var r = indexedDB.open(DBN, 1);
      r.onupgradeneeded = function(){ r.result.createObjectStore(ST, { keyPath: 'localId' }); };
      r.onsuccess = function(){ res(r.result); }; r.onerror = function(){ rej(r.error); };
    });
  }
  function tx(m, fn){
    return openDb().then(function(db){ return new Promise(function(res, rej){
      var t = db.transaction(ST, m), rq = fn(t.objectStore(ST));
      t.oncomplete = function(){ res(rq ? rq.result : undefined); }; t.onerror = t.onabort = function(){ rej(t.error); };
    }); });
  }
  function lAll(){ return tx('readonly', function(s){ return s.getAll(); }).catch(function(){ return []; }); }
  function lPut(o){ return tx('readwrite', function(s){ return s.put(o); }); }
  function lDel(id){ return tx('readwrite', function(s){ return s.delete(id); }); }

  /* ---------- kompres gambar ---------- */
  function compress(dataUrl){
    return new Promise(function(res){
      var img = new Image(), done = false;
      var t = setTimeout(function(){ if(!done){ done = true; res(dataUrl); } }, 6000);
      img.onload = function(){
        if(done) return; done = true; clearTimeout(t);
        try{
          var w = img.naturalWidth || img.width, h = img.naturalHeight || img.height, sc = Math.min(1, 1800 / Math.max(w, h));
          if(sc === 1 && dataUrl.length < 700000){ res(dataUrl); return; }
          var c = document.createElement('canvas'); c.width = Math.round(w * sc); c.height = Math.round(h * sc);
          var ctx = c.getContext && c.getContext('2d'); if(!ctx){ res(dataUrl); return; }
          ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height); ctx.drawImage(img, 0, 0, c.width, c.height);
          var out = c.toDataURL('image/jpeg', 0.86); res(out.length < dataUrl.length ? out : dataUrl);
        }catch(e){ res(dataUrl); }
      };
      img.onerror = function(){ if(!done){ done = true; clearTimeout(t); res(dataUrl); } };
      img.src = dataUrl;
    });
  }
  function readFile(f){
    return new Promise(function(res, rej){ var r = new FileReader(); r.onload = function(){ res(r.result); }; r.onerror = function(){ rej(new Error('Gagal membaca file')); }; r.readAsDataURL(f); });
  }

  /* ---------- PDF -> gambar halaman (pdf.js) ---------- */
  function pdfLib(){
    if(window.pdfjsLib) return Promise.resolve(window.pdfjsLib);
    if(pdfLib._p) return pdfLib._p;
    pdfLib._p = new Promise(function(res, rej){
      var s = document.createElement('script'); s.src = PDF_JS;
      s.onload = function(){
        if(!window.pdfjsLib){ pdfLib._p = null; rej(new Error('pdf.js tidak tersedia')); return; }
        window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDF_WORKER; res(window.pdfjsLib);
      };
      s.onerror = function(){ pdfLib._p = null; rej(new Error('pdf.js gagal dimuat (periksa koneksi internet)')); };
      document.head.appendChild(s);
    });
    return pdfLib._p;
  }
  function bytesOf(url){
    var b = atob(url.split(',')[1]), u = new Uint8Array(b.length);
    for(var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i);
    return u;
  }
  function need(it, limit){
    if(it.pdfErr || !it.dataUrl) return false;
    var have = (it.pages || []).filter(Boolean).length;
    return have < Math.min(it.pageCount || limit, limit);
  }
  function ensurePages(it, limit){
    it.want = Math.max(it.want || 0, limit);
    if(it._pp) return it._pp;
    it._pp = ensureUrl(it).then(function(url){
      return pdfLib().then(function(lib){ return lib.getDocument({ data: bytesOf(url), standardFontDataUrl: PDF_FONTS, cMapUrl: PDF_CMAPS, cMapPacked: true }).promise; });
    }).then(function(pdf){
      it.pageCount = pdf.numPages; it.pages = it.pages || [];
      function step(p){
        if(p > Math.min(pdf.numPages, it.want)) return;
        if(it.pages[p - 1]) return step(p + 1);
        return pdf.getPage(p).then(function(page){
          var v0 = page.getViewport({ scale: 1 }), sc = Math.min(2.2, 1500 / v0.width), vp = page.getViewport({ scale: sc });
          var c = document.createElement('canvas'); c.width = Math.floor(vp.width); c.height = Math.floor(vp.height);
          var ctx = c.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height);
          return page.render({ canvasContext: ctx, viewport: vp }).promise.then(function(){
            it.pages[p - 1] = c.toDataURL('image/jpeg', 0.85);
            render(); lbRefresh(it);
            return step(p + 1);
          });
        });
      }
      return step(1);
    }).then(function(){ it._pp = null; render(); lbRefresh(it); },
            function(e){ it._pp = null; it.pdfErr = (e && e.message) || String(e); console.error('PDF:', e); render(); lbRefresh(it); });
    return it._pp;
  }
  function semua(k){ var it = byKey(k); if(it) ensurePages(it, 9999).then(render); render(); }

  /* ---------- tampilan ---------- */
  function sig(it){
    return [mode, it.status, it.source, it.judul, it.size, it.dataUrl ? it.dataUrl.length : 0,
      (it.pages || []).filter(Boolean).length, it.pageCount || 0, it.pdfErr || '', it._pp ? 1 : 0, it.want || 0, it.gagalMuat || ''].join('|');
  }
  function tagHtml(it){
    return it.status === 'saving' ? '<span class="pg-tag">Menyimpan…</span>'
         : it.status === 'error'  ? '<span class="pg-tag err">Gagal simpan</span>'
         : it.source === 'lokal'  ? '<span class="pg-tag warn">Lokal</span>' : '';
  }
  function kotakHtml(it){
    var thumb;
    if(!it.dataUrl) thumb = '<div class="pg-load">Memuat…</div>';
    else if(isPdf(it)) thumb = (it.pages && it.pages[0]) ? '<img src="' + it.pages[0] + '" alt="' + esc(it.judul) + '" style="object-position:top;">'
                                : '<div class="pg-pdf"><span>📄</span>' + (it.pdfErr ? 'PDF' : 'Menyiapkan…') + '</div>';
    else thumb = '<img src="' + it.dataUrl + '" alt="' + esc(it.judul) + '" loading="lazy">';
    return '<div class="pg-card' + (it.fresh ? ' new' : '') + '" data-k="' + it.key + '" data-sig="' + esc(sig(it)) + '">' +
      '<div class="pg-thumb" onclick="pgLihat(\'' + it.key + '\')">' + thumb + tagHtml(it) + '</div>' +
      '<div class="pg-meta"><div class="pg-t" title="' + esc(it.judul) + '">' + esc(it.judul) + '</div>' +
      '<div class="pg-s">' + esc(fmtTgl(it.tanggal)) + ' \u00b7 ' + fmtSize(it.size || 0) + (it.pageCount ? ' \u00b7 ' + it.pageCount + ' hal' : '') + '</div></div>' +
      '<div class="pg-act"><button title="Lihat" onclick="pgLihat(\'' + it.key + '\')">👁</button>' +
      '<button title="Unduh" onclick="pgUnduh(\'' + it.key + '\')">⬇</button>' +
      '<button title="Ubah judul" onclick="pgUbah(\'' + it.key + '\')">✏️</button>' +
      '<button class="del" title="Hapus" onclick="pgHapus(\'' + it.key + '\')">🗑</button></div></div>';
  }
  function besarHtml(it){
    var body;
    if(!it.dataUrl) body = it.gagalMuat ? '<div class="pg-note">⚠ Gagal memuat: ' + esc(it.gagalMuat) + '<br><button class="pg-more" onclick="pgUlang(\'' + it.key + '\')">Coba lagi</button></div>' : '<div class="pg-note" data-muat="' + it.key + '">' + (it._ambil ? 'Memuat file…' : 'Menunggu giliran…') + '</div>';
    else if(!isPdf(it)) body = '<img src="' + it.dataUrl + '" alt="' + esc(it.judul) + '" onclick="pgLihat(\'' + it.key + '\')">';
    else {
      var pg = (it.pages || []).filter(Boolean);
      body = pg.map(function(u, i){ return '<img src="' + u + '" alt="' + esc(it.judul) + ' hal ' + (i + 1) + '" onclick="pgLihat(\'' + it.key + '\')">'; }).join('');
      if(it.pdfErr) body += '<div class="pg-note">Pratinjau PDF tidak dapat dirender (' + esc(it.pdfErr) + ').<br><button class="pg-more" onclick="pgLihat(\'' + it.key + '\')">Buka dengan penampil bawaan</button></div>';
      else if(it._pp || !pg.length) body += '<div class="pg-note">Menyiapkan halaman PDF' + (it.pageCount ? ' (' + pg.length + ' dari ' + Math.min(it.pageCount, it.want || PDF_INLINE) + ')' : '') + '…</div>';
      if(!it.pdfErr && !it._pp && it.pageCount && pg.length < it.pageCount)
        body += '<button class="pg-more" onclick="pgSemua(\'' + it.key + '\')">Tampilkan semua ' + it.pageCount + ' halaman</button>';
    }
    return '<div class="pg-big' + (it.fresh ? ' new' : '') + '" data-k="' + it.key + '" data-sig="' + esc(sig(it)) + '">' +
      '<div class="pg-bh"><div style="min-width:0;"><div class="pg-t" title="' + esc(it.judul) + '" style="font-size:14.5px;">' + esc(it.judul) + '</div>' +
      '<div class="pg-s">' + esc(fmtTgl(it.tanggal)) + ' \u00b7 ' + fmtSize(it.size || 0) + (it.pageCount ? ' \u00b7 ' + it.pageCount + ' halaman' : '') + '</div></div>' +
      '<div class="pg-bact">' + tagHtml(it).replace('class="pg-tag', 'style="position:static;" class="pg-tag') +
      '<button title="Layar penuh" onclick="pgLihat(\'' + it.key + '\')">⛶</button>' +
      '<button title="Unduh" onclick="pgUnduh(\'' + it.key + '\')">⬇</button>' +
      '<button title="Ubah judul" onclick="pgUbah(\'' + it.key + '\')">✏️</button>' +
      '<button class="del" title="Hapus" onclick="pgHapus(\'' + it.key + '\')">🗑</button></div></div>' +
      '<div class="pg-bb">' + body + '</div></div>';
  }
  function render(){
    JENIS.forEach(function(j){
      var list = items.filter(function(i){ return i.jenis === j; });
      $('pgCount_' + j).textContent = list.length + ' file';
      var seg = document.querySelectorAll('#pgCard_' + j + ' .pg-seg button');
      Array.prototype.forEach.call(seg, function(b){ b.classList.toggle('on', b.getAttribute('data-v') === mode); });
      var g = $('pgGrid_' + j);
      g.className = mode === 'besar' ? 'pg-list' : 'pg-grid';
      if(!list.length){ g.innerHTML = '<div class="pg-empty">Belum ada ' + j + '. Unggah file di atas, isinya langsung tampil di sini.</div>'; return; }
      // minta halaman PDF yang belum dirender
      list.forEach(function(it){ if(isPdf(it) && !it._pp && need(it, mode === 'besar' ? PDF_INLINE : 1)) ensurePages(it, mode === 'besar' ? PDF_INLINE : 1); });
      var keys = list.map(function(i){ return i.key; }).join(','), cur = g.getAttribute('data-keys'), same = cur === keys && g.getAttribute('data-mode') === mode;
      if(!same){
        g.innerHTML = list.map(mode === 'besar' ? besarHtml : kotakHtml).join('');
        g.setAttribute('data-keys', keys); g.setAttribute('data-mode', mode);
      } else {
        // perbarui hanya kartu yang berubah (hindari memuat ulang semua gambar)
        list.forEach(function(it){
          var el = g.querySelector('[data-k="' + it.key + '"]');
          if(el && el.getAttribute('data-sig') !== sig(it)){
            var t = document.createElement('div'); t.innerHTML = (mode === 'besar' ? besarHtml : kotakHtml)(it);
            g.replaceChild(t.firstChild, el);
          }
        });
      }
      list.forEach(function(it){ it.fresh = false; });
    });
    var b = $('pgBanner'); if(b) b.style.display = (!serverOk && loaded) ? '' : 'none';
  }
  function byKey(k){ return items.filter(function(i){ return i.key === k; })[0]; }
  function setMode(m){
    mode = m === 'kotak' ? 'kotak' : 'besar';
    try{ localStorage.setItem('gm_pg_view', mode); }catch(e){}
    render();
  }

  /* ---------- muat data ---------- */
  /* simpanan file di perangkat: cukup diunduh sekali */
  function cTx(mode, fn){
    return new Promise(function(res){
      var t = setTimeout(function(){ res(null); }, 3000);
      function selesai(v){ clearTimeout(t); res(v); }
      try{
        var r = indexedDB.open('sijago_galeri_file', 1);
        r.onupgradeneeded = function(){ r.result.createObjectStore('c', { keyPath: 'id' }); };
        r.onerror = function(){ selesai(null); };
        r.onsuccess = function(){
          var db = r.result, x = db.transaction('c', mode), q = fn(x.objectStore('c'));
          x.oncomplete = function(){ db.close(); selesai(q ? q.result : null); };
          x.onabort = x.onerror = function(){ db.close(); selesai(null); };
        };
      }catch(e){ selesai(null); }
    });
  }
  function ambilFile(it){
    if(it.dataUrl) return Promise.resolve(it.dataUrl);
    if(it._ambil) return it._ambil;
    it.gagalMuat = '';
    it._ambil = cTx('readonly', function(s){ return s.get(it.dbId); }).then(function(c){
      if(c && c.size === it.size && c.data) return c.data;
      it._mulai = Date.now();
      if(it.path){
        // file tersimpan di Supabase Storage
        return new Promise(function(res, rej){
          var t = setTimeout(function(){ rej(new Error('Storage tidak menjawab (90 detik)')); }, 90000);
          sb.storage.from('galeri').download(it.path).then(function(r){
            clearTimeout(t); if(r.error) return rej(r.error);
            var f = new FileReader();
            f.onload = function(){
              var d = String(f.result);
              if(it.filetype) d = d.replace(/^data:[^;,]*/, 'data:' + it.filetype);
              cTx('readwrite', function(s){ return s.put({ id: it.dbId, size: it.size, data: d }); });
              res(d);
            };
            f.onerror = function(){ rej(new Error('file tidak bisa dibaca')); };
            f.readAsDataURL(r.data);
          }, function(e){ clearTimeout(t); rej(e); });
        });
      }
      return new Promise(function(res, rej){
        var t = setTimeout(function(){ rej(new Error('server tidak menjawab (90 detik)')); }, 90000);
        sb.from(TB).select('data_url').eq('id', it.dbId).single().then(function(r){
          clearTimeout(t); if(r.error) return rej(r.error);
          if(!r.data || !r.data.data_url) return rej(new Error('isi file kosong di Supabase'));
          cTx('readwrite', function(s){ return s.put({ id: it.dbId, size: it.size, data: r.data.data_url }); });
          res(r.data.data_url);
        }, function(e){ clearTimeout(t); rej(e); });
      });
    }).then(function(d){ it.dataUrl = d; it._ambil = null; return d; }, function(e){
      it._ambil = null; it.gagalMuat = ((e && e.code) ? '[' + e.code + '] ' : '') + ((e && e.message) || e); throw e;
    });
    return it._ambil;
  }
  setInterval(function(){
    Array.prototype.forEach.call(document.querySelectorAll('[data-muat]'), function(el){
      var it = byKey(el.getAttribute('data-muat'));
      if(it && it._ambil && it._mulai) el.textContent = 'Mengunduh dari Supabase… ' + Math.round((Date.now() - it._mulai) / 1000) + ' detik';
    });
  }, 1000);
  window.pgUlang = function(k){ var it = byKey(k); if(it){ ambilFile(it).then(render, render); render(); } };
  function hydrate(list){
    // satu per satu agar Supabase tidak kehabisan waktu
    var chain = Promise.resolve();
    list.filter(function(i){ return i.source === 'server' && !i.dataUrl; }).forEach(function(it){
      chain = chain.then(function(){ var p = ambilFile(it).catch(function(e){ console.error(e); }).then(render); render(); return p; });
    });
  }
  function init(force){
    if(loaded && !force && Date.now() - (init._t || 0) < 60000){ render(); return Promise.resolve(); }
    init._t = Date.now();
    return Promise.all([
      (typeof sb === 'undefined') ? Promise.resolve({ error: { message: 'Supabase tidak tersedia' } })
        : sb.from(TB).select('id,local_id,jenis,judul,filename,filetype,size,tanggal,path,pages').order('id', { ascending: false }),
      lAll()
    ]).then(function(r){
      var sr = r[0], local = r[1] || [];
      serverOk = !sr.error;
      if(sr.error && !isMissing(sr.error)) console.error('Galeri profil:', sr.error);
      var pending = items.filter(function(i){ return i.status === 'saving'; });
      var srv = (sr.data || []).map(function(x){
        var old = items.filter(function(i){ return i.source === 'server' && i.dbId === x.id; })[0];
        if(old){ old.judul = x.judul; old.size = x.size; return old; }
        return { key: 'k' + (++uid), source: 'server', dbId: x.id, jenis: x.jenis, judul: x.judul, filename: x.filename,
                 filetype: x.filetype, size: x.size, tanggal: x.tanggal, path: x.path, pages0: x.pages, dataUrl: null, status: 'ok' };
      });
      var loc = local.map(function(x){
        var old = items.filter(function(i){ return i.source === 'lokal' && i.localId === x.localId; })[0];
        if(old) return old;
        return { key: 'k' + (++uid), source: 'lokal', localId: x.localId, jenis: x.jenis, judul: x.judul, filename: x.filename,
                 filetype: x.filetype, size: x.size, tanggal: x.tanggal, dataUrl: x.dataUrl, status: 'ok' };
      });
      items = pending.concat(srv, loc);
      loaded = true; render(); hydrate(items);
      if(serverOk && loc.length) return migrasi(loc);
    });
  }
  function migrasi(loc){
    var chain = Promise.resolve(), n = 0;
    loc.forEach(function(it){
      chain = chain.then(function(){ return simpanServer(it).then(function(){ return lDel(it.localId); }).then(function(){ n++; }).catch(function(e){ console.error(e); }); });
    });
    return chain.then(function(){ if(n){ msg(loc[0] ? loc[0].jenis : 'sertifikat', n + ' file lokal dipindahkan ke server.'); return init(true); } });
  }

  /* ---------- simpan ---------- */
  function simpanServer(it){
    return sb.from(TB).insert({ local_id: it.localId || Date.now(), jenis: it.jenis, judul: it.judul, filename: it.filename,
      filetype: it.filetype, size: it.size, data_url: it.dataUrl, tanggal: it.tanggal }).select('id').single()
      .then(function(r){ if(r.error) throw r.error; it.dbId = r.data.id; it.source = 'server'; it.status = 'ok'; });
  }
  function simpanLokal(it){
    it.localId = it.localId || (Date.now() * 1000 + Math.floor(Math.random() * 1000));
    return lPut({ localId: it.localId, jenis: it.jenis, judul: it.judul, filename: it.filename, filetype: it.filetype,
      size: it.size, tanggal: it.tanggal, dataUrl: it.dataUrl }).then(function(){ it.source = 'lokal'; it.status = 'ok'; });
  }
  function upload(jenis, files){
    var arr = Array.prototype.slice.call(files || []);
    if(!arr.length) return;
    var chain = Promise.resolve(), okN = 0;
    arr.forEach(function(f){
      chain = chain.then(function(){
        var ok = /^image\//.test(f.type) || f.type === 'application/pdf' || /\.pdf$/i.test(f.name);
        if(!ok){ msg(jenis, '\u26a0 ' + f.name + ': hanya gambar atau PDF.', true); return; }
        if(f.size > 10 * 1024 * 1024){ msg(jenis, '\u26a0 ' + f.name + ': lebih dari 10 MB.', true); return; }
        return readFile(f).then(function(url){ return /^image\//.test(f.type) ? compress(url) : url; }).then(function(url){
          var it = { key: 'k' + (++uid), source: 'server', jenis: jenis, judul: judulDari(f.name), filename: f.name,
            filetype: /^data:image\/jpeg/.test(url) && /^image\//.test(f.type) ? 'image/jpeg' : (f.type || 'application/pdf'),
            size: Math.round(url.length * 0.75), tanggal: new Date().toISOString().slice(0, 10), dataUrl: url, status: 'saving', fresh: true };
          items.unshift(it); render();                         // langsung tampil
          var p = serverOk ? simpanServer(it).catch(function(e){ console.error(e); return simpanLokal(it); }) : simpanLokal(it);
          return p.then(function(){ okN++; }).catch(function(e){ console.error(e); it.status = 'error'; }).then(render);
        });
      });
    });
    chain.then(function(){
      if(okN) msg(jenis, '\u2713 ' + okN + ' file tersimpan' + (serverOk ? ' di server.' : ' (sementara di browser).'));
      var fi = $('pgFile_' + jenis); if(fi) fi.value = '';
    });
  }

  /* ---------- aksi & lightbox ---------- */
  function toBlob(url){
    var p = url.split(','), mime = (p[0].match(/:(.*?);/) || [])[1] || 'application/octet-stream', bin = atob(p[1]), n = bin.length, u = new Uint8Array(n);
    for(var i = 0; i < n; i++) u[i] = bin.charCodeAt(i);
    return new Blob([u], { type: mime });
  }
  function ensureUrl(it){
    return ambilFile(it);
  }
  function lihat(k){
    var it = byKey(k); if(!it) return;
    lbList = items.filter(function(i){ return i.jenis === it.jenis; }); lbIdx = lbList.indexOf(it);
    $('pgLightbox').classList.add('on'); tampil();
  }
  function lbPdfHtml(it){
    var pg = (it.pages || []).filter(Boolean);
    var html = pg.map(function(u, i){ return '<img src="' + u + '" alt="hal ' + (i + 1) + '">'; }).join('');
    if(it._pp || (it.pageCount && pg.length < it.pageCount)) html += '<div style="color:#fff;text-align:center;padding:10px;font-size:12.5px;">Memuat halaman ' + (pg.length + 1) + ' dari ' + (it.pageCount || '?') + '…</div>';
    return html || '<div style="color:#fff;text-align:center;padding:30px;">Menyiapkan halaman PDF…</div>';
  }
  function lbRefresh(it){
    var box = $('pgLightbox');
    if(!box || !box.classList.contains('on') || lbList[lbIdx] !== it || !isPdf(it) || it.pdfErr) return;
    var el = $('pgLbBody').querySelector('.lb-pdf'); if(!el) return;
    var st = el.scrollTop; el.innerHTML = lbPdfHtml(it); el.scrollTop = st;
  }
  function tampil(){
    var it = lbList[lbIdx], body = $('pgLbBody'); if(!it) return;
    if(lbUrl){ URL.revokeObjectURL(lbUrl); lbUrl = null; }
    $('pgLbCap').textContent = it.judul + '  (' + (lbIdx + 1) + '/' + lbList.length + ')';
    $('pgPrev').style.display = $('pgNext').style.display = lbList.length > 1 ? '' : 'none';
    body.innerHTML = '<div style="color:#fff;">Memuat…</div>';
    ensureUrl(it).then(function(url){
      if(lbList[lbIdx] !== it) return;
      if(isPdf(it)){
        if(it.pdfErr){ lbUrl = URL.createObjectURL(toBlob(url)); body.innerHTML = '<iframe src="' + lbUrl + '"></iframe>'; return; }
        body.innerHTML = '<div class="lb-pdf">' + lbPdfHtml(it) + '</div>';
        ensurePages(it, 9999).then(function(){
          if(lbList[lbIdx] === it && it.pdfErr){ lbUrl = URL.createObjectURL(toBlob(url)); body.innerHTML = '<iframe src="' + lbUrl + '"></iframe>'; }
        });
      } else body.innerHTML = '<img src="' + url + '" alt="' + esc(it.judul) + '">';
    }).catch(function(){ body.innerHTML = '<div style="color:#fff;">Gagal memuat file.</div>'; });
  }
  function geser(d){ if(!lbList.length) return; lbIdx = (lbIdx + d + lbList.length) % lbList.length; tampil(); }
  function tutup(){ $('pgLightbox').classList.remove('on'); $('pgLbBody').innerHTML = ''; if(lbUrl){ URL.revokeObjectURL(lbUrl); lbUrl = null; } }
  function unduh(k){
    var it = byKey(k); if(!it) return;
    ensureUrl(it).then(function(url){
      var nama = it.filename || (it.judul + (isPdf(it) ? '.pdf' : '.jpg'));
      window.gmSaveBlob(toBlob(url), nama);
    }).catch(function(e){ msg(it.jenis, '\u26a0 Gagal mengunduh: ' + ((e && e.message) || e), true); });
  }
  function ubah(k){
    var it = byKey(k); if(!it) return;
    var baru = prompt('Ubah judul ' + it.jenis + ':', it.judul);
    if(baru === null) return; baru = baru.trim(); if(!baru || baru === it.judul) return;
    var lama = it.judul; it.judul = baru; render();
    var p = it.source === 'server'
      ? sb.from(TB).update({ judul: baru }).eq('id', it.dbId).then(function(r){ if(r.error) throw r.error; })
      : lPut({ localId: it.localId, jenis: it.jenis, judul: baru, filename: it.filename, filetype: it.filetype, size: it.size, tanggal: it.tanggal, dataUrl: it.dataUrl });
    p.then(function(){ msg(it.jenis, '\u2713 Judul diubah.'); }).catch(function(e){ it.judul = lama; render(); msg(it.jenis, '\u26a0 Gagal mengubah judul: ' + ((e && e.message) || e), true); });
  }
  function hapus(k){
    var it = byKey(k); if(!it) return;
    if(!confirm('Hapus ' + it.jenis + ' "' + it.judul + '"?')) return;
    var p = it.source === 'server'
      ? sb.from(TB).delete().eq('id', it.dbId).then(function(r){ if(r.error) throw r.error; if(it.path) return sb.storage.from('galeri').remove([it.path].concat(it.pages0 || [])); })
      : lDel(it.localId);
    p.then(function(){ items = items.filter(function(i){ return i !== it; }); render(); msg(it.jenis, 'File dihapus.'); })
     .catch(function(e){ msg(it.jenis, '\u26a0 Gagal menghapus: ' + ((e && e.message) || e), true); });
  }
  function salinSql(){
    function fb(){ var t = document.createElement('textarea'); t.value = SQL; document.body.appendChild(t); t.select(); try{ document.execCommand('copy'); }catch(e){} document.body.removeChild(t); }
    if(navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(SQL).catch(fb); else fb();
    var m = $('pgCopyMsg'); if(m){ m.style.color = 'var(--green)'; m.textContent = '\u2713 SQL disalin'; setTimeout(function(){ m.textContent = ''; }, 2500); }
  }

  /* ---------- pasang event ---------- */
  JENIS.forEach(function(j){
    var fi = $('pgFile_' + j), dz = $('pgDrop_' + j);
    if(fi) fi.addEventListener('change', function(){ upload(j, fi.files); });
    if(dz){
      ['dragenter', 'dragover'].forEach(function(ev){ dz.addEventListener(ev, function(e){ e.preventDefault(); dz.classList.add('over'); }); });
      ['dragleave', 'drop'].forEach(function(ev){ dz.addEventListener(ev, function(e){ e.preventDefault(); dz.classList.remove('over'); }); });
      dz.addEventListener('drop', function(e){ upload(j, e.dataTransfer && e.dataTransfer.files); });
    }
  });
  document.addEventListener('keydown', function(e){
    if(!$('pgLightbox') || !$('pgLightbox').classList.contains('on')) return;
    if(e.key === 'Escape') tutup(); else if(e.key === 'ArrowLeft') geser(-1); else if(e.key === 'ArrowRight') geser(1);
  });

  window.pgInit = init;
  setTimeout(function(){ init(); }, 1000);   // mulai unduh sejak web dibuka window.pgPick = function(j){ var fi = $('pgFile_' + j); if(fi) fi.click(); };
  window.pgLihat = lihat; window.pgGeser = geser; window.pgTutup = tutup; window.pgUnduh = unduh;
  window.pgUbah = ubah; window.pgHapus = hapus; window.pgSalinSql = salinSql; window.pgMode = setMode; window.pgSemua = semua;
  window.__pgUpload = upload;   // untuk pengujian
  render();
}
