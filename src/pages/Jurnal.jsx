// File: 02-versi-react-src/src/pages/Jurnal.jsx
// Halaman Jurnal Mengajar (#pageJurnal).
// Markup ini dikonversi dari index.html versi 1 (class -> className, style -> objek, onclick -> onClick).
export default function Jurnal() {
  return (
    <div className="content-page" id="pageJurnal" style={{ display: 'none' }}>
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
              <path d="M8 13h8M8 17h5" />
            </svg>
          </div>
          <div>
            <h1>Jurnal Mengajar</h1>
            <div className="sub">
              Kelas <span id="labelKelas3">X TAV 1</span>
            </div>
          </div>
        </div>
      </div>
      <div className="jurnal-app">
        <div className="jw-tabs">
          <button className="jw-tab active" id="jwTabBtnBuat" onClick={() => showJurnalTab('buat')}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 5v14M5 12h14" />
            </svg>
            Buat Jurnal
          </button>{' '}
          <button className="jw-tab" id="jwTabBtnArsip" onClick={() => showJurnalTab('arsip')}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M4 19V5a2 2 0 012-2h8l6 6v10a2 2 0 01-2 2H6a2 2 0 01-2-2z" />
              <path d="M14 3v6h6" />
              <path d="M8 13h8M8 17h5" />
            </svg>
            Arsip Jurnal
          </button>{' '}
          <button className="jw-tab" id="jwTabBtnConfig" onClick={() => showJurnalTab('config')}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="3" />
              <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 11-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 11-2.83-2.83l.06-.06A1.65 1.65 0 004.6 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 112.83-2.83l.06.06A1.65 1.65 0 009 4.6a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 112.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z" />
            </svg>
            Pengaturan
          </button>
        </div>
        {/* TAB: BUAT JURNAL */}
        <div className="jw-page active" id="jwPageBuat">
          <div className="jw-card">
            <div className="jw-card-title">
              <div className="ic">👤</div>
              Identitas Guru
            </div>
            <div className="jw-grid-3" style={{ marginBottom: '14px' }}>
              <div className="jw-field">
                <label>Nama Pendidik</label>
                <input type="text" id="jwNama" placeholder="Nama..." autoComplete="off" />
              </div>
              <div className="jw-field">
                <label>Mapel</label>
                <input type="text" id="jwMapel" placeholder="Mapel..." autoComplete="off" />
              </div>
              <div className="jw-field">
                <label>Kelas</label>
                <select id="jwKelas" onChange={() => jwAutoFillAbsensi()}></select>
              </div>
            </div>
            <div className="jw-grid-4">
              <div className="jw-field">
                <label>Jam Pelajaran</label>
                <input type="text" id="jwJam" placeholder="Jam ke..." autoComplete="off" />
              </div>
              <div className="jw-field">
                <label>Prog. Keahlian</label>
                <input
                  type="text"
                  id="jwPk"
                  placeholder="PK..."
                  autoComplete="off"
                  defaultValue="Teknik Audio Video"
                />
              </div>
              <div className="jw-field">
                <label>Semester</label>
                <select id="jwSmt">
                  <option value="1 (Ganjil)">1 (Ganjil)</option>
                  <option value="2 (Genap)">2 (Genap)</option>
                </select>
              </div>
              <div className="jw-field">
                <label>Tanggal</label>
                <input
                  type="date"
                  id="jwTanggal"
                  ref={(el) => {
                    if (el) el.onchange = () => jwAutoFillAbsensi();
                  }}
                />
              </div>
            </div>
          </div>
          <div className="jw-card">
            <div className="jw-card-title">
              <div className="ic">📚</div>
              {'CP, TP & Materi'}
            </div>
            <div className="jw-grid-2" style={{ marginBottom: '14px' }}>
              <div className="jw-field">
                <label>Capaian Pembelajaran (CP)</label>
                <input type="text" id="jwCp" placeholder="CP..." autoComplete="off" />
              </div>
              <div className="jw-field">
                <label>Tujuan Pembelajaran (TP)</label>
                <input type="text" id="jwTp" placeholder="TP..." autoComplete="off" />
              </div>
            </div>
            <div className="jw-grid-2">
              <div className="jw-field">
                <label>Konten Materi</label>
                <input type="text" id="jwKonten" placeholder="Konten..." autoComplete="off" />
              </div>
              <div className="jw-field">
                <label>Kompetensi Materi</label>
                <input
                  type="text"
                  id="jwKompetensi"
                  placeholder="Kompetensi..."
                  autoComplete="off"
                />
              </div>
            </div>
          </div>
          <div className="jw-card">
            <div className="jw-card-title">
              <div className="ic">👥</div>
              {'Absensi & Catatan'}
            </div>
            <div style={{ fontSize: '12.5px', color: '#6b7280', margin: '-6px 0 12px' }}>
              Terisi otomatis dari data <b>Kehadiran Siswa</b>{' '}
              {'sesuai Kelas & Tanggal di atas. Bisa diedit manual bila perlu.'}
            </div>
            <div className="jw-absen-row">
              <div className="jw-counters">
                <div className="jw-counter sakit">
                  <div className="jw-counter-label sakit">Sakit</div>
                  <div className="jw-counter-ctrl">
                    <button className="jw-cbtn sakit" onClick={() => jwChangeCount('sakit', -1)}>
                      −
                    </button>
                    <div className="jw-counter-val" id="jwValSakit">
                      0
                    </div>
                    <button className="jw-cbtn sakit" onClick={() => jwChangeCount('sakit', 1)}>
                      +
                    </button>
                  </div>
                </div>
                <div className="jw-counter izin">
                  <div className="jw-counter-label izin">Izin</div>
                  <div className="jw-counter-ctrl">
                    <button className="jw-cbtn izin" onClick={() => jwChangeCount('izin', -1)}>
                      −
                    </button>
                    <div className="jw-counter-val" id="jwValIzin">
                      0
                    </div>
                    <button className="jw-cbtn izin" onClick={() => jwChangeCount('izin', 1)}>
                      +
                    </button>
                  </div>
                </div>
                <div className="jw-counter alpha">
                  <div className="jw-counter-label alpha">Alpha</div>
                  <div className="jw-counter-ctrl">
                    <button className="jw-cbtn alpha" onClick={() => jwChangeCount('alpha', -1)}>
                      −
                    </button>
                    <div className="jw-counter-val" id="jwValAlpha">
                      0
                    </div>
                    <button className="jw-cbtn alpha" onClick={() => jwChangeCount('alpha', 1)}>
                      +
                    </button>
                  </div>
                </div>
              </div>
              <div className="jw-total-box">
                <div className="jw-total-label">Total Absen</div>
                <div className="jw-total-val" id="jwValTotal">
                  00
                </div>
              </div>
            </div>
            <div className="jw-grid-2">
              <div className="jw-field">
                <label>Siswa Tidak Hadir</label>
                <textarea id="jwSiswaAbsen" placeholder="Nama - Alasan..." />
              </div>
              <div className="jw-field">
                <label>Catatan Jurnal</label>
                <textarea id="jwCatatan" placeholder="Evaluasi pembelajaran..." />
              </div>
            </div>
          </div>
          <div className="jw-card">
            <div className="jw-card-title">
              <div className="ic">📷</div>
              Foto Kegiatan
            </div>
            <div
              className="jw-foto-area"
              id="jwFotoArea"
              onClick={() => document.getElementById('jwFotoInput').click()}
            >
              <div className="jw-foto-placeholder" id="jwFotoPlaceholder">
                <div className="ico">📷</div>
                <h3>Ambil Foto Kegiatan</h3>
                <p>Klik untuk upload foto</p>
              </div>
              <img id="jwFotoPreview" style={{ display: 'none' }} alt="Foto kegiatan" />{' '}
              <button
                className="jw-foto-remove"
                id="jwFotoRemove"
                style={{ display: 'none' }}
                onClick={(event) => jwRemoveFoto(event)}
              >
                ✕
              </button>
            </div>
            <input
              type="file"
              id="jwFotoInput"
              accept="image/*"
              style={{ display: 'none' }}
              onChange={(event) => jwLoadFoto(event)}
            />
          </div>
          <div className="jw-btn-row">
            <button className="jw-save-btn" onClick={() => jwSimpanJurnal()}>
              💾 Simpan
            </button>{' '}
            <button className="jw-download-btn" onClick={() => jwDownloadJurnal()}>
              📄 Download PDF
            </button>
          </div>
        </div>
        {/* TAB: ARSIP JURNAL */}
        <div className="jw-page" id="jwPageArsip">
          <div className="jw-archive-head">
            <span className="jw-archive-title">ARSIP JURNAL</span>{' '}
            <button className="btn" onClick={() => jwDownloadAllPDF()}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 3v12M7 10l5 5 5-5M4 21h16" />
              </svg>
              Download Semua PDF
            </button>
          </div>
          <div id="jwArchiveList" />
        </div>
        {/* TAB: PENGATURAN JURNAL */}
        <div className="jw-page" id="jwPageConfig">
          <div className="jw-card">
            <div className="jw-config-title">Konfigurasi Jurnal</div>
            <div className="jw-config-section-title">Informasi Sekolah</div>
            <div className="jw-field" style={{ marginBottom: '14px' }}>
              <label>Nama Guru (Default)</label>
              <input type="text" id="jwCfgNama" placeholder="Nama Guru..." autoComplete="off" />
            </div>
            <div className="jw-field" style={{ marginBottom: '14px' }}>
              <label>NIP Guru</label>
              <input
                type="text"
                id="jwCfgNip"
                placeholder="Contoh: 198501012010011001"
                autoComplete="off"
              />
            </div>
            <div className="jw-grid-2">
              <div className="jw-field">
                <label>Nama Pemerintah/Yayasan</label>
                <input
                  type="text"
                  id="jwCfgInstansi1"
                  placeholder="Contoh: Pemerintah Provinsi Jawa Timur"
                  autoComplete="off"
                />
              </div>
              <div className="jw-field">
                <label>Nama Dinas/Induk</label>
                <input
                  type="text"
                  id="jwCfgInstansi2"
                  placeholder="Contoh: Dinas Pendidikan"
                  autoComplete="off"
                />
              </div>
            </div>
            <div className="jw-field" style={{ margin: '14px 0' }}>
              <label>Nama Institusi / Sekolah</label>
              <input
                type="text"
                id="jwCfgSekolah"
                placeholder="Nama Sekolah..."
                autoComplete="off"
              />
            </div>
            <div className="jw-grid-2">
              <div className="jw-field">
                <label>Alamat Sekolah</label>
                <textarea id="jwCfgAlamat" placeholder="Alamat lengkap..." />
              </div>
              <div className="jw-field">
                <label>Nomor Telepon Sekolah</label>
                <input type="text" id="jwCfgTelp" placeholder="0812..." autoComplete="off" />
              </div>
            </div>
            <div className="jw-field" style={{ margin: '14px 0' }}>
              <label>{'Kota & Kode Pos'}</label>
              <input
                type="text"
                id="jwCfgKota"
                placeholder="Contoh: SURABAYA (60234)"
                autoComplete="off"
              />
            </div>
            <div className="jw-field" style={{ marginBottom: '14px' }}>
              <label>Logo Sekolah/Instansi</label>{' '}
              <input
                type="file"
                id="jwCfgLogoInput"
                accept="image/*"
                onChange={(event) => jwCfgLogoChange(event)}
              />
              <div
                id="jwCfgLogoPreviewWrap"
                style={{ display: 'none', marginTop: '8px', alignItems: 'center', gap: '10px' }}
              >
                <img
                  id="jwCfgLogoPreview"
                  style={{
                    width: '44px',
                    height: '44px',
                    objectFit: 'contain',
                    border: '1px solid var(--line-soft)',
                    borderRadius: '6px',
                    background: '#fff',
                  }}
                />{' '}
                <button
                  className="btn"
                  style={{ padding: '4px 10px', color: '#A63A2C' }}
                  onClick={() => jwCfgLogoRemove()}
                >
                  Hapus Logo
                </button>
              </div>
            </div>
            <button className="jw-save-btn" onClick={() => jwSaveConfig()}>
              💾 Simpan Konfigurasi
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
