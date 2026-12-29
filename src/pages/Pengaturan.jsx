// File: 02-versi-react-src/src/pages/Pengaturan.jsx
// Halaman Pengaturan (#pagePengaturan).
// Markup ini dikonversi dari index.html versi 1 (class -> className, style -> objek, onclick -> onClick).
export default function Pengaturan() {
  return (
    <div className="content-page" id="pagePengaturan" style={{ display: 'none' }}>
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
              <circle cx="12" cy="12" r="3" />
              <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 11-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 11-2.83-2.83l.06-.06A1.65 1.65 0 004.6 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 112.83-2.83l.06.06A1.65 1.65 0 009 4.6a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 112.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z" />
            </svg>
          </div>
          <div>
            <h1>Pengaturan</h1>
            <div className="sub" id="pengSub">
              Data Siswa · Kelas <span id="labelKelas2">X TAV 1</span>
            </div>
          </div>
        </div>
      </div>
      <div className="pengtab" id="pengTabSiswa">
        <div className="panel-card">
          <div className="table-head">
            <h2>
              Daftar Siswa{' '}
              <span className="badge" id="pengCount">
                1 data
              </span>
            </h2>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div className="field select-wrap" style={{ minWidth: '150px' }}>
                <select id="pengKelasSelect" style={{ height: '36px' }} />
              </div>
              <button className="btn" id="btnImportSiswa" style={{ whiteSpace: 'nowrap' }}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 3v12M7 10l5 5 5-5M4 21h16" />
                </svg>
                Import
              </button>{' '}
              <input type="file" id="importFile" accept=".csv,.txt" style={{ display: 'none' }} />{' '}
              <button className="btn primary" id="btnAddSiswa" style={{ whiteSpace: 'nowrap' }}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 5v14M5 12h14" />
                </svg>
                Siswa
              </button>
            </div>
          </div>
          <div style={{ padding: '0 20px 14px', fontSize: '11.5px', color: 'var(--ink-faint)' }}>
            Format file import (.csv): <span className="mono">Nama,NIS,Mapel,JK</span> — satu siswa
            per baris. Kolom Mapel opsional (default BING), kolom JK opsional (L/P, default L).
          </div>
          <div className="table-scroll">
            <table className="att">
              <thead>
                <tr>
                  <th className="no-col">No</th>
                  <th className="name-col">Nama</th>
                  <th className="induk-col">NIS</th>
                  <th className="jk-col">Jenis Kelamin</th>
                  <th style={{ textAlign: 'right', paddingRight: '20px' }}>Aksi</th>
                </tr>
              </thead>
              <tbody id="pengBody" />
            </table>
          </div>
        </div>
      </div>
      <div className="pengtab" id="pengTabMaster" style={{ display: 'none' }}>
        <div className="panel-card" style={{ marginBottom: '18px', padding: '18px 20px' }}>
          <h2 style={{ fontSize: '15px', margin: '0 0 4px' }}>Bulan Aktif</h2>
          <div className="sub" style={{ marginBottom: '12px' }}>
            Centang bulan yang muncul di filter Kehadiran.
          </div>
          <div id="masterBulanList" style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }} />
        </div>
        <div className="panel-card" style={{ marginBottom: '18px', padding: '18px 20px' }}>
          <h2 style={{ fontSize: '15px', margin: '0 0 4px' }}>Tahun</h2>
          <div className="sub" style={{ marginBottom: '12px' }}>
            Daftar tahun ajaran yang tersedia di filter.
          </div>
          <div
            id="masterTahunList"
            style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '12px' }}
          />
          <div style={{ display: 'flex', gap: '8px', maxWidth: '260px' }}>
            <input
              type="text"
              id="inputTahunBaru"
              placeholder="Contoh: 2027"
              style={{
                flex: '1',
                height: '36px',
                borderRadius: '8px',
                border: '1px solid var(--line)',
                padding: '0 12px',
                fontSize: '13px',
              }}
            />{' '}
            <button className="btn primary" id="btnAddTahun">
              Tambah
            </button>
          </div>
        </div>
        <div className="panel-card" style={{ padding: '18px 20px' }}>
          <h2 style={{ fontSize: '15px', margin: '0 0 4px' }}>Mata Pelajaran</h2>
          <div className="sub" style={{ marginBottom: '12px' }}>
            Daftar mapel untuk filter dan data siswa.
          </div>
          <div
            id="masterMapelList"
            style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '14px' }}
          />
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <input
              type="text"
              id="inputMapelKode"
              placeholder="Kode (contoh: MTK)"
              style={{
                width: '140px',
                height: '36px',
                borderRadius: '8px',
                border: '1px solid var(--line)',
                padding: '0 12px',
                fontSize: '13px',
              }}
            />{' '}
            <input
              type="text"
              id="inputMapelNama"
              placeholder="Nama mapel (contoh: Matematika)"
              style={{
                flex: '1',
                minWidth: '180px',
                height: '36px',
                borderRadius: '8px',
                border: '1px solid var(--line)',
                padding: '0 12px',
                fontSize: '13px',
              }}
            />{' '}
            <button className="btn primary" id="btnAddMapel">
              Tambah
            </button>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: '18px' }}>
          <button className="btn primary" id="btnSaveMaster">
            Simpan Pengaturan
          </button>{' '}
          <span id="masterSaved" style={{ fontSize: '12.5px', color: '#1F7A46', display: 'none' }}>
            Tersimpan.
          </span>
        </div>
      </div>
      <div className="pengtab" id="pengTabKelas" style={{ display: 'none' }}>
        <div className="panel-card" style={{ maxWidth: '460px', padding: '18px 20px' }}>
          <h2 style={{ fontSize: '15px', margin: '0 0 4px' }}>{'Kelas & Wali Kelas'}</h2>
          <div className="sub" style={{ marginBottom: '14px' }}>
            {
              'Atur nama & wali kelas untuk 3 kelas yang Anda ampu. Data siswa & kehadiran tersimpan terpisah per kelas.'
            }
          </div>
          <div
            style={{
              padding: '12px 14px',
              border: '1px solid var(--line-soft)',
              borderRadius: '10px',
              marginBottom: '12px',
            }}
          >
            <div className="field" style={{ marginBottom: '10px' }}>
              <label
                style={{
                  display: 'block',
                  fontSize: '12px',
                  fontWeight: '600',
                  color: 'var(--ink-soft)',
                  marginBottom: '6px',
                }}
              >
                Nama Kelas 1
              </label>{' '}
              <input
                type="text"
                id="inputKelas1"
                placeholder="Contoh: X TAV 1"
                style={{
                  width: '100%',
                  height: '38px',
                  borderRadius: '8px',
                  border: '1px solid var(--line)',
                  padding: '0 12px',
                  fontSize: '13.5px',
                }}
              />
            </div>
            <div className="field">
              <label
                style={{
                  display: 'block',
                  fontSize: '12px',
                  fontWeight: '600',
                  color: 'var(--ink-soft)',
                  marginBottom: '6px',
                }}
              >
                Nama Wali Kelas 1
              </label>{' '}
              <input
                type="text"
                id="inputWaliKelas1"
                placeholder="Contoh: Bu Siti"
                style={{
                  width: '100%',
                  height: '38px',
                  borderRadius: '8px',
                  border: '1px solid var(--line)',
                  padding: '0 12px',
                  fontSize: '13.5px',
                }}
              />
            </div>
            <div className="field" style={{ marginTop: '10px' }}>
              <label
                style={{
                  display: 'block',
                  fontSize: '12px',
                  fontWeight: '600',
                  color: 'var(--ink-soft)',
                  marginBottom: '6px',
                }}
              >
                NIP Wali Kelas 1
              </label>{' '}
              <input
                type="text"
                id="inputNipWaliKelas1"
                placeholder="Contoh: 198501012010011001"
                style={{
                  width: '100%',
                  height: '38px',
                  borderRadius: '8px',
                  border: '1px solid var(--line)',
                  padding: '0 12px',
                  fontSize: '13.5px',
                }}
              />
            </div>
          </div>
          <div
            style={{
              padding: '12px 14px',
              border: '1px solid var(--line-soft)',
              borderRadius: '10px',
              marginBottom: '12px',
            }}
          >
            <div className="field" style={{ marginBottom: '10px' }}>
              <label
                style={{
                  display: 'block',
                  fontSize: '12px',
                  fontWeight: '600',
                  color: 'var(--ink-soft)',
                  marginBottom: '6px',
                }}
              >
                Nama Kelas 2
              </label>{' '}
              <input
                type="text"
                id="inputKelas2"
                placeholder="Contoh: X TAV 2"
                style={{
                  width: '100%',
                  height: '38px',
                  borderRadius: '8px',
                  border: '1px solid var(--line)',
                  padding: '0 12px',
                  fontSize: '13.5px',
                }}
              />
            </div>
            <div className="field">
              <label
                style={{
                  display: 'block',
                  fontSize: '12px',
                  fontWeight: '600',
                  color: 'var(--ink-soft)',
                  marginBottom: '6px',
                }}
              >
                Nama Wali Kelas 2
              </label>{' '}
              <input
                type="text"
                id="inputWaliKelas2"
                placeholder="Contoh: Pak Budi"
                style={{
                  width: '100%',
                  height: '38px',
                  borderRadius: '8px',
                  border: '1px solid var(--line)',
                  padding: '0 12px',
                  fontSize: '13.5px',
                }}
              />
            </div>
            <div className="field" style={{ marginTop: '10px' }}>
              <label
                style={{
                  display: 'block',
                  fontSize: '12px',
                  fontWeight: '600',
                  color: 'var(--ink-soft)',
                  marginBottom: '6px',
                }}
              >
                NIP Wali Kelas 2
              </label>{' '}
              <input
                type="text"
                id="inputNipWaliKelas2"
                placeholder="Contoh: 198501012010011001"
                style={{
                  width: '100%',
                  height: '38px',
                  borderRadius: '8px',
                  border: '1px solid var(--line)',
                  padding: '0 12px',
                  fontSize: '13.5px',
                }}
              />
            </div>
          </div>
          <div
            style={{
              padding: '12px 14px',
              border: '1px solid var(--line-soft)',
              borderRadius: '10px',
              marginBottom: '16px',
            }}
          >
            <div className="field" style={{ marginBottom: '10px' }}>
              <label
                style={{
                  display: 'block',
                  fontSize: '12px',
                  fontWeight: '600',
                  color: 'var(--ink-soft)',
                  marginBottom: '6px',
                }}
              >
                Nama Kelas 3
              </label>{' '}
              <input
                type="text"
                id="inputKelas3"
                placeholder="Contoh: X TAV 3"
                style={{
                  width: '100%',
                  height: '38px',
                  borderRadius: '8px',
                  border: '1px solid var(--line)',
                  padding: '0 12px',
                  fontSize: '13.5px',
                }}
              />
            </div>
            <div className="field">
              <label
                style={{
                  display: 'block',
                  fontSize: '12px',
                  fontWeight: '600',
                  color: 'var(--ink-soft)',
                  marginBottom: '6px',
                }}
              >
                Nama Wali Kelas 3
              </label>{' '}
              <input
                type="text"
                id="inputWaliKelas3"
                placeholder="Contoh: Bu Rina"
                style={{
                  width: '100%',
                  height: '38px',
                  borderRadius: '8px',
                  border: '1px solid var(--line)',
                  padding: '0 12px',
                  fontSize: '13.5px',
                }}
              />
            </div>
            <div className="field" style={{ marginTop: '10px' }}>
              <label
                style={{
                  display: 'block',
                  fontSize: '12px',
                  fontWeight: '600',
                  color: 'var(--ink-soft)',
                  marginBottom: '6px',
                }}
              >
                NIP Wali Kelas 3
              </label>{' '}
              <input
                type="text"
                id="inputNipWaliKelas3"
                placeholder="Contoh: 198501012010011001"
                style={{
                  width: '100%',
                  height: '38px',
                  borderRadius: '8px',
                  border: '1px solid var(--line)',
                  padding: '0 12px',
                  fontSize: '13.5px',
                }}
              />
            </div>
          </div>
          <button className="btn primary" id="btnSaveKelas">
            Simpan
          </button>{' '}
          <span
            id="kelasSaved"
            style={{ marginLeft: '10px', fontSize: '12.5px', color: '#1F7A46', display: 'none' }}
          >
            Tersimpan.
          </span>
        </div>
      </div>
      <div className="pengtab" id="pengTabAkun" style={{ display: 'none' }}>
        <div className="panel-card" style={{ maxWidth: '420px', padding: '18px 20px' }}>
          <h2 style={{ fontSize: '15px', margin: '0 0 4px' }}>{'Akun & Login'}</h2>
          <div className="sub" style={{ marginBottom: '16px' }}>
            {
              'Ubah username & password untuk masuk ke aplikasi ini. Tersimpan di perangkat ini saja.'
            }
          </div>
          <div
            className="modal-error"
            id="akunError"
            style={{ display: 'none', marginBottom: '12px' }}
          />
          <div
            id="akunSuccess"
            style={{
              display: 'none',
              marginBottom: '12px',
              fontSize: '12.5px',
              color: '#1F7A46',
              background: '#E5F6EC',
              border: '1px solid #BFE3CC',
              padding: '8px 11px',
              borderRadius: '8px',
            }}
          >
            Perubahan tersimpan.
          </div>
          <div className="field" style={{ marginBottom: '12px' }}>
            <label
              style={{
                display: 'block',
                fontSize: '12px',
                fontWeight: '600',
                color: 'var(--ink-soft)',
                marginBottom: '6px',
              }}
            >
              Password Saat Ini
            </label>{' '}
            <input
              type="password"
              id="akunPassLama"
              placeholder="Masukkan password yang sedang dipakai"
              autoComplete="off"
              style={{
                width: '100%',
                height: '38px',
                borderRadius: '8px',
                border: '1px solid var(--line)',
                padding: '0 12px',
                fontSize: '13.5px',
              }}
            />
          </div>
          <div style={{ height: '1px', background: 'var(--line-soft)', margin: '16px 0' }} />
          <div className="field" style={{ marginBottom: '12px' }}>
            <label
              style={{
                display: 'block',
                fontSize: '12px',
                fontWeight: '600',
                color: 'var(--ink-soft)',
                marginBottom: '6px',
              }}
            >
              Username Baru
            </label>{' '}
            <input
              type="text"
              id="akunUserBaru"
              placeholder="Kosongkan bila tidak diubah"
              autoComplete="off"
              style={{
                width: '100%',
                height: '38px',
                borderRadius: '8px',
                border: '1px solid var(--line)',
                padding: '0 12px',
                fontSize: '13.5px',
              }}
            />
          </div>
          <div className="field" style={{ marginBottom: '12px' }}>
            <label
              style={{
                display: 'block',
                fontSize: '12px',
                fontWeight: '600',
                color: 'var(--ink-soft)',
                marginBottom: '6px',
              }}
            >
              Password Baru
            </label>{' '}
            <input
              type="password"
              id="akunPassBaru"
              placeholder="Kosongkan bila tidak diubah"
              autoComplete="off"
              style={{
                width: '100%',
                height: '38px',
                borderRadius: '8px',
                border: '1px solid var(--line)',
                padding: '0 12px',
                fontSize: '13.5px',
              }}
            />
          </div>
          <div className="field" style={{ marginBottom: '18px' }}>
            <label
              style={{
                display: 'block',
                fontSize: '12px',
                fontWeight: '600',
                color: 'var(--ink-soft)',
                marginBottom: '6px',
              }}
            >
              Ulangi Password Baru
            </label>{' '}
            <input
              type="password"
              id="akunPassBaruUlang"
              placeholder="Ulangi password baru"
              autoComplete="off"
              style={{
                width: '100%',
                height: '38px',
                borderRadius: '8px',
                border: '1px solid var(--line)',
                padding: '0 12px',
                fontSize: '13.5px',
              }}
            />
          </div>
          <button className="btn primary" id="btnSaveAkun">
            Simpan Perubahan
          </button>
        </div>
      </div>
    </div>
  );
}
