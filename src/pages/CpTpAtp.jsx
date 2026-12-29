// File: 02-versi-react-src/src/pages/CpTpAtp.jsx
// Halaman CP-TP-ATP (#pageCptpatp).
// Markup ini dikonversi dari index.html versi 1 (class -> className, style -> objek, onclick -> onClick).
export default function CpTpAtp() {
  return (
    <div className="content-page" id="pageCptpatp" style={{ display: 'none' }}>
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
              <path d="M4 19V5a2 2 0 012-2h8l6 6v10a2 2 0 01-2 2H6a2 2 0 01-2-2z" />
              <path d="M14 3v6h6" />
              <path d="M8 12h8M8 16h5" />
            </svg>
          </div>
          <div>
            <h1>CP-TP-ATP</h1>
            <div className="sub">{'Capaian, Tujuan & Alur Tujuan Pembelajaran'}</div>
          </div>
        </div>
        <div className="export-group">
          <button className="btn primary" onClick={() => toggleCptpatpForm()}>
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
            Tambah CP-TP-ATP
          </button>
        </div>
      </div>
      <div
        className="panel-card"
        id="cptpatpFormWrap"
        style={{ display: 'none', marginBottom: '18px' }}
      >
        <div className="table-head">
          <h2 id="cptpatpFormTitle">Tambah CP-TP-ATP</h2>
        </div>
        <div
          style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: '14px' }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px' }}>
            <div className="field select-wrap" style={{ margin: '0', minWidth: '150px' }}>
              <label style={{ fontSize: '11px', color: 'var(--ink-faint)' }}>Kelas</label>
              <select id="cptpatpKelas" />
            </div>
            <div className="field select-wrap" style={{ margin: '0', minWidth: '180px' }}>
              <label style={{ fontSize: '11px', color: 'var(--ink-faint)' }}>Mapel</label>
              <select id="cptpatpMapel" />
            </div>
            <div className="field" style={{ margin: '0', minWidth: '120px' }}>
              <label style={{ fontSize: '11px', color: 'var(--ink-faint)' }}>Fase</label>{' '}
              <input
                type="text"
                id="cptpatpFase"
                placeholder="Contoh: F"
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
          </div>
          <div className="field" style={{ margin: '0' }}>
            <label style={{ fontSize: '11px', color: 'var(--ink-faint)' }}>
              Capaian Pembelajaran (CP)
            </label>
            <textarea
              id="cptpatpCp"
              rows="3"
              placeholder="Tuliskan Capaian Pembelajaran..."
              style={{
                borderRadius: '8px',
                border: '1px solid var(--line)',
                padding: '8px 10px',
                fontSize: '13px',
                width: '100%',
                fontFamily: 'inherit',
                resize: 'vertical',
              }}
            />
          </div>
          <div className="field" style={{ margin: '0' }}>
            <label style={{ fontSize: '11px', color: 'var(--ink-faint)' }}>
              Tujuan Pembelajaran (TP)
            </label>
            <textarea
              id="cptpatpTp"
              rows="3"
              placeholder="Tuliskan Tujuan Pembelajaran..."
              style={{
                borderRadius: '8px',
                border: '1px solid var(--line)',
                padding: '8px 10px',
                fontSize: '13px',
                width: '100%',
                fontFamily: 'inherit',
                resize: 'vertical',
              }}
            />
          </div>
          <div className="field" style={{ margin: '0' }}>
            <label style={{ fontSize: '11px', color: 'var(--ink-faint)' }}>
              Alur Tujuan Pembelajaran (ATP)
            </label>
            <textarea
              id="cptpatpAtp"
              rows="3"
              placeholder="Tuliskan Alur Tujuan Pembelajaran..."
              style={{
                borderRadius: '8px',
                border: '1px solid var(--line)',
                padding: '8px 10px',
                fontSize: '13px',
                width: '100%',
                fontFamily: 'inherit',
                resize: 'vertical',
              }}
            />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <button
              type="button"
              className="btn primary"
              style={{ padding: '0 16px', height: '36px' }}
              onClick={() => saveCptpatpEntry()}
            >
              💾 Simpan
            </button>{' '}
            <button
              type="button"
              className="btn"
              style={{ padding: '0 16px', height: '36px' }}
              onClick={() => toggleCptpatpForm()}
            >
              Batal
            </button>{' '}
            <span
              id="cptpatpSavedMsg"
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
            Daftar CP-TP-ATP{' '}
            <span className="badge" id="cptpatpCount">
              0 data
            </span>
          </h2>
        </div>
        <div id="cptpatpListWrap" style={{ padding: '8px 20px 20px' }} />
      </div>
    </div>
  );
}
