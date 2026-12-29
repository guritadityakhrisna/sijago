// File: 02-versi-react-src/src/pages/Kehadiran.jsx
// Halaman Kehadiran (#pageKehadiran).
// Markup ini dikonversi dari index.html versi 1 (class -> className, style -> objek, onclick -> onClick).
export default function Kehadiran() {
  return (
    <div className="content-page" id="pageKehadiran" style={{ display: 'none' }}>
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
              <path d="M9 12l2 2 4-4" />
              <circle cx="12" cy="12" r="9" />
            </svg>
          </div>
          <div>
            <h1>Kehadiran Siswa</h1>
            <div className="sub">
              Kelas <span id="labelKelas1">X TAV 1</span> · Bulan <span id="labelBulan">Juli</span>{' '}
              <span id="labelTahun">2026</span>
            </div>
          </div>
        </div>
        <div className="export-group">
          <button className="btn primary" onClick={() => openAbsenModal()}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 12l2 2 4-4" />
              <circle cx="12" cy="12" r="9" />
            </svg>
            Ambil Absen Harian
          </button>{' '}
          <button className="btn pdf" onClick={() => exportKehadiranPDF()}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M14 3H6a2 2 0 00-2 2v14a2 2 0 002 2h12a2 2 0 002-2V9z" />
              <path d="M14 3v6h6" />
            </svg>
            PDF
          </button>{' '}
          <button className="btn excel" onClick={() => exportKehadiranExcel()}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M14 3H6a2 2 0 00-2 2v14a2 2 0 002 2h12a2 2 0 002-2V9z" />
              <path d="M14 3v6h6" />
            </svg>
            Excel
          </button>
        </div>
      </div>
      <div className="stats">
        <div className="stat hadir">
          <div className="top">
            <div className="num" id="statHadir">
              0
            </div>
            <div className="led" />
          </div>
          <div className="lbl">Hadir</div>
        </div>
        <div className="stat izin">
          <div className="top">
            <div className="num" id="statIzin">
              0
            </div>
            <div className="led" />
          </div>
          <div className="lbl">Izin</div>
        </div>
        <div className="stat sakit">
          <div className="top">
            <div className="num" id="statSakit">
              0
            </div>
            <div className="led" />
          </div>
          <div className="lbl">Sakit</div>
        </div>
        <div className="stat alpha">
          <div className="top">
            <div className="num" id="statAlpha">
              0
            </div>
            <div className="led" />
          </div>
          <div className="lbl">Alpha</div>
        </div>
      </div>
      <div className="panel-card" style={{ marginBottom: '18px' }}>
        <div className="filters">
          <div className="field select-wrap">
            <label>Kelas</label>
            <select id="fKelas" />
          </div>
          <div className="field select-wrap">
            <label>Bulan</label>
            <select id="fBulan" />
          </div>
          <div className="field select-wrap">
            <label>Tahun</label>
            <select id="fTahun">
              <option>2026</option>
              <option>2025</option>
            </select>
          </div>
          <div className="field select-wrap">
            <label>Mata Pelajaran</label>
            <select id="fMapel">
              <option value="all">Semua Mapel</option>
              <option value="BING">Bahasa Inggris</option>
              <option value="DEL">Digital Elektronika</option>
              <option value="PRG">Pemrograman C++/Python</option>
              <option value="IOT">Sistem IoT</option>
            </select>
          </div>
          <div className="field select-wrap">
            <label>Status</label>
            <select id="fStatus">
              <option value="all">Semua</option>
              <option value="H">Hadir</option>
              <option value="I">Izin</option>
              <option value="S">Sakit</option>
              <option value="A">Alpha</option>
            </select>
          </div>
          <button className="btn-apply" onClick={() => renderTable()}>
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
        <div className="absen-head">
          <div className="absen-head-row">
            <span className="lbl">Kelas / Komp. Keahlian</span>
            <span className="val" id="absenKelas">
              : X TAV 1
            </span>
          </div>
          <div className="absen-head-row">
            <span className="lbl">Bulan / Tahun</span>
            <span className="val" id="absenBulan">
              : -
            </span>
          </div>
        </div>
        <div className="table-head">
          <h2>
            Rekap Kehadiran{' '}
            <span className="badge" id="dataCount">
              1 data
            </span>
          </h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div className="search-box">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="7" />
                <path d="M21 21l-4-4" />
              </svg>
              <input
                type="text"
                id="searchName"
                placeholder="Cari nama siswa..."
                onInput={() => renderTable()}
              />
            </div>
            <span className="badge count" id="siswaCount">
              10 Siswa
            </span>
          </div>
        </div>
        <div className="table-scroll">
          <table className="att rekap-blue">
            <thead>
              <tr id="tableHeadRow" />
            </thead>
            <tbody id="tableBody" />
          </table>
        </div>
      </div>
      <div className="panel-card" id="rekapSIACard" style={{ marginTop: '18px' }}>
        <div className="table-head">
          <h2>
            Rekap Sakit / Izin / Alpha{' '}
            <span className="badge" id="rekapSIACount">
              0 siswa
            </span>
          </h2>
          <div className="export-group">
            <button className="btn pdf" onClick={() => exportRekapSIAPDF()}>
              PDF
            </button>{' '}
            <button className="btn excel" onClick={() => exportRekapSIAExcel()}>
              Excel
            </button>
          </div>
        </div>
        <div className="filters" style={{ paddingBottom: '6px' }}>
          <div className="field select-wrap">
            <label>Kelas</label>
            <select id="rekapKelas" onChange={() => renderRekapSIA()}></select>
          </div>
          <div className="field select-wrap">
            <label>Rekap</label>
            <select id="rekapMode" onChange={() => renderRekapSIA()}>
              <option value="bulan">Per Bulan</option>
              <option value="semester">Per Semester</option>
            </select>
          </div>
          <div className="field select-wrap">
            <label>Tahun Ajaran</label>
            <select id="rekapTA" onChange={() => renderRekapSIA()}></select>
          </div>
          <div className="field select-wrap">
            <label>Semester</label>
            <select id="rekapSemester" onChange={() => rekapSemesterChanged()}>
              <option value="Ganjil">Semester 1 (Ganjil)</option>
              <option value="Genap">Semester 2 (Genap)</option>
            </select>
          </div>
          <div className="field select-wrap" id="rekapBulanWrap">
            <label>Bulan</label>
            <select id="rekapBulan" onChange={() => renderRekapSIA()}></select>
          </div>
        </div>
        <div
          style={{ padding: '0 20px 12px', fontSize: '11.5px', color: 'var(--ink-faint)' }}
          id="rekapSIAInfo"
        />
        <div className="table-scroll">
          <table className="att rekap-blue">
            <thead>
              <tr id="rekapSIAHead" />
            </thead>
            <tbody id="rekapSIABody" />
          </table>
        </div>
      </div>
    </div>
  );
}
