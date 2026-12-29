// File: 02-versi-react-src/src/pages/Tautan.jsx
// Halaman Link (#pageLink).
// Markup ini dikonversi dari index.html versi 1 (class -> className, style -> objek, onclick -> onClick).
export default function Tautan() {
  return (
    <div className="content-page" id="pageLink" style={{ display: 'none' }}>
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
              <path d="M10 13a5 5 0 007.07 0l2.83-2.83a5 5 0 00-7.07-7.07l-1.5 1.5" />
              <path d="M14 11a5 5 0 00-7.07 0L4.1 13.83a5 5 0 007.07 7.07l1.5-1.5" />
            </svg>
          </div>
          <div>
            <h1>Link</h1>
            <div className="sub">Kumpulan tautan referensi</div>
          </div>
        </div>
        <div className="export-group">
          <button className="btn primary" onClick={() => toggleLinkForm()}>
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
            Tambah Link
          </button>
        </div>
      </div>
      <div
        className="panel-card"
        id="linkFormWrap"
        style={{ display: 'none', marginBottom: '18px' }}
      >
        <div className="table-head">
          <h2 id="linkFormTitle">Tambah Link</h2>
        </div>
        <div
          style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: '14px' }}
        >
          <div className="field" style={{ margin: '0' }}>
            <label style={{ fontSize: '11px', color: 'var(--ink-faint)' }}>Judul</label>{' '}
            <input
              type="text"
              id="linkJudul"
              placeholder="Judul link..."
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
          <div className="field" style={{ margin: '0' }}>
            <label style={{ fontSize: '11px', color: 'var(--ink-faint)' }}>URL</label>{' '}
            <input
              type="url"
              id="linkUrl"
              placeholder="https://..."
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
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <button
              type="button"
              className="btn primary"
              style={{ padding: '0 16px', height: '36px' }}
              onClick={() => saveLinkEntry()}
            >
              💾 Simpan
            </button>{' '}
            <button
              type="button"
              className="btn"
              style={{ padding: '0 16px', height: '36px' }}
              onClick={() => toggleLinkForm()}
            >
              Batal
            </button>{' '}
            <span
              id="linkSavedMsg"
              style={{ fontSize: '12px', color: 'var(--green)', display: 'none' }}
            >
              ✓ Tersimpan.
            </span>
          </div>
        </div>
      </div>
      <div className="panel-card">
        <div className="table-head">
          <h2>
            Daftar Link{' '}
            <span className="badge" id="linkCount">
              0 data
            </span>
          </h2>
        </div>
        <div style={{ padding: '16px 20px 20px' }} id="linkListWrap" />
      </div>
    </div>
  );
}
