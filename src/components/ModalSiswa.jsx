// File: 02-versi-react-src/src/components/ModalSiswa.jsx
// Modal tambah/ubah data siswa (#modalOverlay).
// Markup ini dikonversi dari index.html versi 1 (class -> className, style -> objek, onclick -> onClick).
export default function ModalSiswa() {
  return (
    <div className="modal-overlay" id="modalOverlay">
      <div className="modal-box">
        <div className="modal-head">
          <h3>Tambah Siswa</h3>
          <button className="modal-close" id="modalClose">
            ×
          </button>
        </div>
        <div className="modal-body">
          <div className="field">
            <label>Nama Siswa</label>{' '}
            <input type="text" id="inputNama" placeholder="Contoh: Lutfillah" />
          </div>
          <div className="field" style={{ marginTop: '12px' }}>
            <label>NIS</label> <input type="text" id="inputNis" placeholder="Contoh: 20240002" />
          </div>
          <div className="field" style={{ marginTop: '12px' }}>
            <label>Jenis Kelamin</label>
            <select id="inputGender">
              <option value="L">Laki-laki</option>
              <option value="P">Perempuan</option>
            </select>
          </div>
          <div className="field" style={{ marginTop: '12px' }}>
            <label>Mapel</label>
            <select id="inputMapel">
              <option value="BING">Bahasa Inggris</option>
              <option value="DEL">Digital Elektronika</option>
              <option value="PRG">Pemrograman C++/Python</option>
              <option value="IOT">Sistem IoT</option>
            </select>
          </div>
          <div className="modal-error" id="modalError" />
        </div>
        <div className="modal-foot">
          <button className="btn" id="modalCancel">
            Batal
          </button>{' '}
          <button className="btn primary" id="modalSave">
            Simpan
          </button>
        </div>
      </div>
    </div>
  );
}
