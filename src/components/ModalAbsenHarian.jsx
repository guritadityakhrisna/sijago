// File: 02-versi-react-src/src/components/ModalAbsenHarian.jsx
// Modal Ambil Absen Harian (#absenModalOverlay).
// Markup ini dikonversi dari index.html versi 1 (class -> className, style -> objek, onclick -> onClick).
export default function ModalAbsenHarian() {
  return (
    <div className="modal-overlay" id="absenModalOverlay">
      <div className="modal-box" style={{ maxWidth: '480px' }}>
        <div className="modal-head">
          <h3>Ambil Absen Harian</h3>
          <button className="modal-close" id="absenModalClose">
            ×
          </button>
        </div>
        <div className="modal-body">
          <div className="field">
            <label>Tanggal</label>
            <select id="absenModalTanggal" />
          </div>
          <div
            id="absenModalList"
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
              maxHeight: '340px',
              overflowY: 'auto',
              marginTop: '14px',
            }}
          />
        </div>
        <div className="modal-foot">
          <button className="btn" id="absenModalCancel">
            Batal
          </button>{' '}
          <button className="btn primary" id="absenModalSave">
            Simpan Semua
          </button>
        </div>
      </div>
    </div>
  );
}
