// File: 02-versi-react-src/src/pages/Laporan.jsx
// Halaman Laporan (#pageLaporan).
// Markup ini dikonversi dari index.html versi 1 (class -> className, style -> objek, onclick -> onClick).
export default function Laporan() {
  return (
    <div className="content-page" id="pageLaporan" style={{ display: 'none' }}>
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
            </svg>
          </div>
          <div>
            <h1>Laporan Kehadiran</h1>
            <div className="sub">
              Grafik kehadiran siswa per kelas · <span id="labelLaporanBulan">Juli</span>{' '}
              <span id="labelLaporanTahun">2026</span>
            </div>
          </div>
        </div>
      </div>
      <div id="lapHostLaporan" />
      <div className="panel-card" style={{ marginBottom: '18px' }}>
        <div className="filters">
          <div className="field select-wrap">
            <label>Bulan</label>
            <select id="lapBulan" />
          </div>
          <div className="field select-wrap">
            <label>Tahun</label>
            <select id="lapTahun" />
          </div>
          <button className="btn-apply" onClick={() => renderLaporan()}>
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
            Tampilkan
          </button>
        </div>
      </div>
      <div className="panel-card">
        <div className="table-head">
          <h2>
            Kehadiran per Kelas{' '}
            <span className="badge" id="lapCount">
              3 kelas
            </span>
          </h2>
        </div>
        <div
          id="lapChartWrap"
          style={{ padding: '6px 20px 14px', display: 'flex', flexDirection: 'column', gap: '6px' }}
        />
        <div className="table-scroll">
          <table className="att">
            <thead>
              <tr>
                <th className="name-col">Kelas</th>
                <th style={{ textAlign: 'center' }}>Hadir</th>
                <th style={{ textAlign: 'center' }}>Izin</th>
                <th style={{ textAlign: 'center' }}>Sakit</th>
                <th style={{ textAlign: 'center' }}>Alpha</th>
                <th style={{ textAlign: 'center' }}>% Kehadiran</th>
              </tr>
            </thead>
            <tbody id="lapTableBody" />
          </table>
        </div>
      </div>
      <div className="panel-card" style={{ marginTop: '20px' }}>
        <div className="table-head">
          <h2>
            {'Laporan Kehadiran & Nilai per Siswa'}{' '}
            <span className="badge" id="lapSemesterLabel">
              Semester Ganjil
            </span>
          </h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <select
              id="lapSiswaKelas"
              onChange={() => renderLaporan()}
              style={{
                height: '34px',
                borderRadius: '8px',
                border: '1px solid var(--line)',
                padding: '0 10px',
                fontSize: '13px',
                fontFamily: "'Inter',-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif",
                color: 'var(--ink)',
                background: 'var(--panel)',
              }}
            ></select>
            <div className="search-box">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="7" />
                <path d="M21 21l-4-4" />
              </svg>
              <input
                type="text"
                id="lapSiswaSearch"
                placeholder="Cari nama siswa..."
                onInput={() => renderLaporan()}
              />
            </div>
            <span className="badge count" id="lapSiswaCount">
              0 Siswa
            </span>{' '}
            <button className="btn pdf" onClick={() => exportLaporanSiswaPDF()}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M14 3H6a2 2 0 00-2 2v14a2 2 0 002 2h12a2 2 0 002-2V9z" />
                <path d="M14 3v6h6" />
              </svg>
              PDF
            </button>
          </div>
        </div>
        <div className="dash-legend" style={{ padding: '2px 20px 12px' }}>
          <span>
            <span className="dot" style={{ background: 'var(--green)' }} />
            Hadir
          </span>{' '}
          <span>
            <span className="dot" style={{ background: 'var(--amber)' }} />
            Izin
          </span>{' '}
          <span>
            <span className="dot" style={{ background: 'var(--blue)' }} />
            Sakit
          </span>{' '}
          <span>
            <span className="dot" style={{ background: 'var(--red)' }} />
            Alpha
          </span>{' '}
          <span>
            <span className="dot" style={{ background: 'var(--cyan)' }} />
            Nilai Modul (semakin hijau = semakin tinggi)
          </span>
        </div>
        <div className="table-scroll">
          <table className="att">
            <thead>
              <tr>
                <th className="name-col">Nama Siswa</th>
                <th style={{ minWidth: '80px' }}>Kelas</th>
                <th style={{ minWidth: '44px' }}>H</th>
                <th style={{ minWidth: '44px' }}>I</th>
                <th style={{ minWidth: '44px' }}>S</th>
                <th style={{ minWidth: '44px' }}>A</th>
                <th style={{ minWidth: '90px' }}>% Kehadiran</th>
                <th style={{ minWidth: '190px' }}>Tren Kehadiran Harian</th>
                <th style={{ minWidth: '90px' }}>Rata Nilai</th>
                <th style={{ minWidth: '130px' }}>Tren Nilai per Modul</th>
              </tr>
            </thead>
            <tbody id="lapSiswaTableBody" />
          </table>
        </div>
      </div>
    </div>
  );
}
