// File: 02-versi-react-src/src/legacy/prakerin.js
// Menu Magang/Prakerin.

import { appState, nilaiKey, nilaiSumatifByKelas } from './state.js';
import { guruName, KKM } from './utils.js';
import { sb } from './supabase.js';
import { jwConfig } from './jurnal.js';

(function(){
        var sikap = {}, mapelMati = {}, baris = [];
        try{ sikap = JSON.parse(localStorage.getItem('pkr_sikap') || '{}'); }catch(e){}
        function el(id){ return document.getElementById(id); }
        function mapelSiswa(r){
          var set = appState.mapelList.filter(function(m){ return r.mapel && (m.code === r.mapel || m.label === r.mapel); });
          return set.length ? set : appState.mapelList.filter(function(m){ return !mapelMati[m.label]; });
        }
        function esc(t){ return String(t == null ? '' : t).replace(/[&<>"]/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
        var TB = 'prakerin_sikap', sudahMuat = '';
        function kunci(id){ return id + '|' + appState.semesterAktif; }
        function simpanLokal(){ try{ localStorage.setItem('pkr_sikap', JSON.stringify(sikap)); }catch(e){} }
        function pesan(e){ el('pkrMsg').textContent = e ? '\u26a0 Sikap belum tersimpan di Supabase: ' + (e.message || e) : ''; }
        function muatSikap(){
          if(typeof sb === 'undefined' || sudahMuat === appState.semesterAktif) return;
          var sem = sudahMuat = appState.semesterAktif;
          sb.from(TB).select('nis,sikap').eq('semester', sem).then(function(r){
            if(r.error){ sudahMuat = ''; return pesan(r.error); }
            pesan(); (r.data || []).forEach(function(x){ sikap[x.nis + '|' + sem] = x.sikap; }); simpanLokal(); renderPrakerin();
          });
        }
        // rumus nilai sama dengan menu Laporan
        function data(){
          var out = [], pilih = el('pkrKelas').value, q = el('pkrCari').value.trim().toLowerCase();
          appState.kelasList.forEach(function(k){
            if(pilih !== 'all' && pilih !== k) return;
            var store = (nilaiSumatifByKelas[k] && nilaiSumatifByKelas[k][appState.semesterAktif]) || {};
            (appState.studentsByKelas[k] || []).forEach(function(st){
              if(q && st.name.toLowerCase().indexOf(q) < 0) return;
              var sum = 0, n = 0, last = appState.sumatifModulDari - 1;
              for(var m = appState.sumatifModulDari; m <= appState.sumatifModulSampai; m++){ var v = store[nilaiKey(st.id, m)]; if(v !== undefined){ sum += Number(v); n++; last = m; } }
              var nilai = n ? Math.round(sum / (last - appState.sumatifModulDari + 1)) : null;
              out.push({ kelas: k, mapel: st.mapel, id: st.id, name: st.name, nilai: nilai, sikap: sikap[kunci(st.id)] || sikap[st.id] || 'Baik', tuntas: nilai !== null && nilai >= KKM });
            });
          });
          return out.sort(function(a, b){ return a.kelas.localeCompare(b.kelas) || a.name.localeCompare(b.name); });
        }
        window.renderPrakerin = function(){
          var sel = el('pkrKelas'), cur = sel.value || 'all';
          sel.innerHTML = '<option value="all">Semua Kelas</option>' + appState.kelasList.map(function(k){ return '<option>' + esc(k) + '</option>'; }).join('');
          sel.value = cur; if(!sel.value) sel.value = 'all';
          el('pkrMapel').innerHTML = '<b>Mapel di PDF (bila mapel siswa belum diset):</b>' + appState.mapelList.map(function(m, i){ return '<label><input type="checkbox" ' + (mapelMati[m.label] ? '' : 'checked') + ' onchange="pkrMapel(' + i + ',this.checked)"> ' + esc(m.label) + '</label>'; }).join('');
          muatSikap();
          baris = data();
          el('pkrInfo').textContent = baris.length + ' siswa \u00b7 Semester ' + appState.semesterAktif;
          el('pkrBody').innerHTML = baris.map(function(r, i){
            return '<tr><td>' + (i + 1) + '</td><td class="name-col">' + esc(r.name) + '</td><td>' + esc(r.kelas) + '</td><td>' + (r.nilai === null ? '-' : r.nilai) + '</td>' +
              '<td><select onchange="pkrSikap(' + i + ',this.value)">' + ['Sangat Baik','Baik','Cukup','Kurang'].map(function(o){ return '<option' + (o === r.sikap ? ' selected' : '') + '>' + o + '</option>'; }).join('') + '</select></td>' +
              '<td style="font-weight:700;color:' + (r.tuntas ? 'var(--green)' : 'var(--red)') + ';">' + (r.tuntas ? 'Tuntas' : 'Belum Tuntas') + '</td>' +
              '<td><button class="btn pdf" onclick="pkrPdf(' + i + ')">PDF</button></td></tr>';
          }).join('') || '<tr><td colspan="7" style="text-align:center;padding:24px;">Belum ada data siswa.</td></tr>';
        };
        window.pkrSikap = function(i, v){
          var id = baris[i].id; baris[i].sikap = v; sikap[kunci(id)] = v; simpanLokal();
          if(typeof sb === 'undefined') return pesan('Supabase tidak tersedia');
          sb.from(TB).upsert({ nis: String(id), semester: appState.semesterAktif, sikap: v }, { onConflict: 'nis,semester' }).then(function(r){ pesan(r.error); });
        };
        window.pkrMapel = function(i, on){ mapelMati[appState.mapelList[i].label] = !on; };
        var lib = null;
        function muatBarcode(){
          if(window.JsBarcode) return Promise.resolve();
          if(!lib) lib = new Promise(function(res, rej){
            var sc = document.createElement('script'); sc.src = 'https://cdnjs.cloudflare.com/ajax/libs/jsbarcode/3.11.5/JsBarcode.all.min.js';
            sc.onload = res; sc.onerror = function(){ lib = null; sc.remove(); rej(); }; document.head.appendChild(sc);
          });
          return lib;
        }
        function kode(t){ var h = 2166136261; for(var i = 0; i < t.length; i++){ h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); } return ('0000000' + (h >>> 0).toString(16)).slice(-8).toUpperCase(); }
        function gambarBarcode(doc, teks, x, y, lebar, tinggi){
          var o = {}; JsBarcode(o, teks, { format: 'CODE128' });
          var bit = o.encodings[0].data, u = lebar / bit.length; doc.setFillColor(0, 0, 0);
          for(var a = 0; a < bit.length; a++){
            if(bit[a] !== '1') continue;
            var z = a; while(bit[z + 1] === '1') z++;
            doc.rect(x + a * u, y, (z - a + 1) * u, tinggi, 'F'); a = z;
          }
        }
        window.pkrPdf = function(i){
          var list = i === undefined ? baris : [baris[i]];
          if(!list.length) return alert('Tidak ada data siswa.');
          if(list.some(function(s){ return !mapelSiswa(s).length; })) return alert('Pilih minimal satu mapel.');
          if(!window.jspdf) return alert('Library PDF belum siap, coba lagi.');
          muatBarcode().then(function(){
            var doc = new window.jspdf.jsPDF({ unit: 'mm', format: 'a4' });
            var x = [20, 27, 58, 110, 123, 140, 190], tgl = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
            var nip = (typeof jwConfig !== 'undefined' && jwConfig.nip) || '';
            var yy = 10;
            function garisPotong(y){
              doc.setDrawColor(90, 90, 90); doc.setLineWidth(0.3); doc.setLineDashPattern([2, 1.5], 0);
              doc.line(16, y, 204, y); doc.setLineDashPattern([], 0); doc.setDrawColor(0, 0, 0); doc.setLineWidth(0.2);
              doc.setFont('zapfdingbats', 'normal'); doc.setFontSize(13); doc.setTextColor(0, 0, 0); doc.text('"', 8, y + 1.6);
              doc.setFont('helvetica', 'italic'); doc.setFontSize(7); doc.text('gunting di sini', 204, y - 1.2, { align: 'right' });
            }
            list.forEach(function(s, idx){
              var mapel = mapelSiswa(s), y = yy;
              if(y + 16 + mapel.length * 5.5 > 290){ doc.addPage(); y = 10; }
              function kepala(){
                doc.setFont('helvetica', 'bold'); doc.setFontSize(6.5);
                ['NO', 'NAMA GURU', 'MAPEL', 'SIKAP', 'TUNTAS', 'TANDA TANGAN'].forEach(function(h, c){ doc.rect(x[c], y, x[c+1] - x[c], 4.2); doc.text(h, (x[c] + x[c+1]) / 2, y + 3, { align: 'center' }); });
                y += 4.2;
              }
              garisPotong(y);
              doc.setTextColor(0, 0, 0); doc.setFont('helvetica', 'bold'); doc.setFontSize(8.5);
              doc.text('LEMBAR KETERANGAN KETUNTASAN', 105, y + 3.6, { align: 'center' });
              doc.setFont('helvetica', 'normal'); doc.setFontSize(7);
              var identitas = 'Nama Siswa : ' + s.name + '     NIS : ' + s.id + '     Kelas : ' + s.kelas + '     Semester : ' + appState.semesterAktif;
              doc.setFontSize(Math.min(7, 7 * 170 / (doc.getTextWidth(identitas) || 1)));
              doc.text(identitas, 20, y + 6.8);
              y += 8; kepala();
              mapel.forEach(function(m, n){
                if(y + 5.5 > 290){ doc.addPage(); y = 10; kepala(); }
                var isi = [String(n + 1), guruName, m.label, s.sikap, s.tuntas ? 'Tuntas' : 'Belum Tuntas'];
                for(var c = 0; c < 6; c++){
                  doc.rect(x[c], y, x[c+1] - x[c], 5.5);
                  if(c === 5) continue;
                  var hijau = c === 4 && s.tuntas;
                  doc.setFont('helvetica', hijau ? 'bold' : 'normal'); doc.setFontSize(hijau ? 7.5 : 6.5); doc.setTextColor(0, hijau ? 140 : 0, hijau ? 60 : 0);
                  var muat = x[c+1] - x[c] - 2, lebar = doc.getTextWidth(isi[c]);
                  if(lebar > muat) doc.setFontSize(doc.getFontSize() * muat / lebar);
                  doc.text(isi[c], (x[c] + x[c+1]) / 2, y + 3.7, { align: 'center' });
                }
                doc.setTextColor(0, 0, 0); doc.setFont('helvetica', 'normal'); doc.setFontSize(5);
                if(!s.tuntas){ doc.setTextColor(130, 130, 130); doc.text('Barcode muncul jika Tuntas', (x[5] + x[6]) / 2, y + 3.5, { align: 'center' }); doc.setTextColor(0, 0, 0); }
                if(s.tuntas){
                  var awalan = guruName.split(/\s+/).map(function(w){ return w[0]; }).join('').toUpperCase().replace(/[^A-Z]/g, '') || 'TTD';
                  var nomor = awalan + '-' + kode([guruName, nip, s.id, s.name, s.kelas, m.label, appState.semesterAktif, tgl].join('|'));
                  var tengah = (x[5] + x[6]) / 2;
                  gambarBarcode(doc, nomor, x[5] + 3, y + 0.3, x[6] - x[5] - 6, 3.4);
                  doc.setFontSize(4.5);
                  doc.text(nomor + ' | ' + guruName + ' | ' + tgl, tengah, y + 5.1, { align: 'center' });
                }
                y += 5.5;
              });
              yy = y + 3.2;
            });
            if(yy < 295) garisPotong(yy);
            doc.save('Prakerin_' + (list.length === 1 ? list[0].name : 'Semua_Siswa').replace(/[^a-zA-Z0-9]+/g, '_') + '.pdf');
          }).catch(function(e){ console.error(e); alert('Gagal membuat PDF. Cek koneksi internet lalu coba lagi.'); });
        };
      })();
