// File: 02-versi-react-src/src/legacy/arsip.js
// Arsip Tahun Pelajaran + Laporan PDF Absensi & Nilai (bulanan, semester, satu tahun).

import {
  appState, attendanceKey, nilaiFormatifByKelas, nilaiSumatifByKelas, ptsPasByKelas
} from './state.js';
import {
  bulanFull, drawTtdWaliKelas, getEffectiveSchoolDays, getSchoolDays, KKM, predikatFor
} from './utils.js';
import { switchTo } from './navigasi.js';
import { sb } from './supabase.js';
import { REKAP_BULAN_SEMESTER } from './kehadiran.js';
import { jwConfig } from './jurnal.js';

/* ============================================================
   Arsip Tahun Pelajaran + Laporan PDF (Absensi & Nilai)
   - Arsip: IndexedDB di browser (+ ekspor/impor .json)
   - Laporan: bulanan, semester, satu tahun (sumber: data saat ini atau arsip)
   ============================================================ */
export function initArsip() {
  'use strict';

  /* ---------- util ---------- */
  var FORMAT = 'sijago-arsip-v1';
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
  function $(id){ return document.getElementById(id); }
  function taNow(){ var n = new Date(); return n.getMonth() >= 6 ? n.getFullYear() : n.getFullYear() - 1; }
  function taOptions(sel){
    var m = taNow(), o = '';
    for(var y = m - 3; y <= m + 1; y++) o += '<option value="' + y + '"' + (y === sel ? ' selected' : '') + '>' + y + '/' + (y + 1) + '</option>';
    return o;
  }
  function fmtTgl(iso){
    try{ return new Date(iso).toLocaleString('id-ID', { dateStyle:'medium', timeStyle:'short' }); }catch(e){ return iso; }
  }
  function fmtSize(n){ return n > 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB'; }
  function setMsg(id, msg, err){
    var el = $(id); if(!el) return;
    el.style.color = err ? '#dc2626' : 'var(--green)';
    el.textContent = msg;
  }

  /* ---------- penyimpanan: Supabase (utama) + IndexedDB (cadangan lokal) ---------- */
  var SB_TABLE = 'arsip_tahun_pelajaran';
  var SQL_SETUP =
"create table if not exists public.arsip_tahun_pelajaran (\n" +
"  id text primary key,\n" +
"  ta integer not null,\n" +
"  ta_label text not null,\n" +
"  saved_at timestamptz not null default now(),\n" +
"  kelas_count integer default 0,\n" +
"  siswa_count integer default 0,\n" +
"  absen_count integer default 0,\n" +
"  nilai_count integer default 0,\n" +
"  size_bytes integer default 0,\n" +
"  kelas_info jsonb default '[]'::jsonb,\n" +
"  data jsonb not null\n" +
");\n\n" +
"alter table public.arsip_tahun_pelajaran enable row level security;\n" +
"drop policy if exists \"arsip_all\" on public.arsip_tahun_pelajaran;\n" +
"create policy \"arsip_all\" on public.arsip_tahun_pelajaran\n" +
"  for all to anon, authenticated using (true) with check (true);\n\n" +
"notify pgrst, 'reload schema';";
  var serverState = 'unknown', serverErr = '';     // 'ok' | 'missing' | 'error'
  var arsipCache = [];

  var DB = 'sijago_arsip', STORE = 'arsip';
  function openDb(){
    return new Promise(function(res, rej){
      if(!window.indexedDB){ rej(new Error('Browser ini tidak mendukung penyimpanan lokal (IndexedDB).')); return; }
      var r = indexedDB.open(DB, 1);
      r.onupgradeneeded = function(){ r.result.createObjectStore(STORE, { keyPath:'id' }); };
      r.onsuccess = function(){ res(r.result); };
      r.onerror = function(){ rej(r.error); };
    });
  }
  function tx(mode, fn){
    return openDb().then(function(db){
      return new Promise(function(res, rej){
        var t = db.transaction(STORE, mode), rq = fn(t.objectStore(STORE));
        t.oncomplete = function(){ res(rq ? rq.result : undefined); };
        t.onerror = t.onabort = function(){ rej(t.error); };
      });
    });
  }
  function dbAll(){ return tx('readonly', function(s){ return s.getAll(); }); }
  function dbPut(o){ return tx('readwrite', function(s){ return s.put(o); }); }
  function dbDel(id){ return tx('readwrite', function(s){ return s.delete(id); }); }

  function isMissing(err){
    return /PGRST205|42P01|Could not find the table|does not exist|schema cache/i.test(((err && err.message) || '') + ' ' + ((err && err.code) || ''));
  }
  function kelasInfoOf(a){
    return a.kelasList.map(function(k){ return { k: k, n: (a.students[k] || []).length }; }).filter(function(x){ return x.n; });
  }
  function metaFromSnap(a, where){
    return { id: a.id, ta: a.ta, taLabel: a.taLabel, savedAt: a.savedAt, stats: statArsip(a),
      size: JSON.stringify(a).length, kelasInfo: kelasInfoOf(a), where: where, _local: where === 'lokal' ? a : null };
  }
  function loadArsip(){
    var local = [];
    return dbAll().catch(function(){ return []; }).then(function(l){
      local = (l || []).map(function(a){ return metaFromSnap(a, 'lokal'); });
      if(typeof sb === 'undefined'){ serverState = 'error'; serverErr = 'Koneksi Supabase tidak tersedia.'; return []; }
      return sb.from(SB_TABLE)
        .select('id,ta,ta_label,saved_at,kelas_count,siswa_count,absen_count,nilai_count,size_bytes,kelas_info')
        .order('ta', { ascending: false })
        .then(function(r){
          if(r.error){
            if(isMissing(r.error)) serverState = 'missing'; else { serverState = 'error'; serverErr = r.error.message || String(r.error); }
            return [];
          }
          serverState = 'ok';
          return (r.data || []).map(function(x){
            return { id: x.id, ta: x.ta, taLabel: x.ta_label, savedAt: x.saved_at,
              stats: { kls: x.kelas_count, siswa: x.siswa_count, absen: x.absen_count, nilai: x.nilai_count },
              size: x.size_bytes, kelasInfo: x.kelas_info || [], where: 'server' };
          });
        });
    }).catch(function(e){ serverState = 'error'; serverErr = (e && e.message) || String(e); return []; })
    .then(function(server){
      var ids = {}; server.forEach(function(x){ ids[x.id] = 1; });
      arsipCache = server.concat(local.filter(function(x){ return !ids[x.id]; })).sort(function(a, b){ return b.ta - a.ta; });
      return arsipCache;
    });
  }
  function getFull(meta){
    if(meta.where === 'lokal') return Promise.resolve(meta._local);
    return sb.from(SB_TABLE).select('data').eq('id', meta.id).maybeSingle().then(function(r){
      if(r.error) throw r.error;
      if(!r.data) throw new Error('Arsip tidak ditemukan di server.');
      return r.data.data;
    });
  }
  function putServer(snap){
    var s = statArsip(snap);
    return sb.from(SB_TABLE).upsert({
      id: snap.id, ta: snap.ta, ta_label: snap.taLabel, saved_at: snap.savedAt,
      kelas_count: s.kls, siswa_count: s.siswa, absen_count: s.absen, nilai_count: s.nilai,
      size_bytes: JSON.stringify(snap).length, kelas_info: kelasInfoOf(snap), data: snap
    }, { onConflict: 'id' }).then(function(r){ if(r.error) throw r.error; });
  }
  function delServer(id){
    return sb.from(SB_TABLE).delete().eq('id', id).then(function(r){ if(r.error) throw r.error; });
  }

  /* ---------- snapshot data ---------- */
  function inTA(key, ta){
    var p = key.split('|'), b = p[1], th = parseInt(p[2], 10);
    if(REKAP_BULAN_SEMESTER.Ganjil.indexOf(b) > -1) return th === ta;
    if(REKAP_BULAN_SEMESTER.Genap.indexOf(b) > -1) return th === ta + 1;
    return false;
  }
  function liveSnapshot(ta, clone){
    var src = {
      format: FORMAT, id: String(ta), ta: ta, taLabel: ta + '/' + (ta + 1),
      savedAt: new Date().toISOString(), kelasList: appState.kelasList.slice(),
      students: {}, attendance: {}, sumatif: {}, formatif: {}, ptspas: {},
      range: { sumatif: [appState.sumatifModulDari, appState.sumatifModulSampai], formatif: [appState.formatifModulDari, appState.formatifModulSampai] },
      bulanMap: (typeof appState.nilaiBulanMap !== 'undefined') ? appState.nilaiBulanMap : {},
      guru: { nama: (typeof jwConfig !== 'undefined' && jwConfig.nama) || '', nip: (typeof jwConfig !== 'undefined' && jwConfig.nip) || '' }
    };
    appState.kelasList.forEach(function(k){
      src.students[k] = (appState.studentsByKelas[k] || []).map(function(s){ return { id:s.id, name:s.name, gender:s.gender }; });
      var att = appState.attendanceByKelas[k] || {}, a = {};
      Object.keys(att).forEach(function(key){ if(inTA(key, ta)) a[key] = att[key]; });
      src.attendance[k] = a;
      src.sumatif[k] = nilaiSumatifByKelas[k] || { Ganjil:{}, Genap:{} };
      src.formatif[k] = nilaiFormatifByKelas[k] || { Ganjil:{}, Genap:{} };
      src.ptspas[k] = ptsPasByKelas[k] || { Ganjil:{}, Genap:{} };
    });
    return clone ? JSON.parse(JSON.stringify(src)) : src;
  }
  function statArsip(a){
    var kls = 0, siswa = 0, absen = 0, nilai = 0;
    a.kelasList.forEach(function(k){
      var n = (a.students[k] || []).length;
      if(n){ kls++; siswa += n; }
      absen += Object.keys(a.attendance[k] || {}).length;
      ['sumatif', 'formatif'].forEach(function(j){
        var r = a[j][k] || {};
        ['Ganjil', 'Genap'].forEach(function(s){ nilai += Object.keys(r[s] || {}).length; });
      });
    });
    return { kls: kls, siswa: siswa, absen: absen, nilai: nilai };
  }

  /* ---------- perhitungan dari snapshot ---------- */
  function f1(v){ return v === null ? '-' : v.toFixed(1); }
  function f0(v){ return v === null ? '-' : String(Math.round(v)); }
  function rng(a, b){ var r = []; for(var m = a; m <= b; m++) r.push(m); return r; }
  function rataMod(store, sid, moduls){
    if(!moduls.length) return null;
    var sum = 0, c = 0, last = -1;
    moduls.forEach(function(m, i){
      var v = store[sid + '|' + m];
      if(v !== undefined && v !== null && v !== '' && !isNaN(Number(v))){ sum += Number(v); c++; last = i; }
    });
    return c ? sum / (last + 1) : null;   // pembagi = sampai modul terakhir yang terisi
  }
  function komp(src, k, sid, sem){
    var F = (src.formatif[k] || {})[sem] || {}, S = (src.sumatif[k] || {})[sem] || {};
    var P = (((src.ptspas[k] || {})[sem]) || {})[sid] || {};
    var rf = rataMod(F, sid, rng(src.range.formatif[0], src.range.formatif[1]));
    var rs = rataMod(S, sid, rng(src.range.sumatif[0], src.range.sumatif[1]));
    var pts = (P.pts !== undefined && P.pts !== null) ? P.pts : null;
    var pas = (P.pas !== undefined && P.pas !== null) ? P.pas : null;
    var comps = [rf, rs, pts, pas].filter(function(v){ return v !== null; });
    var akhir = comps.length ? Math.round(comps.reduce(function(a, b){ return a + b; }, 0) / comps.length) : null;
    return { rf: rf, rs: rs, pts: pts, pas: pas, akhir: akhir };
  }
  function bulanModul(src, jenis, sem, modul){
    var saved = src.bulanMap && src.bulanMap[jenis] && src.bulanMap[jenis][sem] && src.bulanMap[jenis][sem][modul];
    var list = REKAP_BULAN_SEMESTER[sem];
    if(saved && list.indexOf(saved) > -1) return saved;
    var d = src.range[jenis][0], s = src.range[jenis][1], n = s - d + 1;
    return list[Math.min(list.length - 1, Math.floor((modul - d) * list.length / n))];
  }
  function modulDiBulan(src, jenis, sem, bulan){
    return rng(src.range[jenis][0], src.range[jenis][1]).filter(function(m){ return bulanModul(src, jenis, sem, m) === bulan; });
  }
  function sia(src, k, sid, bulan, tahun){
    var att = src.attendance[k] || {}, S = 0, I = 0, A = 0;
    var days = getEffectiveSchoolDays(getSchoolDays(bulan, tahun), bulan, tahun);
    days.forEach(function(o){
      var st = att[attendanceKey(sid, bulan, tahun, o.d)];
      if(st === 'S') S++; else if(st === 'I') I++; else if(st === 'A') A++;
    });
    return { S: S, I: I, A: A, hef: days.length };
  }
  function siaSem(src, k, sid, sem){
    var tahun = sem === 'Ganjil' ? src.ta : src.ta + 1, t = { S:0, I:0, A:0, hef:0 };
    REKAP_BULAN_SEMESTER[sem].forEach(function(b){
      var c = sia(src, k, sid, b, tahun);
      t.S += c.S; t.I += c.I; t.A += c.A; t.hef += c.hef;
    });
    return t;
  }
  function pct(c){ return c.hef > 0 ? (((c.hef - c.S - c.I - c.A) / c.hef) * 100).toFixed(1) + '%' : '-'; }
  // periode yang belum berjalan (hari efektif 0) ditampilkan "-", bukan 0
  function n0(v, hef){ return hef > 0 ? v : '-'; }
  function predText(v){
    if(v === null) return '-';
    return predikatFor(v).grade + ' \u00b7 ' + (v >= KKM ? 'Tuntas' : 'Belum');
  }
  function jk(s){ return s.gender === 'P' ? 'P' : 'L'; }

  /* ---------- warna ---------- */
  var C_GANJIL = [15, 26, 43], C_GENAP = [109, 74, 224], C_TEAL = [15, 132, 148], C_GENAP2 = [76, 48, 176];
  function mix(c){ return c.map(function(v){ return Math.round(v + (255 - v) * 0.16); }); }

  /* ---------- pembuat tabel/section ---------- */
  function identCols(acc, namaW){
    return [
      { t:'No', w:9, a:'c', gc:acc },
      { t:'Nama Siswa', w:namaW, a:'l', gc:acc },
      { t:'JK', w:8, a:'c', gc:acc },
      { t:'Nomor Induk', w:30, a:'c', gc:acc }
    ];
  }
  function secBulan(src, k, sem, bulan){
    var tahun = sem === 'Ganjil' ? src.ta : src.ta + 1;
    var acc = sem === 'Ganjil' ? C_GANJIL : C_GENAP, acc2 = sem === 'Ganjil' ? C_TEAL : C_GENAP2;
    var F = (src.formatif[k] || {})[sem] || {}, S = (src.sumatif[k] || {})[sem] || {};
    var mF = modulDiBulan(src, 'formatif', sem, bulan), mS = modulDiBulan(src, 'sumatif', sem, bulan);
    var cols = identCols(acc, 73).concat([
      { t:'Hari Efektif', w:20, a:'c', g:'ABSENSI', gc:acc },
      { t:'Sakit', w:14, a:'c', g:'ABSENSI', gc:acc, b0:true },
      { t:'Izin', w:14, a:'c', g:'ABSENSI', gc:acc, b0:true },
      { t:'Alpha', w:14, a:'c', g:'ABSENSI', gc:acc, b0:true, red:true },
      { t:'% Hadir', w:18, a:'c', g:'ABSENSI', gc:acc },
      { t:'Rata Formatif', w:24, a:'c', g:'NILAI', gc:acc2 },
      { t:'Rata Sumatif', w:24, a:'c', g:'NILAI', gc:acc2 },
      { t:'Nilai Bulan', w:22, a:'c', g:'NILAI', gc:acc2, kkm:true, bold:true }
    ]);
    var rows = (src.students[k] || []).map(function(s, i){
      var a = sia(src, k, s.id, bulan, tahun);
      var rf = rataMod(F, s.id, mF), rs = rataMod(S, s.id, mS);
      var cs = [rf, rs].filter(function(v){ return v !== null; });
      var nb = cs.length ? cs.reduce(function(x, y){ return x + y; }, 0) / cs.length : null;
      return [i + 1, s.name, jk(s), s.id, n0(a.hef, a.hef), n0(a.S, a.hef), n0(a.I, a.hef), n0(a.A, a.hef), pct(a), f1(rf), f1(rs), f0(nb)];
    });
    return { cols: cols, rows: rows, hc: acc, ttd: true,
      note: 'Formatif: modul ' + (mF.length ? mF.join(', ') : '-') + '  |  Sumatif: modul ' + (mS.length ? mS.join(', ') : '-') + '  |  % Hadir = (hari efektif - S - I - A) / hari efektif  |  KKM ' + KKM };
  }
  function secSemester(src, k, sem){
    var acc = sem === 'Ganjil' ? C_GANJIL : C_GENAP, acc2 = sem === 'Ganjil' ? C_TEAL : C_GENAP2;
    var cols = [
      { t:'No', w:9, a:'c', gc:acc }, { t:'Nama Siswa', w:56, a:'l', gc:acc },
      { t:'JK', w:8, a:'c', gc:acc }, { t:'Nomor Induk', w:30, a:'c', gc:acc },
      { t:'Sakit', w:12, a:'c', g:'ABSENSI', gc:acc, b0:true },
      { t:'Izin', w:12, a:'c', g:'ABSENSI', gc:acc, b0:true },
      { t:'Alpha', w:12, a:'c', g:'ABSENSI', gc:acc, b0:true, red:true },
      { t:'Total', w:14, a:'c', g:'ABSENSI', gc:acc },
      { t:'% Hadir', w:16, a:'c', g:'ABSENSI', gc:acc },
      { t:'Rata Formatif', w:19, a:'c', g:'NILAI', gc:acc2 },
      { t:'Rata Sumatif', w:19, a:'c', g:'NILAI', gc:acc2 },
      { t:'PTS', w:13, a:'c', g:'NILAI', gc:acc2 },
      { t:'PAS', w:13, a:'c', g:'NILAI', gc:acc2 },
      { t:'Nilai Akhir', w:18, a:'c', g:'NILAI', gc:acc2, kkm:true, bold:true },
      { t:'Predikat', w:26, a:'c', g:'NILAI', gc:acc2 }
    ];
    var rows = (src.students[k] || []).map(function(s, i){
      var a = siaSem(src, k, s.id, sem), n = komp(src, k, s.id, sem);
      return [i + 1, s.name, jk(s), s.id, n0(a.S, a.hef), n0(a.I, a.hef), n0(a.A, a.hef), n0(a.S + a.I + a.A, a.hef), pct(a), f1(n.rf), f1(n.rs), f0(n.pts), f0(n.pas), f0(n.akhir), predText(n.akhir)];
    });
    return { cols: cols, rows: rows, hc: acc,
      note: 'Rata Formatif/Sumatif = jumlah nilai / nomor modul terakhir yang terisi  |  Nilai Akhir = rata-rata komponen terisi (R.Formatif, R.Sumatif, PTS, PAS)  |  KKM ' + KKM };
  }
  function secTahun(src, k){
    var cols = [
      { t:'No', w:9, a:'c', gc:C_TEAL }, { t:'Nama Siswa', w:60, a:'l', gc:C_TEAL }, { t:'JK', w:8, a:'c', gc:C_TEAL }
    ];
    [['Ganjil', C_GANJIL, 'SEMESTER 1 (GANJIL)'], ['Genap', C_GENAP, 'SEMESTER 2 (GENAP)']].forEach(function(x){
      cols.push({ t:'Sakit', w:12, a:'c', g:x[2], gc:x[1], b0:true });
      cols.push({ t:'Izin', w:12, a:'c', g:x[2], gc:x[1], b0:true });
      cols.push({ t:'Alpha', w:12, a:'c', g:x[2], gc:x[1], b0:true, red:true });
      cols.push({ t:'Nilai', w:16, a:'c', g:x[2], gc:x[1], kkm:true, bold:true });
    });
    cols.push({ t:'Sakit', w:12, a:'c', g:'SETAHUN', gc:C_TEAL, b0:true });
    cols.push({ t:'Izin', w:12, a:'c', g:'SETAHUN', gc:C_TEAL, b0:true });
    cols.push({ t:'Alpha', w:12, a:'c', g:'SETAHUN', gc:C_TEAL, b0:true, red:true });
    cols.push({ t:'% Hadir', w:17, a:'c', g:'SETAHUN', gc:C_TEAL });
    cols.push({ t:'Rata Nilai', w:17, a:'c', g:'SETAHUN', gc:C_TEAL, kkm:true, bold:true });
    cols.push({ t:'Predikat', w:26, a:'c', g:'SETAHUN', gc:C_TEAL });
    var rows = (src.students[k] || []).map(function(s, i){
      var g = siaSem(src, k, s.id, 'Ganjil'), n = siaSem(src, k, s.id, 'Genap');
      var kg = komp(src, k, s.id, 'Ganjil'), kn = komp(src, k, s.id, 'Genap');
      var tot = { S: g.S + n.S, I: g.I + n.I, A: g.A + n.A, hef: g.hef + n.hef };
      var ak = [kg.akhir, kn.akhir].filter(function(v){ return v !== null; });
      var rt = ak.length ? ak.reduce(function(x, y){ return x + y; }, 0) / ak.length : null;
      return [i + 1, s.name, jk(s), n0(g.S, g.hef), n0(g.I, g.hef), n0(g.A, g.hef), f0(kg.akhir), n0(n.S, n.hef), n0(n.I, n.hef), n0(n.A, n.hef), f0(kn.akhir),
        n0(tot.S, tot.hef), n0(tot.I, tot.hef), n0(tot.A, tot.hef), pct(tot), f0(rt), predText(rt === null ? null : Math.round(rt))];
    });
    return { cols: cols, rows: rows, hc: C_TEAL,
      note: 'Rata Nilai = rata-rata Nilai Akhir semester 1 dan 2 yang terisi  |  KKM ' + KKM };
  }
  function secRincian(src, k, months, acc){
    var many = months.length > 6, nm = many ? 52 : 58, tw = 24;
    var mw = (277 - 9 - nm - tw) / months.length;
    var cols = [{ t:'No', w:9, a:'c', gc:acc }, { t:'Nama Siswa', w:nm, a:'l', gc:acc }];
    months.forEach(function(m){ cols.push({ t: many ? m.bulan.slice(0, 3) + ' ' + String(m.tahun).slice(2) : m.bulan + ' ' + m.tahun, w:mw, a:'c', gc:acc, fs:7.4 }); });
    cols.push({ t:'Total S/I/A', w:tw, a:'c', gc:acc, bold:true, fs:7.6 });
    var rows = (src.students[k] || []).map(function(s, i){
      var r = [i + 1, s.name], tS = 0, tI = 0, tA = 0;
      months.forEach(function(m){
        var c = sia(src, k, s.id, m.bulan, m.tahun);
        tS += c.S; tI += c.I; tA += c.A;
        r.push((c.S + c.I + c.A) === 0 ? '-' : c.S + '/' + c.I + '/' + c.A);
      });
      r.push(tS + '/' + tI + '/' + tA);
      return r;
    });
    return { cols: cols, rows: rows, hc: acc, fs: 7.8,
      note: 'Format sel: Sakit / Izin / Alpha pada bulan tersebut (tanda - = tidak ada ketidakhadiran tercatat)' };
  }
  function monthsOf(src, sems){
    var out = [];
    sems.forEach(function(sem){
      REKAP_BULAN_SEMESTER[sem].forEach(function(b){ out.push({ bulan: b, tahun: sem === 'Ganjil' ? src.ta : src.ta + 1 }); });
    });
    return out;
  }

  /* ---------- gambar PDF ---------- */
  var W = 297, H = 210, mL = 10, mR = 10;
  function drawTitle(doc, title, sub, acc){
    var y = 15;
    doc.setFont('helvetica', 'bold'); doc.setFontSize(13); doc.setTextColor(20, 26, 38);
    doc.text(title, mL, y);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(9.5);
    y += 6; doc.text(sub, mL, y);
    y += 3; doc.setDrawColor(acc[0], acc[1], acc[2]); doc.setLineWidth(0.7); doc.line(mL, y, W - mR, y); doc.setLineWidth(0.2);
    return y + 4;
  }
  function drawTable(doc, sec, y){
    var cols = sec.cols, rows = sec.rows, rowH = sec.rowH || 6, fs = sec.fs || 8.2;
    var hasG = cols.some(function(c){ return c.g; });
    var white = [255, 255, 255];
    if(sec.note){
      doc.setFont('helvetica', 'italic'); doc.setFontSize(7.6); doc.setTextColor(100, 110, 125);
      doc.text(sec.note, mL, y); y += 4;
    }
    function head(){
      var x, i, j, w;
      if(hasG){
        x = mL; i = 0;
        while(i < cols.length){
          j = i;
          while(j + 1 < cols.length && cols[j + 1].g === cols[i].g && cols[j + 1].gc === cols[i].gc) j++;
          w = 0; for(var q = i; q <= j; q++) w += cols[q].w;
          var gcol = cols[i].gc;
          doc.setFillColor(gcol[0], gcol[1], gcol[2]); doc.setDrawColor(255, 255, 255);
          doc.rect(x, y, w, 5.2, 'FD');
          if(cols[i].g){
            doc.setFont('helvetica', 'bold'); doc.setFontSize(7.4); doc.setTextColor(255, 255, 255);
            doc.text(cols[i].g, x + w / 2, y + 3.6, { align: 'center' });
          }
          x += w; i = j + 1;
        }
        y += 5.2;
      }
      x = mL;
      cols.forEach(function(c){
        var m = mix(c.gc);
        doc.setFillColor(m[0], m[1], m[2]); doc.setDrawColor(255, 255, 255);
        doc.rect(x, y, c.w, 8, 'FD');
        doc.setFont('helvetica', 'bold'); doc.setFontSize(c.fs || 7.6); doc.setTextColor(255, 255, 255);
        var lines = doc.splitTextToSize(String(c.t), c.w - 1.5);
        var lh = 3.2, y0 = y + 4 - ((lines.length - 1) * lh) / 2 + 1.1;
        lines.forEach(function(ln, li){ doc.text(ln, x + c.w / 2, y0 + li * lh, { align: 'center' }); });
        x += c.w;
      });
      y += 8;
    }
    head();
    var n = rows.length;
    rows.forEach(function(r, ri){
      var sisa = n - ri;
      var pindah = (y + rowH > H - 12) ||
        (sec.ttd && sisa <= 3 && ri > 0 && y > 40 && y + sisa * rowH + 46 > H - 10);
      if(pindah){ doc.addPage('a4', 'landscape'); y = 15; head(); }
      var x = mL, zebra = ri % 2 === 1;
      doc.setDrawColor(222, 227, 235);
      cols.forEach(function(c, ci){
        if(zebra){ doc.setFillColor(247, 249, 252); doc.rect(x, y, c.w, rowH, 'FD'); } else doc.rect(x, y, c.w, rowH, 'D');
        var v = String(r[ci]), num = Number(v), bold = !!c.bold;
        doc.setTextColor(20, 26, 38);
        if(c.b0 && !isNaN(num) && num > 0){ bold = true; if(c.red) doc.setTextColor(190, 50, 40); }
        if(c.kkm && v !== '-' && !isNaN(num)){ if(num < KKM) doc.setTextColor(190, 50, 40); }
        doc.setFont('helvetica', bold ? 'bold' : 'normal'); doc.setFontSize(c.fs || fs);
        if(c.a === 'l'){
          var maxc = Math.floor(c.w * 1.55);
          doc.text(v.length > maxc ? v.slice(0, maxc - 1) + '\u2026' : v, x + 1.8, y + rowH / 2 + 1.2);
        } else doc.text(v, x + c.w / 2, y + rowH / 2 + 1.2, { align: 'center' });
        x += c.w;
      });
      y += rowH;
    });
    doc.setTextColor(20, 26, 38); doc.setFont('helvetica', 'normal');
    return y;
  }

  function generateLaporan(src, opt){
    if(!window.jspdf) throw new Error('Library PDF belum siap, coba lagi sebentar.');
    var doc = new window.jspdf.jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
    var ks = opt.kelas === 'ALL' ? src.kelasList.filter(function(k){ return (src.students[k] || []).length; }) : [opt.kelas];
    ks = ks.filter(function(k){ return (src.students[k] || []).length; });
    if(!ks.length) throw new Error('Tidak ada data siswa pada kelas/arsip yang dipilih.');
    var ta = src.taLabel, jenis = opt.jenis, judulFile = '';
    var first = true;
    ks.forEach(function(k){
      var title, sub, acc, sec, y;
      if(!first) doc.addPage('a4', 'landscape');
      first = false;
      if(jenis === 'bulan'){
        var tahun = opt.sem === 'Ganjil' ? src.ta : src.ta + 1;
        acc = opt.sem === 'Ganjil' ? C_GANJIL : C_GENAP;
        title = 'Laporan Bulanan: Absensi & Nilai';
        sub = 'Kelas ' + k + ' \u00b7 Tahun Pelajaran ' + ta + ' \u00b7 Semester ' + (opt.sem === 'Ganjil' ? '1 (Ganjil)' : '2 (Genap)') + ' \u00b7 Bulan ' + opt.bulan + ' ' + tahun;
        y = drawTitle(doc, title, sub, acc);
        y = drawTable(doc, secBulan(src, k, opt.sem, opt.bulan), y);
        drawTtdWaliKelas(doc, y, W, mR);
        judulFile = 'Bulanan_' + opt.bulan + '_' + (opt.sem === 'Ganjil' ? 'Ganjil' : 'Genap');
      } else if(jenis === 'semester'){
        acc = opt.sem === 'Ganjil' ? C_GANJIL : C_GENAP;
        var sl = 'Semester ' + (opt.sem === 'Ganjil' ? '1 (Ganjil)' : '2 (Genap)');
        title = 'Laporan Semester: Absensi & Nilai';
        sub = 'Kelas ' + k + ' \u00b7 Tahun Pelajaran ' + ta + ' \u00b7 ' + sl;
        y = drawTitle(doc, title, sub, acc);
        drawTable(doc, secSemester(src, k, opt.sem), y);
        doc.addPage('a4', 'landscape');
        y = drawTitle(doc, 'Rincian Absensi per Bulan', 'Kelas ' + k + ' \u00b7 Tahun Pelajaran ' + ta + ' \u00b7 ' + sl, acc);
        var sr = secRincian(src, k, monthsOf(src, [opt.sem]), acc); sr.ttd = true;
        y = drawTable(doc, sr, y);
        drawTtdWaliKelas(doc, y, W, mR);
        judulFile = 'Semester_' + (opt.sem === 'Ganjil' ? 'Ganjil' : 'Genap');
      } else {
        title = 'Laporan Satu Tahun Pelajaran: Absensi & Nilai';
        sub = 'Kelas ' + k + ' \u00b7 Tahun Pelajaran ' + ta + ' \u00b7 Semester 1 (Ganjil) dan Semester 2 (Genap)';
        y = drawTitle(doc, title, sub, C_TEAL);
        drawTable(doc, secTahun(src, k), y);
        doc.addPage('a4', 'landscape');
        y = drawTitle(doc, 'Rincian Absensi per Bulan (Juli\u2013Juni)', 'Kelas ' + k + ' \u00b7 Tahun Pelajaran ' + ta, C_TEAL);
        var st = secRincian(src, k, monthsOf(src, ['Ganjil', 'Genap']), C_TEAL); st.ttd = true;
        y = drawTable(doc, st, y);
        drawTtdWaliKelas(doc, y, W, mR);
        judulFile = 'SatuTahun';
      }
    });
    var total = doc.getNumberOfPages();
    for(var p = 1; p <= total; p++){
      doc.setPage(p);
      doc.setFont('helvetica', 'normal'); doc.setFontSize(8); doc.setTextColor(150, 158, 172);
      doc.text('Si Jago \u00b7 Tahun Pelajaran ' + ta, mL, H - 5);
      doc.text('Halaman ' + p + ' dari ' + total, W / 2, H - 5, { align: 'center' });
    }
    var kn = opt.kelas === 'ALL' ? 'SemuaKelas' : opt.kelas.replace(/\s+/g, '_');
    doc.save('Laporan_' + judulFile + '_' + kn + '_' + ta.replace('/', '-') + '.pdf');
  }
  window.__lapGenerate = generateLaporan;   // untuk pengujian

  /* ---------- UI: kartu Laporan PDF (dipasang di menu Laporan dan halaman Backup) ---------- */
  var HOSTS = [['lapHostLaporan', 'lpl'], ['lapHostBackup', 'lpb']];
  function hostsAda(){ return HOSTS.filter(function(h){ return $(h[0]); }); }
  function cardHtml(p){
    return '' +
'<div class="panel-card" style="margin-bottom:18px;" id="' + p + 'Card">' +
'  <div class="table-head"><h2>📑 Unduh Laporan PDF: Absensi &amp; Nilai <span class="badge">Bulanan &middot; Semester &middot; Satu Tahun</span></h2></div>' +
'  <div class="sub" style="padding:0 20px 10px;font-size:12.5px;line-height:1.6;">Laporan lengkap per siswa berisi <b>absensi</b> (hari efektif, sakit, izin, alpha, % hadir) dan <b>nilai</b> (formatif, sumatif, PTS, PAS, nilai akhir). Sumber bisa dari data saat ini atau dari arsip tahun pelajaran.</div>' +
'  <div class="filters" style="padding-bottom:6px;">' +
'    <div class="field select-wrap"><label>Sumber Data</label><select id="' + p + 'Sumber" onchange="lapRefresh(\'' + p + '\')"></select></div>' +
'    <div class="field select-wrap"><label>Tahun Pelajaran</label><select id="' + p + 'TA" onchange="lapRefresh(\'' + p + '\')"></select></div>' +
'    <div class="field select-wrap"><label>Kelas</label><select id="' + p + 'Kelas"></select></div>' +
'    <div class="field select-wrap"><label>Jenis Laporan</label><select id="' + p + 'Jenis" onchange="lapRefresh(\'' + p + '\')">' +
'      <option value="bulan">Laporan Bulanan</option><option value="semester">Laporan Semester</option><option value="tahun">Laporan Satu Tahun</option></select></div>' +
'    <div class="field select-wrap" id="' + p + 'SemWrap"><label>Semester</label><select id="' + p + 'Sem" onchange="lapRefresh(\'' + p + '\')">' +
'      <option value="Ganjil">Semester 1 (Ganjil)</option><option value="Genap">Semester 2 (Genap)</option></select></div>' +
'    <div class="field select-wrap" id="' + p + 'BulanWrap"><label>Bulan</label><select id="' + p + 'Bulan"></select></div>' +
'  </div>' +
'  <div style="padding:6px 20px 14px;display:flex;flex-wrap:wrap;gap:10px;align-items:center;">' +
'    <button class="btn pdf" id="' + p + 'Btn" onclick="lapUnduh(\'' + p + '\')">⬇ Unduh Laporan (PDF)</button>' +
'    <span id="' + p + 'Status" style="font-size:12.5px;color:var(--ink-soft);"></span>' +
'  </div>' +
'  <div class="sub" style="padding:0 20px 18px;font-size:11.5px;line-height:1.6;" id="' + p + 'Info"></div>' +
'</div>';
  }
  function mountCards(){
    hostsAda().forEach(function(h){ var el = $(h[0]); if(!el.firstChild) el.innerHTML = cardHtml(h[1]); });
  }
  function lapMeta(p){
    var v = $(p + 'Sumber').value;
    if(v === 'live') return null;
    return arsipCache.filter(function(a){ return a.id === v.slice(6); })[0] || null;
  }
  function lapInit(){
    mountCards();
    loadArsip().then(function(){
      hostsAda().forEach(function(h){
        var p = h[1], sel = $(p + 'Sumber'); if(!sel) return;
        var keep = sel.value;
        var html = '<option value="live">Data saat ini</option>';
        arsipCache.forEach(function(a){
          html += '<option value="arsip:' + esc(a.id) + '">Arsip ' + esc(a.taLabel) + ' (' + (a.where === 'server' ? 'server' : 'browser') + ', ' + esc(fmtTgl(a.savedAt)) + ')</option>';
        });
        sel.innerHTML = html;
        if(keep && sel.querySelector('option[value="' + keep + '"]')) sel.value = keep;
        var ta = $(p + 'TA');
        if(!ta.options.length){
          ta.innerHTML = taOptions(taNow());
          $(p + 'Sem').value = new Date().getMonth() >= 6 ? 'Ganjil' : 'Genap';   // semester yang sedang berjalan
        }
        lapRefresh(p);
      });
    });
  }
  function lapRefresh(p){
    if(!p){ hostsAda().forEach(function(h){ lapRefresh(h[1]); }); return; }
    if(!$(p + 'Sumber')) return;
    var a = lapMeta(p), jenis = $(p + 'Jenis').value, sem = $(p + 'Sem').value;
    var taEl = $(p + 'TA');
    if(a){ taEl.innerHTML = '<option value="' + a.ta + '">' + esc(a.taLabel) + '</option>'; taEl.value = String(a.ta); taEl.disabled = true; }
    else {
      var cur = taEl.value ? parseInt(taEl.value, 10) : taNow();
      if(taEl.disabled || taEl.options.length < 2) taEl.innerHTML = taOptions(cur);
      taEl.value = String(cur); taEl.disabled = false;
    }
    var kels = a ? a.kelasInfo.map(function(x){ return x.k; })
                 : appState.kelasList.filter(function(k){ return (appState.studentsByKelas[k] || []).length; });
    var kv = $(p + 'Kelas').value;
    $(p + 'Kelas').innerHTML = '<option value="ALL">Semua Kelas</option>' + kels.map(function(k){ return '<option>' + esc(k) + '</option>'; }).join('');
    if(kv && kels.indexOf(kv) > -1) $(p + 'Kelas').value = kv;
    $(p + 'SemWrap').style.display = jenis === 'tahun' ? 'none' : '';
    $(p + 'BulanWrap').style.display = jenis === 'bulan' ? '' : 'none';
    var bl = REKAP_BULAN_SEMESTER[sem], bv = $(p + 'Bulan').value;
    var now = Object.keys(bulanFull)[new Date().getMonth()];
    var pick = bl.indexOf(bv) > -1 ? bv : (bl.indexOf(now) > -1 ? now : bl[0]);
    $(p + 'Bulan').innerHTML = bl.map(function(b){ return '<option' + (b === pick ? ' selected' : '') + '>' + b + '</option>'; }).join('');
    var info = {
      bulan: 'Laporan <b>bulanan</b>: satu halaman per kelas berisi hari efektif, sakit, izin, alpha, % hadir, rata formatif, rata sumatif, dan nilai bulan.',
      semester: 'Laporan <b>semester</b>: absensi (S/I/A, total, % hadir) + nilai (formatif, sumatif, PTS, PAS, nilai akhir, predikat), ditambah rincian absensi per bulan.',
      tahun: 'Laporan <b>satu tahun</b>: gabungan semester 1 dan 2 (absensi + nilai akhir), rata nilai setahun, predikat, ditambah rincian absensi Juli&ndash;Juni.'
    };
    $(p + 'Info').innerHTML = info[jenis] + (a ? ' Sumber: arsip tahun pelajaran yang tersimpan' + (a.where === 'server' ? ' di server.' : ' di browser ini.') : '');
  }
  // Apakah ada absensi/nilai pada periode & kelas yang dipilih?
  function adaData(src, opt){
    var ks = opt.kelas === 'ALL' ? src.kelasList : [opt.kelas];
    var sems = opt.jenis === 'tahun' ? ['Ganjil', 'Genap'] : [opt.sem];
    var found = false;
    ks.forEach(function(k){
      sems.forEach(function(sem){
        var tahun = sem === 'Ganjil' ? src.ta : src.ta + 1;
        var bulans = opt.jenis === 'bulan' ? [opt.bulan] : REKAP_BULAN_SEMESTER[sem];
        Object.keys(src.attendance[k] || {}).forEach(function(key){
          var q = key.split('|');
          if(bulans.indexOf(q[1]) > -1 && parseInt(q[2], 10) === tahun) found = true;
        });
        [(src.sumatif[k] || {})[sem], (src.formatif[k] || {})[sem], (src.ptspas[k] || {})[sem]].forEach(function(st){
          if(st && Object.keys(st).length) found = true;
        });
      });
    });
    return found;
  }
  function lapUnduh(p){
    var btn = $(p + 'Btn'); btn.disabled = true; setMsg(p + 'Status', 'Menyiapkan PDF...');
    var meta = lapMeta(p);
    var pr = meta ? getFull(meta) : Promise.resolve(liveSnapshot(parseInt($(p + 'TA').value, 10), false));
    pr.then(function(src){
      var opt = { jenis: $(p + 'Jenis').value, sem: $(p + 'Sem').value, bulan: $(p + 'Bulan').value, kelas: $(p + 'Kelas').value };
      if(!adaData(src, opt)){
        var per = opt.jenis === 'tahun' ? 'tahun pelajaran ' + src.taLabel
          : opt.jenis === 'bulan' ? 'bulan ' + opt.bulan + ' (Semester ' + (opt.sem === 'Ganjil' ? '1 Ganjil' : '2 Genap') + ') ' + src.taLabel
          : 'Semester ' + (opt.sem === 'Ganjil' ? '1 (Ganjil)' : '2 (Genap)') + ' ' + src.taLabel;
        if(!confirm('Belum ada data absensi maupun nilai untuk ' + per + '.\nBiasanya karena periode itu belum berjalan atau belum diisi.\n\nTetap unduh PDF kosong?\n(Pilih Batal lalu ganti semester/bulan atau sumbernya.)')){
          setMsg(p + 'Status', 'Dibatalkan: tidak ada data pada periode yang dipilih. Coba ganti semester atau bulan.', true);
          return;
        }
      }
      generateLaporan(src, opt);
      setMsg(p + 'Status', '\u2713 Laporan PDF berhasil dibuat.');
    }).catch(function(e){ console.error(e); setMsg(p + 'Status', '\u26a0 ' + ((e && e.message) || e), true); })
      .then(function(){ btn.disabled = false; });
  }

  /* ---------- UI: halaman Arsip ---------- */
  function renderServerCard(){
    var msg = $('arsipServerMsg'), box = $('arsipSqlWrap'); if(!msg) return;
    if(serverState === 'ok'){
      msg.style.color = 'var(--green)';
      msg.innerHTML = '\u2601 <b>Terhubung ke Supabase.</b> Arsip baru disimpan di server (tabel <code>arsip_tahun_pelajaran</code>) dan bisa dibuka dari perangkat mana pun.';
      box.style.display = 'none';
    } else if(serverState === 'missing'){
      msg.style.color = '#b45309';
      msg.innerHTML = '\u26a0 <b>Tabel arsip belum ada di Supabase.</b> Jalankan SQL di bawah sekali saja (Supabase &rarr; SQL Editor &rarr; New query &rarr; Run), lalu tekan <b>Cek Ulang</b>. Sementara itu arsip disimpan di browser ini.';
      box.style.display = '';
      $('arsipSqlText').textContent = SQL_SETUP;
    } else {
      msg.style.color = '#dc2626';
      msg.innerHTML = '\u26a0 Tidak dapat terhubung ke tabel arsip di server' + (serverErr ? ': ' + esc(serverErr) : '') + '. Arsip sementara disimpan di browser ini.';
      box.style.display = 'none';
    }
  }
  function arsipRender(){
    var ta = $('arsipTA');
    if(ta && !ta.options.length) ta.innerHTML = taOptions(taNow());
    loadArsip().then(function(list){
      renderServerCard();
      $('arsipCount').textContent = list.length + ' arsip';
      var body = $('arsipBody');
      if(!list.length){
        body.innerHTML = '<tr><td colspan="8" style="text-align:center;padding:22px;color:var(--ink-faint);">Belum ada arsip. Pilih tahun pelajaran di atas lalu tekan <b>Simpan Arsip Sekarang</b>.</td></tr>';
        return;
      }
      body.innerHTML = list.map(function(a){
        var kls = a.kelasInfo.map(function(x){ return esc(x.k) + ' (' + x.n + ')'; }).join(', ') || '-';
        var badge = a.where === 'server'
          ? '<span class="badge" style="background:var(--green-bg);color:var(--green);">\u2601 Server</span>'
          : '<span class="badge" style="background:var(--amber-bg);color:#b45309;">Browser</span>';
        var eid = esc(a.id);
        return '<tr>' +
          '<td class="name-col" style="text-align:left;"><b>' + esc(a.taLabel) + '</b> ' + badge + '</td>' +
          '<td style="font-size:12px;">' + esc(fmtTgl(a.savedAt)) + '</td>' +
          '<td style="font-size:12px;text-align:left;">' + kls + '</td>' +
          '<td>' + a.stats.siswa + '</td><td>' + a.stats.absen + '</td><td>' + a.stats.nilai + '</td>' +
          '<td style="font-size:12px;">' + fmtSize(a.size || 0) + '</td>' +
          '<td style="white-space:nowrap;text-align:center;">' +
            '<button class="btn pdf" style="margin:2px;" onclick="arsipKeLaporan(\'' + eid + '\')">📑 Laporan PDF</button>' +
            '<button class="btn" style="margin:2px;" onclick="arsipUnduh(\'' + eid + '\')">⬇ .json</button>' +
            (a.where === 'lokal' && serverState === 'ok' ? '<button class="btn" style="margin:2px;" onclick="arsipPindah(\'' + eid + '\')">☁ Pindah ke server</button>' : '') +
            '<button class="btn" style="margin:2px;color:var(--red);" onclick="arsipHapus(\'' + eid + '\')">🗑 Hapus</button>' +
          '</td></tr>';
      }).join('');
    });
  }
  function downloadJson(a){
    var blob = new Blob([JSON.stringify(a)], { type: 'application/json' });
    window.gmSaveBlob(blob, 'arsip-sijago-' + a.taLabel.replace('/', '-') + '.json');
  }
  // Simpan ke server bila siap; jika gagal/ belum ada tabel, simpan ke browser sebagai cadangan.
  function simpanSnap(snap){
    if(serverState === 'ok'){
      return putServer(snap).then(function(){ return dbDel(snap.id).catch(function(){}); })
        .then(function(){ return 'server'; })
        .catch(function(e){
          console.error(e);
          return dbPut(snap).then(function(){ return 'lokal-gagalserver:' + ((e && e.message) || e); });
        });
    }
    return dbPut(snap).then(function(){ return 'lokal'; });
  }
  function pesanSimpan(hasil, snap, s){
    var ring = snap.taLabel + ': ' + s.kls + ' kelas, ' + s.siswa + ' siswa, ' + s.absen + ' catatan absensi, ' + s.nilai + ' nilai.';
    if(hasil === 'server') setMsg('arsipStatus', '\u2713 Arsip ' + ring + ' Tersimpan di server (Supabase).');
    else if(hasil === 'lokal') setMsg('arsipStatus', '\u26a0 Arsip ' + ring + ' Tersimpan di BROWSER saja karena tabel server belum siap. Buat tabel (lihat kartu di atas) lalu pindahkan ke server.', true);
    else setMsg('arsipStatus', '\u26a0 Gagal ke server (' + hasil.split(':').slice(1).join(':') + '). Arsip ' + ring + ' disimpan di browser sebagai cadangan.', true);
  }
  function arsipSimpan(){
    var ta = parseInt($('arsipTA').value, 10), btn = $('btnArsipSimpan');
    var ada = arsipCache.filter(function(a){ return a.id === String(ta); })[0];
    if(ada && !confirm('Arsip tahun pelajaran ' + ta + '/' + (ta + 1) + ' sudah ada (disimpan ' + fmtTgl(ada.savedAt) + ').\nTimpa dengan data saat ini?')) return;
    var snap = liveSnapshot(ta, true), s = statArsip(snap);
    if(!s.siswa && !s.absen && !s.nilai && !confirm('Data saat ini tampak kosong untuk tahun pelajaran ' + ta + '/' + (ta + 1) + '. Tetap simpan sebagai arsip?')){
      setMsg('arsipStatus', 'Dibatalkan.', true); return;
    }
    btn.disabled = true; setMsg('arsipStatus', 'Menyimpan arsip...');
    simpanSnap(snap).then(function(hasil){
      if($('arsipSekalianUnduh').checked) downloadJson(snap);
      pesanSimpan(hasil, snap, s);
      arsipRender();
    }).catch(function(e){ console.error(e); setMsg('arsipStatus', '\u26a0 Gagal menyimpan arsip: ' + ((e && e.message) || e), true); })
      .then(function(){ btn.disabled = false; });
  }
  function arsipImporFile(inp){
    var f = inp.files && inp.files[0]; if(!f) return;
    var r = new FileReader();
    r.onload = function(){
      try{
        var o = JSON.parse(r.result);
        if(!o || o.format !== FORMAT || !o.id || !o.ta || !o.students) throw new Error('File ini bukan arsip Si Jago yang valid.');
        var ada = arsipCache.filter(function(a){ return a.id === o.id; })[0];
        if(ada && !confirm('Arsip ' + o.taLabel + ' sudah ada. Timpa dengan isi file ini?')){ inp.value = ''; return; }
        simpanSnap(o).then(function(hasil){ pesanSimpan(hasil, o, statArsip(o)); arsipRender(); })
          .catch(function(e){ setMsg('arsipStatus', '\u26a0 Gagal impor: ' + ((e && e.message) || e), true); });
      }catch(e){ setMsg('arsipStatus', '\u26a0 ' + ((e && e.message) || e), true); }
      inp.value = '';
    };
    r.readAsText(f);
  }
  function metaById(id){ return arsipCache.filter(function(x){ return x.id === id; })[0]; }
  function arsipUnduh(id){
    var m = metaById(id); if(!m) return;
    getFull(m).then(downloadJson).catch(function(e){ setMsg('arsipStatus', '\u26a0 ' + ((e && e.message) || e), true); });
  }
  function arsipPindah(id){
    var m = metaById(id); if(!m || m.where !== 'lokal') return;
    setMsg('arsipStatus', 'Memindahkan ke server...');
    putServer(m._local).then(function(){ return dbDel(id); })
      .then(function(){ setMsg('arsipStatus', '\u2713 Arsip ' + m.taLabel + ' dipindahkan ke server.'); arsipRender(); })
      .catch(function(e){ setMsg('arsipStatus', '\u26a0 Gagal memindahkan: ' + ((e && e.message) || e), true); });
  }
  function arsipHapus(id){
    var m = metaById(id);
    if(!m || !confirm('Hapus arsip tahun pelajaran ' + m.taLabel + ' dari ' + (m.where === 'server' ? 'SERVER' : 'browser ini') + '?\nPastikan file .json-nya sudah Anda unduh bila masih diperlukan.')) return;
    var p = m.where === 'server' ? delServer(id).then(function(){ return dbDel(id).catch(function(){}); }) : dbDel(id);
    p.then(function(){ setMsg('arsipStatus', 'Arsip ' + m.taLabel + ' dihapus.'); arsipRender(); })
      .catch(function(e){ setMsg('arsipStatus', '\u26a0 ' + ((e && e.message) || e), true); });
  }
  function arsipKeLaporan(id){
    switchTo('laporan');
    setTimeout(function(){
      var sel = $('lplSumber');
      if(sel){ sel.value = 'arsip:' + id; lapRefresh('lpl'); var c = $('lplCard'); if(c) c.scrollIntoView({ behavior:'smooth', block:'start' }); }
    }, 500);
  }
  function arsipSalinSql(){
    var t = SQL_SETUP;
    function fallback(){
      var ta = document.createElement('textarea'); ta.value = t; document.body.appendChild(ta); ta.select();
      try{ document.execCommand('copy'); }catch(e){} document.body.removeChild(ta);
    }
    if(navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).catch(fallback); else fallback();
    setMsg('arsipServerCopy', '\u2713 SQL disalin');
    setTimeout(function(){ setMsg('arsipServerCopy', ''); }, 2500);
  }

  window.lapInit = lapInit; window.lapRefresh = lapRefresh; window.lapUnduh = lapUnduh;
  window.arsipRender = arsipRender; window.arsipSimpan = arsipSimpan; window.arsipImporFile = arsipImporFile;
  window.arsipUnduh = arsipUnduh; window.arsipHapus = arsipHapus; window.arsipKeLaporan = arsipKeLaporan;
  window.arsipPindah = arsipPindah; window.arsipSalinSql = arsipSalinSql;
}
