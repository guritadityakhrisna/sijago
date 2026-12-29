// File: 02-versi-react-src/src/pages/BahanAjar.jsx
// Halaman Bahan Ajar (#pageBahanAjar).
// Markup ini dikonversi dari index.html versi 1 (class -> className, style -> objek, onclick -> onClick).
export default function BahanAjar() {
  return (
    <div className="content-page" id="pageBahanAjar" style={{ display: 'none' }}>
      <div className="page-head">
        <div className="page-title">
          <div className="sq">
            <svg
              width="17"
              height="17"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
            >
              <rect x="3" y="4" width="18" height="14" rx="2" />
              <path d="M8 21h8M12 18v3" />
              <path d="M9.5 9l4 2.5-4 2.5z" />
            </svg>
          </div>
          <div>
            <h1>Bahan Ajar</h1>
            <div className="sub">Unggah dan kelola Bahan Ajar · ditampilkan sebagai slideshow</div>
          </div>
        </div>
        <div className="export-group">
          <button className="btn primary" onClick={() => toggleBahanAjarForm()}>
            <svg
              viewBox="0 0 24 24"
              width="15"
              height="15"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M12 3v12M7 8l5-5 5 5" />
              <path d="M4 17v3a2 2 0 002 2h12a2 2 0 002-2v-3" />
            </svg>
            Upload Dokumen
          </button>
        </div>
      </div>
      <div
        className="panel-card"
        id="bahanAjarFormWrap"
        style={{ display: 'none', marginBottom: '18px' }}
      >
        <div className="table-head">
          <h2>Upload Bahan Ajar</h2>
        </div>
        <div
          style={{
            padding: '16px 20px',
            display: 'flex',
            flexWrap: 'wrap',
            gap: '14px',
            alignItems: 'flex-end',
          }}
        >
          <div className="field" style={{ margin: '0', minWidth: '220px', flex: '1' }}>
            <label style={{ fontSize: '11px', color: 'var(--ink-faint)' }}>Judul Bahan Ajar</label>{' '}
            <input
              type="text"
              id="bahanAjarJudul"
              placeholder="Contoh: Bahan Ajar Digital Elektronika Bab 1"
              style={{
                height: '36px',
                borderRadius: '8px',
                border: '1px solid var(--line)',
                padding: '0 10px',
                fontSize: '13px',
                width: '100%',
              }}
            />
          </div>
          <div className="field select-wrap" style={{ margin: '0', minWidth: '150px' }}>
            <label style={{ fontSize: '11px', color: 'var(--ink-faint)' }}>Mapel</label>
            <select id="bahanAjarMapel" />
          </div>
          <div className="field select-wrap" style={{ margin: '0', minWidth: '140px' }}>
            <label style={{ fontSize: '11px', color: 'var(--ink-faint)' }}>Jenis</label>
            <select id="bahanAjarJenis" style={{ height: '36px' }}>
              <option>Materi Presentasi</option>
              <option>Modul Bacaan</option>
              <option>Ringkasan Materi</option>
            </select>
          </div>
          <div className="field" style={{ margin: '0', minWidth: '220px' }}>
            <label style={{ fontSize: '11px', color: 'var(--ink-faint)' }}>
              File (PDF/PPT/Word/Gambar)
            </label>{' '}
            <input
              type="file"
              id="bahanAjarFile"
              accept=".pdf,.ppt,.pptx,.doc,.docx,.jpg,.jpeg,.png"
              style={{
                height: '36px',
                borderRadius: '8px',
                border: '1px solid var(--line)',
                padding: '6px 10px',
                fontSize: '12.5px',
                width: '100%',
              }}
            />
          </div>
          <button
            className="btn primary"
            style={{ padding: '0 16px', height: '36px' }}
            onClick={() => uploadBahanAjar()}
          >
            Simpan
          </button>
        </div>
      </div>
      <div className="panel-card">
        <div className="table-head">
          <h2>
            Bahan Ajar Terunggah{' '}
            <span className="badge" id="bahanAjarCount">
              0 dokumen
            </span>
          </h2>
        </div>
        <div id="bahanAjarListWrap" style={{ padding: '8px 20px 20px' }} />
      </div>
    </div>
  );
}
