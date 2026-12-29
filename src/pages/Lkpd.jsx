// File: 02-versi-react-src/src/pages/Lkpd.jsx
// Halaman LKPD (#pageLkpd).
// Markup ini dikonversi dari index.html versi 1 (class -> className, style -> objek, onclick -> onClick).
export default function Lkpd() {
  return (
    <div className="content-page" id="pageLkpd" style={{ display: 'none' }}>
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
              <path d="M4 19.5A2.5 2.5 0 016.5 17H20" />
              <path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z" />
              <path d="M9 7h7M9 11h7M9 15h4" />
            </svg>
          </div>
          <div>
            <h1>LKPD</h1>
            <div className="sub">Unggah dan kelola Lembar Kerja Peserta Didik</div>
          </div>
        </div>
        <div className="export-group">
          <button className="btn primary" onClick={() => toggleLkpdForm()}>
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
        id="lkpdFormWrap"
        style={{ display: 'none', marginBottom: '18px' }}
      >
        <div className="table-head">
          <h2>Upload LKPD</h2>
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
            <label style={{ fontSize: '11px', color: 'var(--ink-faint)' }}>Judul Dokumen</label>{' '}
            <input
              type="text"
              id="lkpdJudul"
              placeholder="Contoh: LKPD Digital Elektronika Bab 1"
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
            <select id="lkpdMapel" />
          </div>
          <div className="field select-wrap" style={{ margin: '0', minWidth: '140px' }}>
            <label style={{ fontSize: '11px', color: 'var(--ink-faint)' }}>Jenis</label>
            <select id="lkpdJenis" style={{ height: '36px' }}>
              <option>LKPD</option>
              <option>Lembar Kerja Praktik</option>
            </select>
          </div>
          <div className="field" style={{ margin: '0', minWidth: '220px' }}>
            <label style={{ fontSize: '11px', color: 'var(--ink-faint)' }}>
              File (PDF/Word/PPT)
            </label>{' '}
            <input
              type="file"
              id="lkpdFile"
              accept=".pdf,.doc,.docx,.ppt,.pptx"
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
            onClick={() => uploadLkpd()}
          >
            Simpan
          </button>
        </div>
      </div>
      <div className="panel-card">
        <div className="table-head">
          <h2>
            Dokumen Terunggah{' '}
            <span className="badge" id="lkpdCount">
              0 dokumen
            </span>
          </h2>
        </div>
        <div id="lkpdListWrap" style={{ padding: '8px 20px 20px' }} />
      </div>
    </div>
  );
}
