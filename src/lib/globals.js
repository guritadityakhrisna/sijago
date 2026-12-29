// File: 02-versi-react-src/src/lib/globals.js
// Logika lama (src/legacy) memakai pustaka lewat objek global window (window.jspdf, window.XLSX),
// seperti saat dimuat dari CDN. Di proyek Vite pustaka dipasang lewat npm lalu dipasang ke window di sini.
import { jsPDF } from 'jspdf';
import * as XLSXModule from 'xlsx';

// Objek modul ES bersifat read-only, sedangkan logika lama menambal XLSX.writeFile (lihat legacy/utils.js).
// Karena itu dipasang salinan biasa (dapat diubah), sama seperti objek global XLSX dari CDN.
window.jspdf = { jsPDF };
window.XLSX = { ...XLSXModule };
