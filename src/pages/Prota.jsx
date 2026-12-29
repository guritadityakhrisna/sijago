// File: 02-versi-react-src/src/pages/Prota.jsx
// Halaman Program Tahunan (Prota) (#pageProta).
// Markup ini dikonversi dari index.html versi 1 (class -> className, style -> objek, onclick -> onClick).
export default function Prota() {
  return (
    <div className="content-page" id="pageProta" style={{ display: 'none' }}>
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
              <rect x="3" y="4" width="18" height="17" rx="2" />
              <path d="M3 9h18M8 2v4M16 2v4" />
              <path d="M7.5 13h2M7.5 17h2M11.5 13h2M11.5 17h2M15.5 13h2M15.5 17h2" />
            </svg>
          </div>
          <div>
            <h1>Prota</h1>
            <div className="sub">
              {'Program Tahunan · ringkasan alokasi waktu Semester Ganjil & Genap'}
            </div>
          </div>
        </div>
      </div>
      <div className="panel-card" style={{ marginBottom: '18px' }}>
        <div
          style={{
            padding: '16px 20px',
            display: 'flex',
            flexWrap: 'wrap',
            gap: '14px',
            alignItems: 'flex-end',
          }}
        >
          <div className="field select-wrap" style={{ margin: '0', minWidth: '150px' }}>
            <label style={{ fontSize: '11px', color: 'var(--ink-faint)' }}>Kelas</label>
            <select id="protaKelas" onChange={() => renderProta()}></select>
          </div>
          <div className="field select-wrap" style={{ margin: '0', minWidth: '180px' }}>
            <label style={{ fontSize: '11px', color: 'var(--ink-faint)' }}>Mapel</label>
            <select id="protaMapel" onChange={() => renderProta()}></select>
          </div>
          <div
            id="protaMingguInfo"
            style={{ fontSize: '12px', color: 'var(--ink-faint)', paddingBottom: '8px' }}
          />
        </div>
      </div>
      <div className="panel-card" style={{ marginBottom: '18px' }}>
        <div className="table-head">
          <h2>
            Ringkasan Alokasi Waktu{' '}
            <span className="badge" id="protaCount">
              0 data
            </span>
          </h2>
        </div>
        <div id="protaSummaryWrap" style={{ padding: '8px 20px 20px' }} />
      </div>
      <div className="panel-card" style={{ marginBottom: '18px' }}>
        <div className="table-head">
          <h2>Peta Jalan Semester Ganjil</h2>
        </div>
        <div id="protaRoadmapGanjil" style={{ padding: '8px 20px 20px', overflowX: 'auto' }} />
      </div>
      <div className="panel-card">
        <div className="table-head">
          <h2>Peta Jalan Semester Genap</h2>
        </div>
        <div id="protaRoadmapGenap" style={{ padding: '8px 20px 20px', overflowX: 'auto' }} />
      </div>
    </div>
  );
}
