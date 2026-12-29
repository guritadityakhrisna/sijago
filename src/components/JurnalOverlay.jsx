// File: 02-versi-react-src/src/components/JurnalOverlay.jsx
// Toast dan overlay "membuat PDF" milik halaman Jurnal Mengajar.
export default function JurnalOverlay() {
  return (
    <>
      <div className="jw-toast" id="jwToast" />
      <div className="jw-pdf-loading" id="jwPdfLoading">
        <div className="jw-spinner" />
        <div className="jw-pdf-loading-text">Membuat PDF...</div>
      </div>
    </>
  );
}
