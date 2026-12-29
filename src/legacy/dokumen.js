// File: 02-versi-react-src/src/legacy/dokumen.js
// Dokumen pembelajaran: RPP/Modul Ajar, Bahan Ajar, LKPD, Asesmen, Media, penampil slideshow.

import { appState } from './state.js';
import {
  downloadDataUrl, extractJudulNumber, fileIconFor, fmtSize, mapelLabelFor
} from './utils.js';
import { gmDocTable, gmWithDoc, sb } from './supabase.js';
import { mendalamCardHtml } from './referensi.js';

// Fungsi ditempelkan ke window agar atribut inline (onclick="...") di HTML tetap bekerja.
Object.assign(window, {
  populateRppSelects, toggleRppForm, uploadRpp, viewRpp, downloadRpp, removeRpp, renderRpp,
  populateBahanAjarSelects, toggleBahanAjarForm, uploadBahanAjar, removeBahanAjar,
  renderBahanAjar, viewBahanAjarSlideshow, downloadBahanAjar, viewRppSlideshow,
  viewLkpdSlideshow, viewAsesmenSlideshow, viewMediaSlideshow, openMediaSlideshowWindow,
  openSlideshowWindow, openSlideshowWindowCore, populateLkpdSelects, toggleLkpdForm,
  uploadLkpd, viewLkpd, downloadLkpd, removeLkpd, renderLkpd, populateAsesmenSelects,
  toggleAsesmenForm, uploadAsesmen, viewAsesmen, downloadAsesmen, removeAsesmen, renderAsesmen,
  renderMetakogBagianGrid, buildLembarMetakognitifHtml, cetakLembarMetakognitif,
  closeMetakogPreview, printMetakogPreview, populateMediaSelects, toggleMediaForm, uploadMedia,
  viewMedia, downloadMedia, removeMedia, renderMedia
});

export function populateRppSelects(){
  const kSel = document.getElementById('rppKelas');
  const mSel = document.getElementById('rppMapel');
  if(kSel) kSel.innerHTML = appState.kelasList.map(k => `<option value="${k}">${k}</option>`).join('');
  if(mSel) mSel.innerHTML = appState.mapelList.map(m => `<option value="${m.code}">${m.label}</option>`).join('');
}

export function toggleRppForm(){
  const el = document.getElementById('rppFormWrap');
  if(!el) return;
  populateRppSelects();
  el.style.display = el.style.display === 'none' ? 'block' : 'none';
}

export function uploadRpp(){
  const judul = document.getElementById('rppJudul').value.trim();
  const mapel = document.getElementById('rppMapel').value;
  const kelas = '';
  const jenis = document.getElementById('rppJenis').value;
  const fileInput = document.getElementById('rppFile');
  const file = fileInput.files[0];

  if(!judul){ alert('Judul dokumen wajib diisi.'); return; }
  if(!file){ alert('Pilih file untuk diunggah.'); return; }
  if(file.size > 8 * 1024 * 1024){ alert('Ukuran file maksimal 8MB.'); return; }

  const reader = new FileReader();
  reader.onload = async function(e){
    const localId = Date.now();
    const tanggal = new Date().toISOString().slice(0,10);
    const dataUrl = e.target.result;

    const { data: inserted, error } = await sb.from('rpp_dokumen').insert({
      local_id: localId,
      judul, mapel, kelas, jenis,
      filename: file.name,
      filetype: file.type,
      size: file.size,
      data_url: dataUrl,
      tanggal
    }).select().single();
    if(error){ console.error('Gagal simpan dokumen ke Supabase:', error); alert('Gagal menyimpan dokumen ke server.'); return; }

    appState.rppList.unshift({
      id: localId,
      dbId: inserted.id,
      judul, mapel, kelas, jenis,
      filename: file.name,
      filetype: file.type,
      size: file.size,
      dataUrl,
      tanggal
    });
    document.getElementById('rppJudul').value = '';
    fileInput.value = '';
    document.getElementById('rppFormWrap').style.display = 'none';
    renderRpp();
  };
  reader.onerror = function(){ alert('Gagal membaca file.'); };
  reader.readAsDataURL(file);
}

export function viewRpp(id){
  const doc = appState.rppList.find(r => r.id === id);
  if(!doc) return;
  const w = window.open();
  if(!w){ alert('Popup diblokir. Izinkan popup untuk melihat dokumen.'); return; }
  gmWithDoc(doc, d => w.document.write(`<iframe src="${d.dataUrl}" style="border:none;width:100%;height:100vh;"></iframe>`), w);
}

export function downloadRpp(id){
  const doc = appState.rppList.find(r => r.id === id);
  if(!doc) return;
  gmWithDoc(doc, d => downloadDataUrl(d.dataUrl, d.filename || (d.judul + '.pdf')));
}

export async function removeRpp(id){
  const doc = appState.rppList.find(r => r.id === id);
  if(doc && doc.dbId){
    const { error } = await sb.from('rpp_dokumen').delete().eq('id', doc.dbId);
    if(error){ console.error('Gagal hapus dokumen dari Supabase:', error); alert('Gagal menghapus dokumen di server.'); return; }
  }
  appState.rppList = appState.rppList.filter(r => r.id !== id);
  renderRpp();
}

export function renderRpp(){
  const wrap = document.getElementById('rppListWrap');
  const countEl = document.getElementById('rppCount');
  if(!wrap) return;
  if(countEl) countEl.textContent = appState.rppList.length + ' dokumen';

  if(appState.rppList.length === 0 && !(window.__docLoaded && window.__docLoaded.rpp)){
    wrap.innerHTML = `<div class="jw-empty" style="padding:24px 4px;"><div class="ico">⏳</div><h3>Memuat dokumen…</h3></div>`;
    return;
  }
  if(appState.rppList.length === 0){
    wrap.innerHTML = `<div class="jw-empty" style="padding:24px 4px;"><div class="ico">📄</div><h3>Belum ada dokumen</h3><p>Klik "Upload Dokumen" untuk mengunggah RPP atau Modul Ajar</p></div>`;
    return;
  }

  wrap.innerHTML = appState.rppList.map(r => `
    <div style="display:flex;align-items:center;gap:14px;padding:12px;border:1px solid var(--line-soft);border-radius:10px;margin-bottom:8px;">
      <div style="font-size:24px;flex-shrink:0;">${fileIconFor(r.filetype)}</div>
      <div style="flex:1;min-width:0;">
        <div style="font-size:13.5px;font-weight:700;color:var(--ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${r.judul}</div>
        <div style="font-size:12px;color:var(--ink-faint);margin-top:2px;">
          <span class="mapel-tag">${r.jenis || '-'}</span>
          &nbsp;${mapelLabelFor(r.mapel)} &middot; ${r.tanggal} &middot; ${fmtSize(r.size)}
        </div>
      </div>
      <button class="btn primary" style="padding:6px 12px;" onclick="viewRppSlideshow(${r.id})">▶ Slideshow</button>
      <button class="btn" style="padding:6px 12px;" onclick="downloadRpp(${r.id})">Unduh</button>
      <button class="btn" style="padding:6px 12px;color:#A63A2C;" onclick="removeRpp(${r.id})">Hapus</button>
    </div>
  `).join('');
}

export function populateBahanAjarSelects(){
  const mSel = document.getElementById('bahanAjarMapel');
  if(mSel) mSel.innerHTML = appState.mapelList.map(m => `<option value="${m.code}">${m.label}</option>`).join('');
}

export function toggleBahanAjarForm(){
  const el = document.getElementById('bahanAjarFormWrap');
  if(!el) return;
  populateBahanAjarSelects();
  el.style.display = el.style.display === 'none' ? 'block' : 'none';
}

export function uploadBahanAjar(){
  const judul = document.getElementById('bahanAjarJudul').value.trim();
  const mapel = document.getElementById('bahanAjarMapel').value;
  const kelas = '';
  const jenis = document.getElementById('bahanAjarJenis').value;
  const fileInput = document.getElementById('bahanAjarFile');
  const file = fileInput.files[0];

  if(!judul){ alert('Judul bahan ajar wajib diisi.'); return; }
  if(!file){ alert('Pilih file untuk diunggah.'); return; }
  if(file.size > 8 * 1024 * 1024){ alert('Ukuran file maksimal 8MB.'); return; }

  const reader = new FileReader();
  reader.onload = async function(e){
    const localId = Date.now();
    const tanggal = new Date().toISOString().slice(0,10);
    const dataUrl = e.target.result;

    const { data: inserted, error } = await sb.from('bahanajar_dokumen').insert({
      local_id: localId,
      judul, mapel, kelas, jenis,
      filename: file.name,
      filetype: file.type,
      size: file.size,
      data_url: dataUrl,
      tanggal
    }).select().single();
    if(error){ console.error('Gagal simpan bahan ajar ke Supabase:', error); alert('Gagal menyimpan bahan ajar ke server.\n\nDetail: ' + (error.message || error.code || 'tidak diketahui')); return; }

    appState.bahanAjarList.unshift({
      id: localId,
      dbId: inserted.id,
      judul, mapel, kelas, jenis,
      filename: file.name,
      filetype: file.type,
      size: file.size,
      dataUrl,
      tanggal
    });
    document.getElementById('bahanAjarJudul').value = '';
    fileInput.value = '';
    document.getElementById('bahanAjarFormWrap').style.display = 'none';
    renderBahanAjar();
  };
  reader.onerror = function(){ alert('Gagal membaca file.'); };
  reader.readAsDataURL(file);
}

export async function removeBahanAjar(id){
  const doc = appState.bahanAjarList.find(r => r.id === id);
  if(doc && doc.dbId){
    const { error } = await sb.from('bahanajar_dokumen').delete().eq('id', doc.dbId);
    if(error){ console.error('Gagal hapus bahan ajar dari Supabase:', error); alert('Gagal menghapus bahan ajar di server.\n\nDetail: ' + (error.message || error.code || 'tidak diketahui')); return; }
  }
  appState.bahanAjarList = appState.bahanAjarList.filter(r => r.id !== id);
  renderBahanAjar();
}

export function renderBahanAjar(){
  const wrap = document.getElementById('bahanAjarListWrap');
  const countEl = document.getElementById('bahanAjarCount');
  if(!wrap) return;
  if(countEl) countEl.textContent = appState.bahanAjarList.length + ' dokumen';

  if(appState.bahanAjarList.length === 0 && !(window.__docLoaded && window.__docLoaded.bahanajar)){
    wrap.innerHTML = `<div class="jw-empty" style="padding:24px 4px;"><div class="ico">⏳</div><h3>Memuat dokumen…</h3></div>`;
    return;
  }
  if(appState.bahanAjarList.length === 0){
    wrap.innerHTML = `<div class="jw-empty" style="padding:24px 4px;"><div class="ico">🖼️</div><h3>Belum ada bahan ajar</h3><p>Klik "Upload Dokumen" untuk mengunggah Bahan Ajar</p></div>`;
    return;
  }

  wrap.innerHTML = appState.bahanAjarList.map(r => `
    <div style="display:flex;align-items:center;gap:14px;padding:12px;border:1px solid var(--line-soft);border-radius:10px;margin-bottom:8px;">
      <div style="font-size:24px;flex-shrink:0;">${fileIconFor(r.filetype)}</div>
      <div style="flex:1;min-width:0;">
        <div style="font-size:13.5px;font-weight:700;color:var(--ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${r.judul}</div>
        <div style="font-size:12px;color:var(--ink-faint);margin-top:2px;">
          <span class="mapel-tag">${r.jenis || '-'}</span>
          &nbsp;${mapelLabelFor(r.mapel)} &middot; ${r.tanggal} &middot; ${fmtSize(r.size)}
        </div>
      </div>
      <button class="btn primary" style="padding:6px 12px;" onclick="viewBahanAjarSlideshow(${r.id})">▶ Slideshow</button>
      <button class="btn" style="padding:6px 12px;" onclick="downloadBahanAjar(${r.id})">Unduh</button>
      <button class="btn" style="padding:6px 12px;color:#A63A2C;" onclick="removeBahanAjar(${r.id})">Hapus</button>
    </div>
  `).join('');
}

// Menampilkan bahan ajar dalam bentuk slideshow.
// PDF dirender per-halaman dengan PDF.js; gambar tampil sebagai satu slide;
// format lain (Word/PPT) ditampilkan lewat penampil bawaan sebagai fallback.
export function viewBahanAjarSlideshow(id){
  const doc = appState.bahanAjarList.find(r => r.id === id);
  if(!doc) return;
  openSlideshowWindow(doc);
}

export function downloadBahanAjar(id){
  const doc = appState.bahanAjarList.find(r => r.id === id);
  if(!doc) return;
  gmWithDoc(doc, d => downloadDataUrl(d.dataUrl, d.filename || (d.judul + '.pdf')));
}

// ===== Penampil slideshow generik =====
// Dipakai bersama oleh semua bagian (RPP, Bahan Ajar, LKPD, Assesmen &
// Refleksi, Media) supaya setiap dokumen yang diunggah bisa dibuka
// sebagai slideshow, bukan hanya lewat iframe biasa.
export function viewRppSlideshow(id){
  const doc = appState.rppList.find(r => r.id === id);
  if(!doc) return;
  openSlideshowWindow(doc);
}

export function viewLkpdSlideshow(id){
  const doc = appState.lkpdList.find(r => r.id === id);
  if(!doc) return;
  openSlideshowWindow(doc);
}

export function viewAsesmenSlideshow(id){
  const doc = appState.asesmenList.find(r => r.id === id);
  if(!doc) return;
  openSlideshowWindow(doc);
}

export function viewMediaSlideshow(id){
  const doc = appState.mediaList.find(r => r.id === id);
  if(!doc) return;
  openMediaSlideshowWindow(doc);
}

// ===== Penampil slideshow khusus Media Pembelajaran =====
// Terpisah dari openSlideshowWindow() generik supaya perubahan di sini
// (dukungan .pdf, .html, .jpeg) tidak memengaruhi slideshow RPP/Bahan
// Ajar/LKPD/Assesmen & Refleksi yang lain.
export function openMediaSlideshowWindow(doc){
  const w = window.open('', '_blank');
  if(!w){ alert('Popup diblokir. Izinkan popup untuk melihat slideshow.'); return; }

  const esc = (s) => String(s || '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const isPdf = doc.filetype === 'application/pdf' || /\.pdf$/i.test(doc.filename || '');
  const isJpeg = doc.filetype === 'image/jpeg' || doc.filetype === 'image/jpg' || /\.(jpe?g)$/i.test(doc.filename || '');
  const isImage = isJpeg || (doc.filetype || '').startsWith('image/');
  const isHtml = doc.filetype === 'text/html' || /\.html?$/i.test(doc.filename || '');

  const html = `<!DOCTYPE html>
<html lang="id"><head><meta charset="UTF-8"><title>${esc(doc.judul)}</title>
<style>
  html,body{margin:0;height:100%;background:#111;color:#fff;font-family:Arial,Helvetica,sans-serif;overflow:hidden;}
  .bar{position:fixed;top:0;left:0;right:0;height:52px;background:#1b1b1b;display:flex;align-items:center;justify-content:space-between;padding:0 16px;z-index:5;box-sizing:border-box;}
  .bar .title{font-size:13.5px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:55%;}
  .bar .ctrl{display:flex;align-items:center;gap:8px;}
  .bar button{background:#2a2a2a;color:#fff;border:none;border-radius:6px;padding:7px 12px;font-size:13px;cursor:pointer;}
  .bar button:hover:not(:disabled){background:#3a3a3a;}
  .bar button:disabled{opacity:.3;cursor:default;}
  #pageIndicator{font-size:12.5px;color:#ccc;min-width:52px;text-align:center;}
  .stage{position:absolute;top:52px;bottom:0;left:0;right:0;display:flex;align-items:center;justify-content:center;background:#111;overflow:hidden;}
  .stage.zoomed{overflow:auto;align-items:flex-start;justify-content:flex-start;}
  .stage img, .stage canvas{max-width:94%;max-height:94%;box-shadow:0 8px 30px rgba(0,0,0,.5);background:#fff;cursor:zoom-in;}
  .stage.zoomed img, .stage.zoomed canvas{max-width:none;max-height:none;width:auto;height:auto;cursor:zoom-out;}
  .stage.doc-mode{align-items:flex-start;justify-content:center;overflow-y:auto;overflow-x:hidden;padding:16px 0 30px;box-sizing:border-box;}
  .stage.doc-mode img, .stage.doc-mode canvas{max-width:96%;max-height:none;width:auto;height:auto;cursor:default;box-shadow:0 4px 18px rgba(0,0,0,.5);}
  .msg{color:#bbb;font-size:14px;text-align:center;max-width:440px;padding:20px;line-height:1.6;}
  iframe.fallback{width:100%;height:100%;border:none;background:#fff;}
</style></head>
<body>
  <div class="bar">
    <div class="title">${esc(doc.judul)}</div>
    <div class="ctrl" id="ctrl"></div>
  </div>
  <div class="stage" id="stage"><div class="msg">Memuat slideshow&hellip;</div></div>
  ${isPdf ? '<script src="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js"><\/script>' : ''}
  <script>
    const dataUrl = ${JSON.stringify(doc.dataUrl)};
    const isPdf = ${isPdf};
    const isImage = ${isImage};
    const isHtml = ${isHtml};
    const stage = document.getElementById('stage');
    const ctrl = document.getElementById('ctrl');

    function setCtrl(html){ ctrl.innerHTML = html; }

    // Membuat gambar bisa diperbesar/diperkecil dengan klik
    function enableZoomToggle(el){
      stage.classList.remove('zoomed');
      el.onclick = function(){
        stage.classList.toggle('zoomed');
        stage.scrollTop = 0;
        stage.scrollLeft = 0;
      };
    }

    function initImage(){
      stage.innerHTML = '<img src="' + dataUrl + '" alt="slide" title="Klik untuk memperbesar/memperkecil">';
      enableZoomToggle(stage.querySelector('img'));
      setCtrl('<span id="pageIndicator">1 / 1</span>');
    }

    function initHtml(){
      stage.innerHTML = '<iframe class="fallback" src="' + dataUrl + '" sandbox="allow-same-origin allow-scripts allow-popups allow-forms"></iframe>';
      setCtrl('<span id="pageIndicator" style="max-width:260px;">Halaman HTML</span>');
    }

    function initFallback(){
      stage.innerHTML = '<iframe class="fallback" src="' + dataUrl + '"></iframe>';
      setCtrl('<span id="pageIndicator" style="max-width:300px;">Format ini tidak didukung slideshow &mdash; gunakan .pdf, .html, atau .jpeg</span>');
    }

    async function initPdf(){
      try{
        pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
        const loadingTask = pdfjsLib.getDocument({ url: dataUrl });
        const pdf = await loadingTask.promise;
        let current = 1;
        const total = pdf.numPages;
        const canvas = document.createElement('canvas');
        stage.innerHTML = '';
        stage.classList.add('doc-mode');
        stage.appendChild(canvas);

        async function renderPage(n){
          stage.scrollTop = 0;
          const page = await pdf.getPage(n);
          const viewport0 = page.getViewport({ scale: 1 });
          const maxWidthPx = Math.min(window.innerWidth - 40, 900);
          const displayScale = Math.max(maxWidthPx / viewport0.width, 0.1);
          const dpr = window.devicePixelRatio || 1;
          const renderScale = displayScale * dpr;
          const viewport = page.getViewport({ scale: renderScale });
          canvas.width = viewport.width;
          canvas.height = viewport.height;
          canvas.style.width = (viewport.width / dpr) + 'px';
          canvas.style.height = (viewport.height / dpr) + 'px';
          const ctx = canvas.getContext('2d');
          await page.render({ canvasContext: ctx, viewport }).promise;
          document.getElementById('pageIndicator').textContent = n + ' / ' + total;
          document.getElementById('prevBtn').disabled = n <= 1;
          document.getElementById('nextBtn').disabled = n >= total;
        }

        setCtrl('<button id="prevBtn">&larr; Sebelumnya</button><span id="pageIndicator">1 / ' + total + '</span><button id="nextBtn">Berikutnya &rarr;</button>');
        document.getElementById('prevBtn').onclick = () => { if(current > 1){ current--; renderPage(current); } };
        document.getElementById('nextBtn').onclick = () => { if(current < total){ current++; renderPage(current); } };
        window.addEventListener('keydown', (e) => {
          if(e.key === 'ArrowRight') document.getElementById('nextBtn').click();
          if(e.key === 'ArrowLeft') document.getElementById('prevBtn').click();
        });
        renderPage(current);
      }catch(err){
        console.error(err);
        stage.innerHTML = '<div class="msg">Gagal memuat pratinjau PDF. File akan dibuka dengan penampil bawaan.</div>';
        setTimeout(initFallback, 1200);
      }
    }

    if(isPdf) initPdf();
    else if(isImage) initImage();
    else if(isHtml) initHtml();
    else initFallback();
  <\/script>
</body></html>`;
  w.document.write(html);
  w.document.close();
}

export function openSlideshowWindow(doc){
  if(!doc.dataUrl && gmDocTable(doc)){ gmWithDoc(doc, d => openSlideshowWindowCore(d)); return; }
  return openSlideshowWindowCore(doc);
}

export function openSlideshowWindowCore(doc){
  const w = window.open('', '_blank');
  if(!w){ alert('Popup diblokir. Izinkan popup untuk melihat slideshow.'); return; }

  const esc = (s) => String(s || '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const isPdf = doc.filetype === 'application/pdf' || /\.pdf$/i.test(doc.filename || '');
  const isImage = (doc.filetype || '').startsWith('image/');
  const isDocx = doc.filetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' || /\.docx$/i.test(doc.filename || '');
  const isPptx = doc.filetype === 'application/vnd.openxmlformats-officedocument.presentationml.presentation' || /\.pptx$/i.test(doc.filename || '');

  const html = `<!DOCTYPE html>
<html lang="id"><head><meta charset="UTF-8"><title>${esc(doc.judul)}</title>
<style>
  html,body{margin:0;height:100%;background:#111;color:#fff;font-family:Arial,Helvetica,sans-serif;overflow:hidden;}
  .bar{position:fixed;top:0;left:0;right:0;height:52px;background:#1b1b1b;display:flex;align-items:center;justify-content:space-between;padding:0 16px;z-index:5;box-sizing:border-box;}
  .bar .title{font-size:13.5px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:55%;}
  .bar .ctrl{display:flex;align-items:center;gap:8px;}
  .bar button{background:#2a2a2a;color:#fff;border:none;border-radius:6px;padding:7px 12px;font-size:13px;cursor:pointer;}
  .bar button:hover:not(:disabled){background:#3a3a3a;}
  .bar button:disabled{opacity:.3;cursor:default;}
  #pageIndicator{font-size:12.5px;color:#ccc;min-width:52px;text-align:center;}
  .stage{position:absolute;top:52px;bottom:0;left:0;right:0;display:flex;align-items:center;justify-content:center;background:#111;overflow:hidden;}
  .stage.zoomed{overflow:auto;align-items:flex-start;justify-content:flex-start;}
  .stage img, .stage canvas{max-width:94%;max-height:94%;box-shadow:0 8px 30px rgba(0,0,0,.5);background:#fff;cursor:zoom-in;}
  .stage.zoomed img, .stage.zoomed canvas{max-width:none;max-height:none;width:auto;height:auto;cursor:zoom-out;}
  .stage.doc-mode{align-items:flex-start;justify-content:center;overflow-y:auto;overflow-x:hidden;padding:16px 0 30px;box-sizing:border-box;}
  .stage.doc-mode img, .stage.doc-mode canvas{max-width:96%;max-height:none;width:auto;height:auto;cursor:default;box-shadow:0 4px 18px rgba(0,0,0,.5);}
  .msg{color:#bbb;font-size:14px;text-align:center;max-width:440px;padding:20px;line-height:1.6;}
  iframe.fallback{width:100%;height:100%;border:none;background:#fff;}
  .doc-slide{width:min(94%,820px);max-height:92%;overflow-y:auto;background:#fff;color:#222;border-radius:4px;box-shadow:0 8px 30px rgba(0,0,0,.5);padding:40px 48px;box-sizing:border-box;line-height:1.6;font-size:15px;}
  .doc-slide img{max-width:100%;height:auto;}
  .doc-slide table{border-collapse:collapse;max-width:100%;}
  .doc-slide table td, .doc-slide table th{border:1px solid #ccc;padding:6px 8px;}
</style></head>
<body>
  <div class="bar">
    <div class="title">${esc(doc.judul)}</div>
    <div class="ctrl" id="ctrl"></div>
  </div>
  <div class="stage" id="stage"><div class="msg">Memuat slideshow&hellip;</div></div>
  ${isPdf ? '<script src="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js"><\/script>' : ''}
  ${isDocx ? '<script src="https://cdnjs.cloudflare.com/ajax/libs/mammoth/1.7.0/mammoth.browser.min.js"><\/script>' : ''}
  <script>
    const dataUrl = ${JSON.stringify(doc.dataUrl)};
    const isPdf = ${isPdf};
    const isImage = ${isImage};
    const isDocx = ${isDocx};
    const isPptx = ${isPptx};
    const stage = document.getElementById('stage');
    const ctrl = document.getElementById('ctrl');

    function setCtrl(html){ ctrl.innerHTML = html; }

    // Membuat elemen (img/canvas) bisa diperbesar/diperkecil dengan klik
    function enableZoomToggle(el){
      stage.classList.remove('zoomed');
      el.onclick = function(){
        stage.classList.toggle('zoomed');
        stage.scrollTop = 0;
        stage.scrollLeft = 0;
      };
    }

    function initImage(){
      stage.innerHTML = '<img src="' + dataUrl + '" alt="slide" title="Klik untuk memperbesar/memperkecil">';
      enableZoomToggle(stage.querySelector('img'));
      setCtrl('<span id="pageIndicator">1 / 1</span>');
    }

    function initFallback(){
      stage.innerHTML = '<iframe class="fallback" src="' + dataUrl + '"></iframe>';
      setCtrl('<span id="pageIndicator" style="max-width:260px;">Pratinjau slideshow tidak tersedia untuk format ini</span>');
    }

    function dataUrlToArrayBuffer(url){
      const base64 = url.split(',')[1];
      const binary = atob(base64);
      const bytes = new Uint8Array(binary.length);
      for(let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
      return bytes.buffer;
    }

    async function initDocx(){
      try{
        const arrayBuffer = dataUrlToArrayBuffer(dataUrl);
        const result = await mammoth.convertToHtml({ arrayBuffer });
        stage.innerHTML = '<div class="doc-slide">' + result.value + '</div>';
        setCtrl('<span id="pageIndicator" style="max-width:260px;">Dokumen Word &middot; gulir untuk membaca</span>');
      }catch(err){
        console.error(err);
        stage.innerHTML = '<div class="msg">Gagal memuat pratinjau dokumen Word. File akan dibuka dengan penampil bawaan.</div>';
        setTimeout(initFallback, 1200);
      }
    }

    function initPptxFallback(){
      stage.innerHTML = '<div class="msg">Pratinjau slide PowerPoint belum didukung di sini.<br>File akan dibuka dengan penampil bawaan. Untuk tampilan slideshow per-halaman, unggah versi PDF dari file ini.</div>';
      setTimeout(initFallback, 2200);
    }

    async function initPdf(){
      try{
        pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
        const loadingTask = pdfjsLib.getDocument({ url: dataUrl });
        const pdf = await loadingTask.promise;
        let current = 1;
        const total = pdf.numPages;
        const canvas = document.createElement('canvas');
        stage.innerHTML = '';
        stage.classList.add('doc-mode');
        stage.appendChild(canvas);

        async function renderPage(n){
          stage.scrollTop = 0;
          const page = await pdf.getPage(n);
          const viewport0 = page.getViewport({ scale: 1 });
          // Fit lebar layar saja (bukan tinggi) supaya teks tetap besar & jelas;
          // halaman yang panjang akan discroll, bukan diperkecil semua.
          const maxWidthPx = Math.min(window.innerWidth - 40, 900);
          const displayScale = Math.max(maxWidthPx / viewport0.width, 0.1);
          const dpr = window.devicePixelRatio || 1;
          const renderScale = displayScale * dpr;
          const viewport = page.getViewport({ scale: renderScale });
          canvas.width = viewport.width;
          canvas.height = viewport.height;
          canvas.style.width = (viewport.width / dpr) + 'px';
          canvas.style.height = (viewport.height / dpr) + 'px';
          const ctx = canvas.getContext('2d');
          await page.render({ canvasContext: ctx, viewport }).promise;
          document.getElementById('pageIndicator').textContent = n + ' / ' + total;
          document.getElementById('prevBtn').disabled = n <= 1;
          document.getElementById('nextBtn').disabled = n >= total;
        }

        setCtrl('<button id="prevBtn">&larr; Sebelumnya</button><span id="pageIndicator">1 / ' + total + '</span><button id="nextBtn">Berikutnya &rarr;</button>');
        document.getElementById('prevBtn').onclick = () => { if(current > 1){ current--; renderPage(current); } };
        document.getElementById('nextBtn').onclick = () => { if(current < total){ current++; renderPage(current); } };
        window.addEventListener('keydown', (e) => {
          if(e.key === 'ArrowRight') document.getElementById('nextBtn').click();
          if(e.key === 'ArrowLeft') document.getElementById('prevBtn').click();
        });
        renderPage(current);
      }catch(err){
        console.error(err);
        stage.innerHTML = '<div class="msg">Gagal memuat pratinjau PDF. File akan dibuka dengan penampil bawaan.</div>';
        setTimeout(initFallback, 1200);
      }
    }

    if(isPdf) initPdf();
    else if(isImage) initImage();
    else if(isDocx) initDocx();
    else if(isPptx) initPptxFallback();
    else initFallback();
  <\/script>
</body></html>`;
  w.document.write(html);
  w.document.close();
}

export function populateLkpdSelects(){
  const kSel = document.getElementById('lkpdKelas');
  const mSel = document.getElementById('lkpdMapel');
  if(kSel) kSel.innerHTML = appState.kelasList.map(k => `<option value="${k}">${k}</option>`).join('');
  if(mSel) mSel.innerHTML = appState.mapelList.map(m => `<option value="${m.code}">${m.label}</option>`).join('');
}

export function toggleLkpdForm(){
  const el = document.getElementById('lkpdFormWrap');
  if(!el) return;
  populateLkpdSelects();
  el.style.display = el.style.display === 'none' ? 'block' : 'none';
}

export function uploadLkpd(){
  const judul = document.getElementById('lkpdJudul').value.trim();
  const mapel = document.getElementById('lkpdMapel').value;
  const kelas = '';
  const jenis = document.getElementById('lkpdJenis').value;
  const fileInput = document.getElementById('lkpdFile');
  const file = fileInput.files[0];

  if(!judul){ alert('Judul dokumen wajib diisi.'); return; }
  if(!file){ alert('Pilih file untuk diunggah.'); return; }
  if(file.size > 8 * 1024 * 1024){ alert('Ukuran file maksimal 8MB.'); return; }

  const reader = new FileReader();
  reader.onload = async function(e){
    const localId = Date.now();
    const tanggal = new Date().toISOString().slice(0,10);
    const dataUrl = e.target.result;

    const { data: inserted, error } = await sb.from('lkpd_dokumen').insert({
      local_id: localId,
      judul, mapel, kelas, jenis,
      filename: file.name,
      filetype: file.type,
      size: file.size,
      data_url: dataUrl,
      tanggal
    }).select().single();
    if(error){ console.error('Gagal simpan dokumen ke Supabase:', error); alert('Gagal menyimpan dokumen ke server.\n\nDetail: ' + (error.message || error.code || 'tidak diketahui')); return; }

    appState.lkpdList.unshift({
      id: localId,
      dbId: inserted.id,
      judul, mapel, kelas, jenis,
      filename: file.name,
      filetype: file.type,
      size: file.size,
      dataUrl,
      tanggal
    });
    document.getElementById('lkpdJudul').value = '';
    fileInput.value = '';
    document.getElementById('lkpdFormWrap').style.display = 'none';
    renderLkpd();
  };
  reader.onerror = function(){ alert('Gagal membaca file.'); };
  reader.readAsDataURL(file);
}

export function viewLkpd(id){
  const doc = appState.lkpdList.find(r => r.id === id);
  if(!doc) return;
  const w = window.open();
  if(!w){ alert('Popup diblokir. Izinkan popup untuk melihat dokumen.'); return; }
  gmWithDoc(doc, d => w.document.write(`<iframe src="${d.dataUrl}" style="border:none;width:100%;height:100vh;"></iframe>`), w);
}

export function downloadLkpd(id){
  const doc = appState.lkpdList.find(r => r.id === id);
  if(!doc) return;
  gmWithDoc(doc, d => downloadDataUrl(d.dataUrl, d.filename || (d.judul + '.pdf')));
}

export async function removeLkpd(id){
  const doc = appState.lkpdList.find(r => r.id === id);
  if(doc && doc.dbId){
    const { error } = await sb.from('lkpd_dokumen').delete().eq('id', doc.dbId);
    if(error){ console.error('Gagal hapus dokumen dari Supabase:', error); alert('Gagal menghapus dokumen di server.\n\nDetail: ' + (error.message || error.code || 'tidak diketahui')); return; }
  }
  appState.lkpdList = appState.lkpdList.filter(r => r.id !== id);
  renderLkpd();
}

export function renderLkpd(){
  const wrap = document.getElementById('lkpdListWrap');
  const countEl = document.getElementById('lkpdCount');
  if(!wrap) return;
  if(countEl) countEl.textContent = appState.lkpdList.length + ' dokumen';

  if(appState.lkpdList.length === 0 && !(window.__docLoaded && window.__docLoaded.lkpd)){
    wrap.innerHTML = `<div class="jw-empty" style="padding:24px 4px;"><div class="ico">⏳</div><h3>Memuat dokumen…</h3></div>`;
    return;
  }
  if(appState.lkpdList.length === 0){
    wrap.innerHTML = `<div class="jw-empty" style="padding:24px 4px;"><div class="ico">📄</div><h3>Belum ada dokumen</h3><p>Klik "Upload Dokumen" untuk mengunggah LKPD</p></div>`;
    return;
  }

  const sortedList = [...appState.lkpdList].sort((a, b) => extractJudulNumber(a.judul) - extractJudulNumber(b.judul));

  wrap.innerHTML = sortedList.map(r => `
    <div style="display:flex;align-items:center;gap:14px;padding:12px;border:1px solid var(--line-soft);border-radius:10px;margin-bottom:8px;">
      <div style="font-size:24px;flex-shrink:0;">${fileIconFor(r.filetype)}</div>
      <div style="flex:1;min-width:0;">
        <div style="font-size:13.5px;font-weight:700;color:var(--ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${r.judul}</div>
        <div style="font-size:12px;color:var(--ink-faint);margin-top:2px;">
          <span class="mapel-tag">${r.jenis || '-'}</span>
          &nbsp;${mapelLabelFor(r.mapel)} &middot; ${r.tanggal} &middot; ${fmtSize(r.size)}
        </div>
      </div>
      <button class="btn primary" style="padding:6px 12px;" onclick="viewLkpdSlideshow(${r.id})">▶ Slideshow</button>
      <button class="btn" style="padding:6px 12px;" onclick="downloadLkpd(${r.id})">Unduh</button>
      <button class="btn" style="padding:6px 12px;color:#A63A2C;" onclick="removeLkpd(${r.id})">Hapus</button>
    </div>
  `).join('');
}

export function populateAsesmenSelects(){
  const kSel = document.getElementById('asesmenKelas');
  const mSel = document.getElementById('asesmenMapel');
  if(kSel) kSel.innerHTML = appState.kelasList.map(k => `<option value="${k}">${k}</option>`).join('');
  if(mSel) mSel.innerHTML = appState.mapelList.map(m => `<option value="${m.code}">${m.label}</option>`).join('');
}

export function toggleAsesmenForm(){
  const el = document.getElementById('asesmenFormWrap');
  if(!el) return;
  populateAsesmenSelects();
  el.style.display = el.style.display === 'none' ? 'block' : 'none';
}

export function uploadAsesmen(){
  const judul = document.getElementById('asesmenJudul').value.trim();
  const mapel = document.getElementById('asesmenMapel').value;
  const kelas = '';
  const jenis = document.getElementById('asesmenJenis').value;
  const fileInput = document.getElementById('asesmenFile');
  const file = fileInput.files[0];

  if(!judul){ alert('Judul dokumen wajib diisi.'); return; }
  if(!file){ alert('Pilih file untuk diunggah.'); return; }
  if(file.size > 8 * 1024 * 1024){ alert('Ukuran file maksimal 8MB.'); return; }

  const reader = new FileReader();
  reader.onload = async function(e){
    const localId = Date.now();
    const tanggal = new Date().toISOString().slice(0,10);
    const dataUrl = e.target.result;

    const { data: inserted, error } = await sb.from('asesmen_dokumen').insert({
      local_id: localId,
      judul, mapel, kelas, jenis,
      filename: file.name,
      filetype: file.type,
      size: file.size,
      data_url: dataUrl,
      tanggal
    }).select().single();
    if(error){ console.error('Gagal simpan dokumen ke Supabase:', error); alert('Gagal menyimpan dokumen ke server.'); return; }

    appState.asesmenList.unshift({
      id: localId,
      dbId: inserted.id,
      judul, mapel, kelas, jenis,
      filename: file.name,
      filetype: file.type,
      size: file.size,
      dataUrl,
      tanggal
    });
    document.getElementById('asesmenJudul').value = '';
    fileInput.value = '';
    document.getElementById('asesmenFormWrap').style.display = 'none';
    renderAsesmen();
  };
  reader.onerror = function(){ alert('Gagal membaca file.'); };
  reader.readAsDataURL(file);
}

export function viewAsesmen(id){
  const doc = appState.asesmenList.find(r => r.id === id);
  if(!doc) return;
  const w = window.open();
  if(!w){ alert('Popup diblokir. Izinkan popup untuk melihat dokumen.'); return; }
  gmWithDoc(doc, d => w.document.write(`<iframe src="${d.dataUrl}" style="border:none;width:100%;height:100vh;"></iframe>`), w);
}

export function downloadAsesmen(id){
  const doc = appState.asesmenList.find(r => r.id === id);
  if(!doc) return;
  gmWithDoc(doc, d => downloadDataUrl(d.dataUrl, d.filename || (d.judul + '.pdf')));
}

export async function removeAsesmen(id){
  const doc = appState.asesmenList.find(r => r.id === id);
  if(doc && doc.dbId){
    const { error } = await sb.from('asesmen_dokumen').delete().eq('id', doc.dbId);
    if(error){ console.error('Gagal hapus dokumen dari Supabase:', error); alert('Gagal menghapus dokumen di server.'); return; }
  }
  appState.asesmenList = appState.asesmenList.filter(r => r.id !== id);
  renderAsesmen();
}

export function renderAsesmen(){
  const wrap = document.getElementById('asesmenListWrap');
  const countEl = document.getElementById('asesmenCount');
  if(!wrap) return;
  if(countEl) countEl.textContent = appState.asesmenList.length + ' dokumen';

  if(appState.asesmenList.length === 0 && !(window.__docLoaded && window.__docLoaded.asesmen)){
    wrap.innerHTML = `<div class="jw-empty" style="padding:24px 4px;"><div class="ico">⏳</div><h3>Memuat dokumen…</h3></div>`;
    return;
  }
  if(appState.asesmenList.length === 0){
    wrap.innerHTML = `<div class="jw-empty" style="padding:24px 4px;"><div class="ico">📄</div><h3>Belum ada dokumen</h3><p>Klik "Upload Dokumen" untuk mengunggah Assesmen atau Refleksi</p></div>`;
    return;
  }

  wrap.innerHTML = appState.asesmenList.map(r => `
    <div style="display:flex;align-items:center;gap:14px;padding:12px;border:1px solid var(--line-soft);border-radius:10px;margin-bottom:8px;">
      <div style="font-size:24px;flex-shrink:0;">${fileIconFor(r.filetype)}</div>
      <div style="flex:1;min-width:0;">
        <div style="font-size:13.5px;font-weight:700;color:var(--ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${r.judul}</div>
        <div style="font-size:12px;color:var(--ink-faint);margin-top:2px;">
          <span class="mapel-tag">${r.jenis || '-'}</span>
          &nbsp;${mapelLabelFor(r.mapel)} &middot; ${r.tanggal} &middot; ${fmtSize(r.size)}
        </div>
      </div>
      <button class="btn primary" style="padding:6px 12px;" onclick="viewAsesmenSlideshow(${r.id})">▶ Slideshow</button>
      <button class="btn" style="padding:6px 12px;" onclick="downloadAsesmen(${r.id})">Unduh</button>
      <button class="btn" style="padding:6px 12px;color:#A63A2C;" onclick="removeAsesmen(${r.id})">Hapus</button>
    </div>
  `).join('');
}

export const metakogBagianData = [
  { ic: '🔍', warna: 'cyan', judul: 'Kesadaran Pengetahuan', teks: 'Menilai celah pemahaman: konsep yang sudah dikuasai dengan baik dan bagian yang masih membingungkan.' },
  { ic: '🛠️', warna: 'amber', judul: 'Pengelolaan Strategi', teks: 'Menilai pemilihan rute berpikir: strategi yang digunakan saat menghadapi kesulitan dan rencana perbaikannya.' },
  { ic: '🎯', warna: 'green', judul: 'Pemantauan Hasil & Koreksi Diri', teks: 'Menilai validasi mandiri: tingkat keyakinan terhadap hasil kerja dan kelemahan yang masih bisa diperbaiki.' }
];

export function renderMetakogBagianGrid(){
  const el = document.getElementById('metakogBagianGrid');
  if(el) el.innerHTML = metakogBagianData.map(mendalamCardHtml).join('');
}

export function buildLembarMetakognitifHtml(){
  const isian = () => `<div class="isian"></div>`;
  return `
  <!DOCTYPE html>
  <html lang="id">
  <head>
  <meta charset="UTF-8">
  <title>Lembar Refleksi Metakognitif</title>
  <style>
    @page{ size:A4; margin:20mm 16mm; }
    *{ box-sizing:border-box; }
    body{ font-family:Arial, Helvetica, sans-serif; color:#1a1a1a; font-size:12.5px; line-height:1.55; padding:16px 18px; margin:0; }
    h1{ font-size:17px; margin:0 0 2px; }
    .sub{ font-size:11.5px; color:#555; margin:0 0 16px; }
    .meta{ display:flex; gap:24px; flex-wrap:wrap; margin-bottom:18px; }
    .meta div{ flex:1; min-width:150px; border-bottom:1px solid #333; padding-bottom:4px; font-size:12.5px; }
    .meta span{ color:#555; font-size:11px; display:block; margin-bottom:10px; }
    section{ margin-bottom:16px; page-break-inside:avoid; }
    section h2{ font-size:13.5px; margin:0 0 8px; padding-bottom:4px; border-bottom:1.5px solid #222; }
    .q{ margin-bottom:12px; }
    .q p{ margin:0 0 4px; font-weight:600; }
    .isian{ border-bottom:1px dotted #666; height:20px; margin-bottom:6px; }
    .isian:last-child{ margin-bottom:0; }
    .choices{ display:flex; gap:18px; margin:4px 0 8px; font-size:12.5px; }
    .choices span::before{ content:"☐ "; }
    @media print{ body{ padding:0; } }
  </style>
  </head>
  <body>
    <h1>Lembar Refleksi Metakognitif</h1>
    <div class="sub">(Evaluasi Proses Berpikir)</div>

    <div class="meta">
      <div><span>Nama</span>&nbsp;</div>
      <div><span>Tanggal</span>&nbsp;</div>
      <div><span>LKPD</span>&nbsp;</div>
    </div>

    <section>
      <h2>🔍 Bagian 1: Kesadaran Pengetahuan (Target: Menilai Celah Pemahaman)</h2>
      <div class="q">
        <p>1. Tuliskan 1 konsep atau bagian dari tugas ini yang sudah benar-benar Anda kuasai dengan sangat baik!</p>
        ${isian()}${isian()}
      </div>
      <div class="q">
        <p>2. Bagian mana dari tugas ini yang menurut Anda paling membingungkan atau membuat Anda ragu-ragu? Mengapa bagian itu terasa sulit?</p>
        ${isian()}${isian()}
      </div>
    </section>

    <section>
      <h2>🛠️ Bagian 2: Pengelolaan Strategi (Target: Menilai Pemilihan Rute Berpikir)</h2>
      <div class="q">
        <p>1. Saat Anda menghadapi bagian yang sulit tersebut, apa tindakan atau strategi yang Anda lakukan untuk mengatasinya? (Contoh: mencari referensi tambahan, mengubah cara hitung, berdiskusi, dll.)</p>
        ${isian()}${isian()}
      </div>
      <div class="q">
        <p>2. Jika Anda harus mengulang kembali tugas ini dari awal, apakah Anda akan menggunakan cara yang sama atau mengubah strategi Anda? Jelaskan alasannya!</p>
        ${isian()}${isian()}
      </div>
    </section>

    <section>
      <h2>🎯 Bagian 3: Pemantauan Hasil &amp; Koreksi Diri (Target: Menilai Validasi Mandiri)</h2>
      <div class="q">
        <p>1. Berapa tingkat keyakinan Anda terhadap kebenaran/keberhasilan hasil tugas ini?</p>
        <div class="choices"><span>Sangat Yakin</span><span>Cukup Yakin</span><span>Kurang Yakin</span></div>
        <p style="font-weight:600;">Alasan:</p>
        ${isian()}${isian()}
      </div>
      <div class="q">
        <p>2. Tuliskan 1 kelemahan dari hasil kerja Anda yang menurut Anda masih bisa diperbaiki jika Anda memiliki waktu ekstra!</p>
        ${isian()}${isian()}
      </div>
    </section>
  </body>
  </html>`;
}

// Menampilkan pratinjau lembar refleksi di dalam modal terlebih dahulu,
// baru dicetak lewat tombol "Cetak" di footer modal.
export function cetakLembarMetakognitif(){
  const overlay = document.getElementById('metakogModalOverlay');
  const frame = document.getElementById('metakogPreviewFrame');
  if(!overlay || !frame) return;
  frame.srcdoc = buildLembarMetakognitifHtml();
  overlay.classList.add('open');
}

export function closeMetakogPreview(){
  const overlay = document.getElementById('metakogModalOverlay');
  if(overlay) overlay.classList.remove('open');
}

export function printMetakogPreview(){
  const frame = document.getElementById('metakogPreviewFrame');
  if(!frame || !frame.contentWindow) return;
  frame.contentWindow.focus();
  frame.contentWindow.print();
}

export function populateMediaSelects(){
  const kSel = document.getElementById('mediaKelas');
  const mSel = document.getElementById('mediaMapel');
  if(kSel) kSel.innerHTML = appState.kelasList.map(k => `<option value="${k}">${k}</option>`).join('');
  if(mSel) mSel.innerHTML = appState.mapelList.map(m => `<option value="${m.code}">${m.label}</option>`).join('');
}

export function toggleMediaForm(){
  const el = document.getElementById('mediaFormWrap');
  if(!el) return;
  populateMediaSelects();
  el.style.display = el.style.display === 'none' ? 'block' : 'none';
}

export function uploadMedia(){
  const judul = document.getElementById('mediaJudul').value.trim();
  const mapel = document.getElementById('mediaMapel').value;
  const kelas = '';
  const jenis = document.getElementById('mediaJenis').value;
  const fileInput = document.getElementById('mediaFile');
  const file = fileInput.files[0];

  if(!judul){ alert('Judul media wajib diisi.'); return; }
  if(!file){ alert('Pilih file untuk diunggah.'); return; }
  if(file.size > 8 * 1024 * 1024){ alert('Ukuran file maksimal 8MB.'); return; }

  const reader = new FileReader();
  reader.onload = async function(e){
    const localId = Date.now();
    const tanggal = new Date().toISOString().slice(0,10);
    const dataUrl = e.target.result;

    const { data: inserted, error } = await sb.from('media_dokumen').insert({
      local_id: localId,
      judul, mapel, kelas, jenis,
      filename: file.name,
      filetype: file.type,
      size: file.size,
      data_url: dataUrl,
      tanggal
    }).select().single();
    if(error){ console.error('Gagal simpan media ke Supabase:', error); alert('Gagal menyimpan media ke server.'); return; }

    appState.mediaList.unshift({
      id: localId,
      dbId: inserted.id,
      judul, mapel, kelas, jenis,
      filename: file.name,
      filetype: file.type,
      size: file.size,
      dataUrl,
      tanggal
    });
    document.getElementById('mediaJudul').value = '';
    fileInput.value = '';
    document.getElementById('mediaFormWrap').style.display = 'none';
    renderMedia();
  };
  reader.onerror = function(){ alert('Gagal membaca file.'); };
  reader.readAsDataURL(file);
}

export function viewMedia(id){
  const doc = appState.mediaList.find(r => r.id === id);
  if(!doc) return;
  const w = window.open();
  if(!w){ alert('Popup diblokir. Izinkan popup untuk melihat media.'); return; }
  if(doc.filetype && doc.filetype.includes('image')){
    w.document.write(`<img src="${doc.dataUrl}" style="max-width:100%;display:block;margin:0 auto;">`);
  } else if(doc.filetype && doc.filetype.includes('video')){
    w.document.write(`<video src="${doc.dataUrl}" controls style="width:100%;height:100vh;background:#000;"></video>`);
  } else if(doc.filetype && doc.filetype.includes('audio')){
    w.document.write(`<div style="display:flex;align-items:center;justify-content:center;height:100vh;font-family:sans-serif;"><audio src="${doc.dataUrl}" controls></audio></div>`);
  } else {
    w.document.write(`<iframe src="${doc.dataUrl}" style="border:none;width:100%;height:100vh;"></iframe>`);
  }
}

export function downloadMedia(id){
  const doc = appState.mediaList.find(r => r.id === id);
  if(!doc) return;
  downloadDataUrl(doc.dataUrl, doc.filename || doc.judul);
}

export async function removeMedia(id){
  const doc = appState.mediaList.find(r => r.id === id);
  if(doc && doc.dbId){
    const { error } = await sb.from('media_dokumen').delete().eq('id', doc.dbId);
    if(error){ console.error('Gagal hapus media dari Supabase:', error); alert('Gagal menghapus media di server.'); return; }
  }
  appState.mediaList = appState.mediaList.filter(r => r.id !== id);
  renderMedia();
}

export function renderMedia(){
  const wrap = document.getElementById('mediaListWrap');
  const countEl = document.getElementById('mediaCount');
  if(!wrap) return;
  if(countEl) countEl.textContent = appState.mediaList.length + ' media';

  if(appState.mediaList.length === 0){
    wrap.innerHTML = `<div class="jw-empty" style="padding:24px 4px;"><div class="ico">🎬</div><h3>Belum ada media</h3><p>Klik "Upload Media" untuk mengunggah media pembelajaran</p></div>`;
    return;
  }

  wrap.innerHTML = appState.mediaList.map(r => `
    <div style="display:flex;align-items:center;gap:14px;padding:12px;border:1px solid var(--line-soft);border-radius:10px;margin-bottom:8px;">
      ${r.filetype && r.filetype.includes('image')
        ? `<img src="${r.dataUrl}" style="width:44px;height:44px;object-fit:cover;border-radius:8px;flex-shrink:0;">`
        : `<div style="font-size:24px;flex-shrink:0;">${fileIconFor(r.filetype)}</div>`}
      <div style="flex:1;min-width:0;">
        <div style="font-size:13.5px;font-weight:700;color:var(--ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${r.judul}</div>
        <div style="font-size:12px;color:var(--ink-faint);margin-top:2px;">
          <span class="mapel-tag">${r.jenis || '-'}</span>
          &nbsp;${mapelLabelFor(r.mapel)} &middot; ${r.tanggal} &middot; ${fmtSize(r.size)}
        </div>
      </div>
      <button class="btn primary" style="padding:6px 12px;" onclick="viewMediaSlideshow(${r.id})">▶ Slideshow</button>
      <button class="btn" style="padding:6px 12px;" onclick="downloadMedia(${r.id})">Unduh</button>
      <button class="btn" style="padding:6px 12px;color:#A63A2C;" onclick="removeMedia(${r.id})">Hapus</button>
    </div>
  `).join('');
}

// Konstanta modul juga ditempelkan ke window (agar bisa diperiksa lewat console, sama seperti skrip asli).
Object.assign(window, {
  metakogBagianData
});
