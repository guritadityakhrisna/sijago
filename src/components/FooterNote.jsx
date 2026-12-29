// File: 02-versi-react-src/src/components/FooterNote.jsx
// Catatan kaki aplikasi.
// Markup ini dikonversi dari index.html versi 1 (class -> className, style -> objek, onclick -> onClick).
export default function FooterNote() {
  return (
    <div className="footer-note">
      <div className="trace" />
      {"© 2026 Gurit's Si Jago — Aplikasi Sistem Informasi Jurnal & Agenda Guru Online"}
      <br />
      {'Dibuat & dikembangkan oleh'} <strong>Gurit Aditya Khrisna</strong>
    </div>
  );
}
