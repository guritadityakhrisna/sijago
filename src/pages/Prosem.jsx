// File: 02-versi-react-src/src/pages/Prosem.jsx
// Halaman Program Semester (Prosem) (#pageProsem).
// Markup ini dikonversi dari index.html versi 1 (class -> className, style -> objek, onclick -> onClick).
export default function Prosem() {
  return (
    <div className="content-page" id="pageProsem" style={{ display: 'none' }}>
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
              <path d="M6.5 13.5l3 3 6-6" />
            </svg>
          </div>
          <div>
            <h1>Prosem</h1>
            <div className="sub">{'Program Semester · Alokasi Waktu & Jadwal Mingguan'}</div>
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
            <select id="prosemKelas" onChange={() => onProsemFilterChange()}></select>
          </div>
          <div className="field select-wrap" style={{ margin: '0', minWidth: '180px' }}>
            <label style={{ fontSize: '11px', color: 'var(--ink-faint)' }}>Mapel</label>
            <select id="prosemMapel" onChange={() => onProsemFilterChange()}></select>
          </div>
          <div className="field select-wrap" style={{ margin: '0', minWidth: '150px' }}>
            <label style={{ fontSize: '11px', color: 'var(--ink-faint)' }}>Semester</label>
            <select id="prosemSemester" onChange={() => onProsemFilterChange()}>
              <option value="Ganjil">Semester Ganjil</option>
              <option value="Genap">Semester Genap</option>
            </select>
          </div>
          <div
            id="prosemMingguInfo"
            style={{ fontSize: '12px', color: 'var(--ink-faint)', paddingBottom: '8px' }}
          />
        </div>
      </div>
      <div className="panel-card" style={{ marginBottom: '18px' }}>
        <div className="table-head">
          <h2>Kalender Semester</h2>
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
          <div className="field" style={{ margin: '0', minWidth: '160px' }}>
            <label style={{ fontSize: '11px', color: 'var(--ink-faint)' }}>
              Tanggal Mulai Semester
            </label>{' '}
            <input
              type="date"
              id="prosemTglMulai"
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
          <div className="field" style={{ margin: '0', minWidth: '160px' }}>
            <label style={{ fontSize: '11px', color: 'var(--ink-faint)' }}>
              Tanggal Selesai Semester
            </label>{' '}
            <input
              type="date"
              id="prosemTglSelesai"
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
          <div className="field" style={{ margin: '0', minWidth: '130px' }}>
            <label style={{ fontSize: '11px', color: 'var(--ink-faint)' }}>Jumlah Minggu</label>{' '}
            <input
              type="number"
              id="prosemJumlahMinggu"
              min="1"
              max="30"
              defaultValue="18"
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
          <button
            type="button"
            className="btn primary"
            style={{ padding: '0 16px', height: '36px' }}
            onClick={() => saveProsemConfig()}
          >
            💾 Simpan Kalender
          </button>{' '}
          <span
            id="prosemConfigSavedMsg"
            style={{ fontSize: '12px', color: 'var(--green)', display: 'none' }}
          >
            ✓ Tersimpan.
          </span>
          <div style={{ fontSize: '11.5px', color: 'var(--ink-faint)', width: '100%' }}>
            Kosongkan tanggal untuk memakai standar 18 minggu (jadwal minggu ke-1 s/d ke-18) tanpa
            tanggal kalender.
          </div>
        </div>
      </div>
      <div className="panel-card" style={{ marginBottom: '18px' }}>
        <div className="table-head">
          <h2>
            {'Capaian & Tujuan Pembelajaran'}{' '}
            <span className="badge" id="prosemCount">
              0 data
            </span>
          </h2>
        </div>
        <div id="prosemListWrap" style={{ padding: '8px 20px 20px' }} />
      </div>
      <div className="panel-card">
        <div className="table-head">
          <h2>
            Peta Jalan Pembelajaran{' '}
            <span
              className="badge mono"
              id="prosemMingguSekarangBadge"
              style={{ background: 'var(--cyan-bg)', color: 'var(--cyan-dark)' }}
            />
          </h2>
        </div>
        <div id="prosemRoadmapWrap" style={{ padding: '8px 20px 20px', overflowX: 'auto' }} />
      </div>
    </div>
  );
}
