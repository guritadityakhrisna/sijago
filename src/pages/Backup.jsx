// File: 02-versi-react-src/src/pages/Backup.jsx
// Halaman Backup & Tahun Ajaran Baru (#pageBackup).
// Markup ini dikonversi dari index.html versi 1 (class -> className, style -> objek, onclick -> onClick).
export default function Backup() {
  return (
    <div className="content-page" id="pageBackup" style={{ display: 'none' }}>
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
              <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
              <path d="M7 10l5 5 5-5" />
              <path d="M12 15V3" />
            </svg>
          </div>
          <div>
            <h1>{'Backup & Tahun Ajaran Baru'}</h1>
            <div className="sub">
              Unduh seluruh data ke komputer, lalu kosongkan data untuk memulai tahun ajaran baru
            </div>
          </div>
        </div>
      </div>
      <div className="panel-card" style={{ marginBottom: '18px', padding: '18px 20px' }}>
        <h2 style={{ fontSize: '15px', margin: '0 0 4px' }}>📥 Unduh Backup Lengkap</h2>
        <div className="sub" style={{ marginBottom: '14px' }}>
          Mengambil semua data langsung dari server (bukan dari tampilan yang sedang dibuka), lalu
          disimpan sebagai file di komputer Anda.{' '}
          <strong>Lakukan ini sebelum mereset data di bawah.</strong>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center' }}>
          <button className="btn primary" id="btnBackupJson" onClick={() => downloadBackupJson()}>
            ⬇ Unduh Backup (JSON · Lengkap)
          </button>{' '}
          <button className="btn" id="btnBackupExcel" onClick={() => downloadBackupExcel()}>
            ⬇ Unduh Backup (Excel)
          </button>{' '}
          <span id="backupStatusMsg" style={{ fontSize: '12.5px', color: 'var(--ink-soft)' }} />
        </div>
        <div className="sub" style={{ marginTop: '12px', fontSize: '11.5px', lineHeight: '1.6' }}>
          <strong>JSON</strong>
          : berisi semua data apa adanya termasuk file/foto yang diunggah (RPP, Bahan Ajar, LKPD,
          dst) — paling lengkap, cocok disimpan sebagai arsip.
          <br />
          <strong>Excel</strong>
          {
            ': ringkasan tiap data dalam bentuk tabel yang mudah dibuka & dibaca manual (isi file/foto tidak disertakan di Excel, hanya ada di JSON).'
          }
        </div>
      </div>
      <div id="lapHostBackup" />
      <div className="panel-card" style={{ marginBottom: '18px', border: '1px solid var(--red)' }}>
        <div className="table-head" style={{ background: 'var(--red-bg)' }}>
          <h2 style={{ color: 'var(--red)' }}>⚠️ Reset Data (Tahun Ajaran Baru)</h2>
        </div>
        <div style={{ padding: '16px 20px 20px' }}>
          <div className="sub" style={{ marginBottom: '14px', lineHeight: '1.6' }}>
            Menghapus data yang dicentang <strong>secara permanen dari server</strong> dan{' '}
            <strong>tidak bisa dibatalkan</strong>
            {
              '. Pastikan Anda sudah mengunduh backup di atas sebelum melanjutkan. Data pengaturan struktural (Data Master, Identitas & Kop Surat Jurnal)'
            }{' '}
            <strong>tidak</strong> termasuk di sini supaya aplikasi tetap bisa dipakai setelah
            direset.
          </div>
          <label
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              marginBottom: '10px',
              fontSize: '13px',
              fontWeight: '600',
              cursor: 'pointer',
            }}
          >
            <input
              type="checkbox"
              id="backupSelectAllChk"
              onChange={(event) => toggleAllBackupDomains(event.currentTarget.checked)}
            />{' '}
            Pilih Semua
          </label>
          <div
            id="backupDomainList"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill,minmax(220px,1fr))',
              gap: '8px',
              marginBottom: '16px',
            }}
          />
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              gap: '10px',
              borderTop: '1px solid var(--line)',
              paddingTop: '14px',
            }}
          >
            <label style={{ fontSize: '12.5px', color: 'var(--ink-soft)' }}>
              Ketik <strong className="mono">HAPUS</strong> untuk konfirmasi:
            </label>{' '}
            <input
              type="text"
              id="backupConfirmInput"
              placeholder="HAPUS"
              style={{
                height: '34px',
                borderRadius: '8px',
                border: '1px solid var(--line)',
                padding: '0 10px',
                fontSize: '13px',
                width: '120px',
              }}
              onInput={() => checkBackupResetEnable()}
            />{' '}
            <button
              className="btn"
              id="btnResetBackupData"
              disabled
              style={{ background: 'var(--red)', color: '#fff', border: 'none' }}
              onClick={() => resetSelectedBackupDomains()}
            >
              🗑 Hapus Data yang Dipilih
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
