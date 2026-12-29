// File: 02-versi-react-src/src/pages/Formatif.jsx
// Halaman Nilai Formatif (#pageFormatif).
// Markup ini dikonversi dari index.html versi 1 (class -> className, style -> objek, onclick -> onClick).
export default function Formatif() {
  return (
    <div className="content-page" id="pageFormatif" style={{ display: 'none' }}>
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
              <path d="M6 3h9l5 5v13H6z" />
              <path d="M9 12h6M9 16h6M9 8h2" />
            </svg>
          </div>
          <div>
            <h1>Nilai Formatif</h1>
            <div className="sub">
              Kelas <span id="labelKelasFormatif">X TAV 1</span> · Semester{' '}
              <span id="labelSemesterFormatif">Ganjil</span> · klik nilai untuk mengisi
            </div>
          </div>
        </div>
        <div className="export-group">
          <div className="field select-wrap" style={{ minWidth: '150px', margin: '0' }}>
            <select id="formatifSemesterSelect" style={{ height: '36px' }}>
              <option value="Ganjil">Semester Ganjil</option>
              <option value="Genap">Semester Genap</option>
            </select>
          </div>
          <div className="field select-wrap" style={{ minWidth: '150px', margin: '0' }}>
            <select id="formatifKelasSelect" style={{ height: '36px' }} />
          </div>
          <button className="btn pdf" onClick={() => downloadFormatifPDF()}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M14 3H6a2 2 0 00-2 2v14a2 2 0 002 2h12a2 2 0 002-2V9z" />
              <path d="M14 3v6h6" />
            </svg>
            Download PDF
          </button>
        </div>
      </div>
      <div className="panel-card" style={{ marginBottom: '18px' }}>
        <div className="filters" style={{ gridTemplateColumns: 'auto auto auto auto 1fr' }}>
          <div className="field">
            <label>Formatif dari</label>{' '}
            <input type="number" id="formatifModulDari" min="1" defaultValue="1" />
          </div>
          <div className="field">
            <label>Formatif sampai</label>{' '}
            <input type="number" id="formatifModulSampai" min="1" defaultValue="17" />
          </div>
          <button className="btn-apply" onClick={() => applyFormatifModulRange()}>
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M4 4h16l-6 8v6l-4 2v-8z" />
            </svg>
            Terapkan
          </button>{' '}
          <button className="btn primary" onClick={() => simpanFormatif()}>
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2z" />
              <path d="M17 21v-8H7v8M7 3v5h8" />
            </svg>
            Simpan
          </button>
        </div>
      </div>
      <div className="panel-card">
        <div className="table-head">
          <h2>
            Daftar Nilai Formatif{' '}
            <span className="badge" id="formatifCount">
              1 data
            </span>
          </h2>
        </div>
        <div className="table-scroll">
          <table className="att" id="formatifTable" style={{ minWidth: '1550px' }}>
            <thead>
              <tr id="formatifHeadRow" />
            </thead>
            <tbody id="formatifBody" />
          </table>
        </div>
        <div
          style={{
            padding: '16px 20px',
            borderTop: '1px solid var(--line-soft)',
            display: 'flex',
            justifyContent: 'flex-end',
          }}
        >
          <button className="btn primary" onClick={() => simpanFormatif()}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2z" />
              <path d="M17 21v-8H7v8M7 3v5h8" />
            </svg>
            Simpan
          </button>
        </div>
      </div>
    </div>
  );
}
