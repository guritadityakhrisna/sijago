// File: 02-versi-react-src/src/pages/Prakerin.jsx
// Halaman Magang/Prakerin (#pagePrakerin).
// Markup ini dikonversi dari index.html versi 1 (class -> className, style -> objek, onclick -> onClick).
export default function Prakerin() {
  return (
    <div className="content-page" id="pagePrakerin" style={{ display: 'none' }}>
      <div className="panel-card">
        <div className="table-head">
          <h2>
            Magang/Prakerin <span className="badge" id="pkrInfo" />
          </h2>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
            <select
              id="pkrKelas"
              onChange={() => renderPrakerin()}
              style={{
                height: '34px',
                borderRadius: '8px',
                border: '1px solid var(--line)',
                padding: '0 10px',
              }}
            ></select>
            <div className="search-box">
              <input
                type="text"
                id="pkrCari"
                placeholder="Cari nama siswa..."
                onInput={() => renderPrakerin()}
              />
            </div>
            <button className="btn pdf" onClick={() => pkrPdf()}>
              PDF Semua
            </button>
          </div>
        </div>
        <div id="pkrMsg" style={{ padding: '0 20px 8px', fontSize: '13px', color: 'var(--red)' }} />
        <div
          id="pkrMapel"
          style={{
            display: 'flex',
            gap: '14px',
            flexWrap: 'wrap',
            padding: '4px 20px 12px',
            fontSize: '13px',
          }}
        />
        <div className="table-scroll">
          <table className="att">
            <thead>
              <tr>
                <th>No</th>
                <th className="name-col">Nama Siswa</th>
                <th>Kelas</th>
                <th>Nilai</th>
                <th>Sikap</th>
                <th>Tuntas</th>
                <th>PDF</th>
              </tr>
            </thead>
            <tbody id="pkrBody" />
          </table>
        </div>
      </div>
    </div>
  );
}
