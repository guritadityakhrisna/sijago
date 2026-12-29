// File: 02-versi-react-src/src/lib/supabaseClient.js
// Klien Supabase tunggal untuk seluruh aplikasi.
// Nilainya dibaca dari file .env (lihat .env.example). Variabel Vite harus berawalan VITE_.
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error(
    'VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY belum diisi. ' +
      'Salin .env.example menjadi .env lalu isi dengan nilai dari dashboard Supabase Anda.'
  );
}

// Nilai cadangan hanya agar aplikasi tidak error saat dimuat tanpa .env (permintaan data akan gagal).
export const sb = createClient(supabaseUrl || 'http://localhost', supabaseAnonKey || 'belum-diisi');
