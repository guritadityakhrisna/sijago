// File: 02-versi-react-src/src/pages/Sintaks.jsx
// Halaman Sintaks Pembelajaran (#pageSintaks).
// Markup ini dikonversi dari index.html versi 1 (class -> className, style -> objek, onclick -> onClick).
export default function Sintaks() {
  return (
    <div className="content-page" id="pageSintaks" style={{ display: 'none' }}>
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
              <path d="M9 6l6 6-6 6" />
              <path d="M4 6h1M4 12h1M4 18h1" />
            </svg>
          </div>
          <div>
            <h1>Sintaks Pembelajaran</h1>
            <div className="sub">
              Pilih model pembelajaran untuk melihat langkah-langkah sintaksnya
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
          <div className="field select-wrap" style={{ margin: '0', minWidth: '260px', flex: '1' }}>
            <label style={{ fontSize: '11px', color: 'var(--ink-faint)' }}>
              Model Pembelajaran
            </label>
            <select id="sintaksModel" onChange={() => onSintaksModelChange()}></select>
          </div>
          <div className="field select-wrap" style={{ margin: '0', minWidth: '150px' }}>
            <label style={{ fontSize: '11px', color: 'var(--ink-faint)' }}>Kelas</label>
            <select id="sintaksKelas" onChange={() => onSintaksKelasChange()}></select>
          </div>
          <div className="field select-wrap" style={{ margin: '0', minWidth: '150px' }}>
            <label style={{ fontSize: '11px', color: 'var(--ink-faint)' }}>Hari</label>
            <select id="sintaksHari" onChange={() => onSintaksHariChange()}>
              <option value="">Pilih hari</option>
              <option>Senin</option>
              <option>Selasa</option>
              <option>Rabu</option>
              <option>Kamis</option>
              <option>Jumat</option>
              <option>Sabtu</option>
              <option>Minggu</option>
            </select>
          </div>
        </div>
      </div>
      <div className="panel-card" style={{ marginBottom: '18px' }} id="sintaksMindmapCard">
        <div className="table-head">
          <h2>
            🧠 Mindmap Sintaks{' '}
            <span className="badge" id="smmBadge">
              0 cabang
            </span>
          </h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <button
              type="button"
              className="btn"
              style={{ padding: '0 14px', height: '30px', fontSize: '12px' }}
              onClick={() => smmReplay()}
            >
              ▶ Putar satu per satu
            </button>{' '}
            <button
              type="button"
              className="btn"
              id="smmToggleBtn"
              style={{ padding: '0 14px', height: '30px', fontSize: '12px' }}
              onClick={() => smmToggle()}
            >
              ▾ Sembunyikan
            </button>
          </div>
        </div>
        <div id="smmBody" style={{ padding: '6px 20px 16px' }}>
          <div id="sintaksMindmap" />
          <div
            className="sub"
            style={{ fontSize: '11.5px', color: 'var(--ink-faint)', marginTop: '6px' }}
          >
            Ikuti nomor searah jarum jam. Klik sebuah cabang untuk menuju langkahnya di bawah.
            Cabang bertanda <b style={{ color: 'var(--green)' }}>● Aktif</b> adalah langkah yang
            sedang diaktifkan, jam tampil bila sudah diisi.
          </div>
        </div>
      </div>
      <div className="panel-card">
        <div
          id="sintaksLoadErrBanner"
          style={{
            display: 'none',
            padding: '10px 20px',
            background: '#fef2f2',
            color: '#dc2626',
            fontSize: '12.5px',
            fontWeight: '600',
            borderBottom: '1px solid #fecaca',
          }}
        />
        <div className="table-head">
          <h2 id="sintaksTitle">Model Pembelajaran</h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span className="badge" id="sintaksBadge">
              0 langkah
            </span>{' '}
            <button
              type="button"
              className="btn"
              id="sintaksLihatBtn"
              style={{ padding: '0 14px', height: '30px', fontSize: '12px' }}
              onClick={() => toggleLihatJadwalPanel()}
            >
              👁️ Lihat Jadwal
            </button>{' '}
            <button
              type="button"
              className="btn"
              id="sintaksSalinBtn"
              style={{ padding: '0 14px', height: '30px', fontSize: '12px' }}
              onClick={() => toggleSalinJadwalPanel()}
            >
              📋 Salin Jadwal
            </button>{' '}
            <button
              type="button"
              className="btn primary"
              id="sintaksAktifkanSemuaBtn"
              style={{ padding: '0 14px', height: '30px', fontSize: '12px' }}
              onClick={() => toggleSemuaSintaksAktif()}
            >
              Aktifkan Semua
            </button>{' '}
            <span
              id="sintaksSaveMsg"
              style={{ fontSize: '11.5px', fontWeight: '600', display: 'none' }}
            />
          </div>
        </div>
        <div
          id="sintaksLihatPanel"
          style={{
            display: 'none',
            padding: '14px 20px',
            borderBottom: '1px solid var(--line-soft)',
            background: 'var(--board)',
            maxHeight: '420px',
            overflow: 'auto',
          }}
        />
        <div
          id="sintaksSalinPanel"
          style={{
            display: 'none',
            padding: '14px 20px',
            borderBottom: '1px solid var(--line-soft)',
            background: 'var(--board)',
          }}
        />
        <div id="sintaksWrap" style={{ padding: '8px 20px 20px' }} />
      </div>
    </div>
  );
}
