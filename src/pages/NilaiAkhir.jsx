// File: 02-versi-react-src/src/pages/NilaiAkhir.jsx
// Halaman Nilai Akhir (PTS/PAS) (#pageNilaiAkhir).
// Markup ini dikonversi dari index.html versi 1 (class -> className, style -> objek, onclick -> onClick).
export default function NilaiAkhir() {
  return (
    <div className="content-page" id="pageNilaiAkhir" style={{ display: 'none' }}>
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
            <h1>Nilai Akhir</h1>
            <div className="sub">
              Kelas <span id="labelKelasNilaiAkhir">X TAV 1</span> · Semester{' '}
              <span id="labelSemesterNilaiAkhir">Ganjil</span> · klik PTS/PAS untuk mengisi
            </div>
          </div>
        </div>
        <div className="export-group">
          <div className="field select-wrap" style={{ minWidth: '150px', margin: '0' }}>
            <select id="nilaiAkhirSemesterSelect" style={{ height: '36px' }}>
              <option value="Ganjil">Semester Ganjil</option>
              <option value="Genap">Semester Genap</option>
            </select>
          </div>
          <div className="field select-wrap" style={{ minWidth: '150px', margin: '0' }}>
            <select id="nilaiAkhirKelasSelect" style={{ height: '36px' }} />
          </div>
          <button className="btn pdf" onClick={() => downloadNilaiAkhirPDF()}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M14 3H6a2 2 0 00-2 2v14a2 2 0 002 2h12a2 2 0 002-2V9z" />
              <path d="M14 3v6h6" />
            </svg>
            Download PDF
          </button>{' '}
          <button className="btn excel" onClick={() => downloadNilaiAkhirExcel()}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M14 3H6a2 2 0 00-2 2v14a2 2 0 002 2h12a2 2 0 002-2V9z" />
              <path d="M14 3v6h6" />
            </svg>
            Download Excel
          </button>
        </div>
      </div>
      <div className="panel-card">
        <div className="table-head">
          <h2>
            Rekap Nilai Akhir{' '}
            <span className="badge" id="nilaiAkhirCount">
              1 data
            </span>
          </h2>
        </div>
        <div style={{ padding: '0 20px 14px', fontSize: '11.5px', color: 'var(--ink-faint)' }}>
          {
            'Rata Formatif & Rata Modul (Sumatif) diambil otomatis dari menu Formatif dan Sumatif, sesuai rentang modul yang terakhir diinput di masing-masing menu. PTS dan PAS diisi manual dengan klik. Nilai Akhir Rapor = rata-rata dari komponen yang sudah terisi. Nilai Semester 1 (Ganjil) dan Semester 2 (Genap) dihitung dengan rumus yang sama dan selalu tampil, apa pun semester yang dipilih.'
          }
        </div>
        <div className="table-scroll">
          <table className="att" id="nilaiAkhirTable" style={{ minWidth: '1150px' }}>
            <thead>
              <tr>
                <th className="no-col">No</th>
                <th className="name-col">Nama</th>
                <th className="induk-col">NIS</th>
                <th className="jk-col">JK</th>
                <th className="rata-col">Rata Formatif</th>
                <th className="rata-col">Rata Modul (Sumatif)</th>
                <th className="pts-col">PTS</th>
                <th className="pas-col">PAS</th>
                <th className="akhir-col">Nilai Akhir Rapor</th>
                <th className="predikat-col">Predikat / Status</th>
                <th className="akhir-col">Nilai Semester 1</th>
                <th className="akhir-col">Nilai Semester 2</th>
              </tr>
            </thead>
            <tbody id="nilaiAkhirBody" />
          </table>
        </div>
      </div>
      <div className="panel-card" id="rekapNilaiCard" style={{ marginTop: '18px' }}>
        <div className="table-head">
          <h2>
            {'Rekap Nilai Per Bulan & Per Semester'}{' '}
            <span className="badge" id="rekapNilaiCount">
              0 siswa
            </span>
          </h2>
          <div className="export-group">
            <button className="btn pdf" onClick={() => exportRekapNilaiPDF()}>
              PDF
            </button>{' '}
            <button className="btn excel" onClick={() => exportRekapNilaiExcel()}>
              Excel
            </button>
          </div>
        </div>
        <div className="filters" style={{ paddingBottom: '6px' }}>
          <div className="field select-wrap">
            <label>Rekap</label>
            <select id="rekapNilaiMode" onChange={() => renderRekapNilai()}>
              <option value="bulan">Per Bulan</option>
              <option value="semester">Per Semester</option>
            </select>
          </div>
          <div className="field select-wrap" id="rekapNilaiSemWrap">
            <label>Semester</label>
            <select id="rekapNilaiSemester" onChange={() => rekapNilaiSemesterChanged()}>
              <option value="Ganjil">Semester 1 (Ganjil)</option>
              <option value="Genap">Semester 2 (Genap)</option>
            </select>
          </div>
          <div className="field select-wrap" id="rekapNilaiBulanWrap">
            <label>Bulan</label>
            <select id="rekapNilaiBulan" onChange={() => renderRekapNilai()}></select>
          </div>
          <button className="btn-apply" id="rekapNilaiMapBtn" onClick={() => toggleNilaiBulanMap()}>
            Atur Modul per Bulan
          </button>
        </div>
        <div id="rekapNilaiMapWrap" style={{ display: 'none', padding: '0 20px 12px' }} />
        <div
          style={{ padding: '0 20px 12px', fontSize: '11.5px', color: 'var(--ink-faint)' }}
          id="rekapNilaiInfo"
        />
        <div className="table-scroll">
          <table className="att rekap-blue">
            <thead>
              <tr id="rekapNilaiHead" />
            </thead>
            <tbody id="rekapNilaiBody" />
          </table>
        </div>
      </div>
    </div>
  );
}
