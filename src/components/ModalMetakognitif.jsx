// File: 02-versi-react-src/src/components/ModalMetakognitif.jsx
// Modal pratinjau Lembar Metakognitif (#metakogModalOverlay).
// Markup ini dikonversi dari index.html versi 1 (class -> className, style -> objek, onclick -> onClick).
export default function ModalMetakognitif() {
  return (
    <div className="modal-overlay" id="metakogModalOverlay">
      <div className="modal-box" style={{ maxWidth: '820px' }}>
        <div className="modal-head">
          <h3>Pratinjau Lembar Refleksi Metakognitif</h3>
          <button
            className="modal-close"
            id="metakogModalClose"
            onClick={() => closeMetakogPreview()}
          >
            ×
          </button>
        </div>
        <div className="modal-body" style={{ padding: '0' }}>
          <iframe
            id="metakogPreviewFrame"
            style={{
              width: '100%',
              height: '70vh',
              border: 'none',
              display: 'block',
              background: '#fff',
            }}
          />
        </div>
        <div className="modal-foot">
          <button className="btn" onClick={() => closeMetakogPreview()}>
            Tutup
          </button>{' '}
          <button className="btn primary" onClick={() => printMetakogPreview()}>
            Cetak
          </button>
        </div>
      </div>
    </div>
  );
}
