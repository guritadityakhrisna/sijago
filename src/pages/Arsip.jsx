// File: 02-versi-react-src/src/pages/Arsip.jsx
// Halaman Arsip Tahun Pelajaran (#pageArsip).
// Markup ini dikonversi dari index.html versi 1 (class -> className, style -> objek, onclick -> onClick).
export default function Arsip() {
  return (
    <div className="content-page" id="pageArsip" style={{ display: 'none' }}>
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
              <rect x="3" y="4" width="18" height="4" rx="1" />
              <path d="M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8" />
              <path d="M10 12h4" />
            </svg>
          </div>
          <div>
            <h1>Arsip Tahun Pelajaran</h1>
            <div className="sub">
              Simpan salinan siswa, absensi, dan nilai per tahun pelajaran agar tetap bisa dilihat
              dan dilaporkan setelah data direset
            </div>
          </div>
        </div>
      </div>
      <div
        className="panel-card"
        style={{ marginBottom: '18px', padding: '18px 20px' }}
        id="arsipServerCard"
      >
        <h2 style={{ fontSize: '15px', margin: '0 0 6px' }}>☁ Penyimpanan Server (Supabase)</h2>
        <div
          id="arsipServerMsg"
          style={{ fontSize: '12.5px', lineHeight: '1.6', color: 'var(--ink-soft)' }}
        >
          Memeriksa koneksi ke server...
        </div>
        <div id="arsipSqlWrap" style={{ display: 'none', marginTop: '12px' }}>
          <pre
            id="arsipSqlText"
            style={{
              margin: '0',
              padding: '12px 14px',
              background: '#0F1A2B',
              color: '#DCE6F5',
              borderRadius: '10px',
              fontSize: '11.5px',
              lineHeight: '1.55',
              overflow: 'auto',
              maxHeight: '260px',
              whiteSpace: 'pre',
            }}
          />
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '10px',
              alignItems: 'center',
              marginTop: '10px',
            }}
          >
            <button className="btn primary" onClick={() => arsipSalinSql()}>
              📋 Salin SQL
            </button>{' '}
            <button className="btn" onClick={() => arsipRender()}>
              🔄 Cek Ulang
            </button>{' '}
            <span id="arsipServerCopy" style={{ fontSize: '12.5px' }} />
          </div>
        </div>
      </div>
      <div className="panel-card" style={{ marginBottom: '18px', padding: '18px 20px' }}>
        <h2 style={{ fontSize: '15px', margin: '0 0 4px' }}>💾 Simpan Arsip</h2>
        <div
          className="sub"
          style={{ marginBottom: '14px', fontSize: '12.5px', lineHeight: '1.6' }}
        >
          Menyimpan salinan{' '}
          <b>data siswa, absensi (Juli–Juni tahun pelajaran itu), dan semua nilai</b> semua kelas.
          Arsip disimpan di <b>server (Supabase)</b> sehingga tetap ada walau data aplikasi direset,
          dan bisa diunduh sebagai file <b>.json</b> sebagai cadangan tambahan.
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'flex-end' }}>
          <div className="field select-wrap" style={{ minWidth: '180px' }}>
            <label>Tahun Pelajaran</label>
            <select id="arsipTA" />
          </div>
          <label
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontSize: '12.5px',
              color: 'var(--ink-soft)',
              paddingBottom: '10px',
            }}
          >
            <input type="checkbox" id="arsipSekalianUnduh" defaultChecked /> Sekalian unduh file
            cadangan (.json)
          </label>{' '}
          <button className="btn primary" id="btnArsipSimpan" onClick={() => arsipSimpan()}>
            💾 Simpan Arsip Sekarang
          </button>{' '}
          <button className="btn" onClick={() => document.getElementById('arsipFile').click()}>
            📂 Impor Arsip (.json)
          </button>{' '}
          <input
            type="file"
            id="arsipFile"
            accept=".json,application/json"
            style={{ display: 'none' }}
            onChange={(event) => arsipImporFile(event.currentTarget)}
          />
        </div>
        <div
          id="arsipStatus"
          style={{ marginTop: '10px', fontSize: '12.5px', color: 'var(--ink-soft)' }}
        />
      </div>
      <div className="panel-card" style={{ marginBottom: '18px' }}>
        <div className="table-head">
          <h2>
            Daftar Arsip{' '}
            <span className="badge" id="arsipCount">
              0 arsip
            </span>
          </h2>
        </div>
        <div className="table-scroll">
          <table className="att">
            <thead>
              <tr>
                <th className="name-col" style={{ textAlign: 'left' }}>
                  Tahun Pelajaran
                </th>
                <th>Disimpan</th>
                <th>Kelas</th>
                <th>Siswa</th>
                <th>Catatan Absensi</th>
                <th>Nilai Terisi</th>
                <th>Ukuran</th>
                <th style={{ textAlign: 'center' }}>Aksi</th>
              </tr>
            </thead>
            <tbody id="arsipBody" />
          </table>
        </div>
        <div
          className="sub"
          style={{ padding: '12px 20px 16px', fontSize: '11.5px', lineHeight: '1.6' }}
        >
          <b>Catatan:</b> arsip bertanda <b>☁ Server</b> tersimpan di Supabase dan{' '}
          <b>tidak ikut terhapus</b> saat Reset Data. Arsip bertanda <b>Browser</b> hanya ada di
          perangkat ini (muncul bila tabel server belum dibuat); gunakan tombol{' '}
          <b>Pindah ke server</b> setelah tabel siap. Tetap simpan file <b>.json</b> sebagai
          cadangan.
        </div>
      </div>
    </div>
  );
}
