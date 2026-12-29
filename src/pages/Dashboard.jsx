// File: 02-versi-react-src/src/pages/Dashboard.jsx
// Halaman Dashboard (#pageDashboard).
// Markup ini dikonversi dari index.html versi 1 (class -> className, style -> objek, onclick -> onClick).
export default function Dashboard() {
  return (
    <div className="content-page" id="pageDashboard">
      <div className="dash-banner">
        <div className="dash-banner-text">
          <div className="dash-greet" id="dashGreet">
            Sistem online. Semua modul telah diperiksa dan siap digunakan.
          </div>
          <div className="dash-name" id="dashGuruName">
            Gurit Aditya Khrisna
          </div>
          <div className="dash-date" id="dashDate">
            <svg
              width="13"
              height="13"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <rect x="3" y="5" width="18" height="16" rx="2" />
              <path d="M3 10h18M8 3v4M16 3v4" />
            </svg>
            Sabtu, 25 Juli 2026{' '}
            <span className="dash-clock" id="dashClock">
              --:--:--
            </span>
          </div>
          <div className="dash-reminder" id="dashReminder" style={{ display: 'none' }} />
          <div className="dash-reminder" id="dashSintaksReminder" style={{ display: 'none' }} />
          {/* Suara dashboard diambil dari file audio yang di-hosting di Supabase Storage.
               Jika URL tidak bisa diakses/gagal dimuat, sistem otomatis kembali memakai suara robot bawaan (text-to-speech). */}
          <audio
            id="dashVoiceClip"
            src="https://ayvcgsceazrracgrlbbm.supabase.co/storage/v1/object/public/audio/dashboard-voice.mp3"
            preload="auto"
            style={{ display: 'none' }}
          />
        </div>
        <div className="dash-banner-actions">
          <button
            className="btn"
            id="dashVoiceToggle"
            onClick={() => toggleDashVoice()}
            title="Aktif/nonaktifkan suara sistem"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M11 5L6 9H2v6h4l5 4V5z" />
              <path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07" />
            </svg>
          </button>{' '}
          <button className="btn" onClick={() => switchTo('kehadiran')}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 12l2 2 4-4" />
              <circle cx="12" cy="12" r="9" />
            </svg>
            Ambil Absen
          </button>{' '}
          <button className="btn primary" onClick={() => switchTo('jurnal')}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 5v14M5 12h14" />
            </svg>
            Buat Jurnal
          </button>
        </div>
      </div>
      <div className="panel-card dash-roadmap-hero">
        <div className="table-head" style={{ flexWrap: 'wrap', gap: '10px' }}>
          <h2>
            🗺️ Peta Jalan Pembelajaran{' '}
            <span
              className="badge mono"
              id="dashRoadmapBadge"
              style={{
                background: 'var(--cyan)',
                color: '#fff',
                fontWeight: '700',
                boxShadow: '0 2px 8px -2px rgba(26,175,192,.6)',
              }}
            />
          </h2>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
            <select
              id="dashRoadmapKelas"
              onChange={() => onDashRoadmapFilterChange()}
              style={{
                height: '32px',
                borderRadius: '8px',
                border: '1px solid var(--cyan)',
                padding: '0 8px',
                fontSize: '12px',
              }}
            ></select>
            <select
              id="dashRoadmapMapel"
              onChange={() => onDashRoadmapFilterChange()}
              style={{
                height: '32px',
                borderRadius: '8px',
                border: '1px solid var(--cyan)',
                padding: '0 8px',
                fontSize: '12px',
              }}
            ></select>
            <select
              id="dashRoadmapSemester"
              onChange={() => onDashRoadmapFilterChange()}
              style={{
                height: '32px',
                borderRadius: '8px',
                border: '1px solid var(--cyan)',
                padding: '0 8px',
                fontSize: '12px',
              }}
            >
              <option value="Ganjil">Semester Ganjil</option>
              <option value="Genap">Semester Genap</option>
            </select>
          </div>
        </div>
        <div style={{ padding: '18px 20px 6px' }}>
          <div id="dashRoadmapProgressWrap" />
        </div>
        <div id="dashRoadmapSvgWrap" style={{ padding: '4px 20px 8px', overflowX: 'auto' }} />
        <div id="dashRoadmapSummary" style={{ padding: '4px 20px 20px' }} />
      </div>
      <div className="panel-card" style={{ marginBottom: '22px' }}>
        <div className="table-head">
          <h2>📊 Data Statistik Kelas yang Diampu</h2>
        </div>
        <div className="kpi-grid" style={{ padding: '18px 20px', marginBottom: '0' }}>
          <div className="kpi">
            <div className="kpi-ic">🎓</div>
            <div>
              <div className="kpi-num" id="kpiSiswa">
                0
              </div>
              <div className="kpi-lbl">Total Siswa</div>
            </div>
          </div>
          <div className="kpi">
            <div className="kpi-ic">🏫</div>
            <div>
              <div className="kpi-num" id="kpiKelas">
                0
              </div>
              <div className="kpi-lbl">Kelas Diampu</div>
            </div>
          </div>
          <div className="kpi">
            <div className="kpi-ic">✅</div>
            <div>
              <div className="kpi-num" id="kpiHadir">
                -
              </div>
              <div className="kpi-lbl">Rata Kehadiran Bulan Ini</div>
            </div>
          </div>
          <div className="kpi">
            <div className="kpi-ic">📝</div>
            <div>
              <div className="kpi-num" id="kpiJurnal">
                0
              </div>
              <div className="kpi-lbl">Jurnal Bulan Ini</div>
            </div>
          </div>
        </div>
        <div style={{ borderTop: '1px solid var(--line-soft)', padding: '18px 20px 20px' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '10px',
              marginBottom: '10px',
            }}
          >
            <h2
              style={{
                fontFamily:
                  "'Space Grotesk',-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif",
                fontSize: '15px',
                color: 'var(--ink)',
                margin: '0',
              }}
            >
              📈 Statistik Korelasi (Melihat Hubungan)
            </h2>
            <span
              className="badge mono"
              id="dashKorelasiBadge"
              style={{ background: 'var(--blue)' }}
            />
          </div>
          <ul
            style={{
              margin: '0 0 14px',
              paddingLeft: '18px',
              fontSize: '12.5px',
              color: 'var(--ink-soft)',
              lineHeight: '1.6',
            }}
          >
            <li>
              <b>Korelasi Pearson / Spearman:</b> Mengukur kekuatan hubungan antara persentase
              kehadiran dengan nilai sumatif dan nilai formatif.
            </li>
            <li>
              <b>Nilai Koefisien (r):</b> Jika hasilnya mendekati +1, artinya semakin tinggi
              kehadiran, semakin tinggi pula nilainya — baik sumatif maupun formatif (korelasi
              positif).
            </li>
          </ul>
          <div id="dashKorelasiChartWrap" style={{ overflowX: 'auto' }} />
        </div>
      </div>
      <div className="dash-grid">
        <div className="panel-card dash-col-main">
          <div className="table-head">
            <h2>
              Kehadiran per Kelas{' '}
              <span className="badge" id="dashLapBulan">
                Juli 2026
              </span>
            </h2>
            <div className="dash-legend">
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
              </span>
            </div>
          </div>
          <div style={{ padding: '10px 20px 4px' }}>
            <svg
              id="dashDonutSvg"
              width="100%"
              viewBox="0 0 700 240"
              style={{ overflow: 'visible' }}
            />
          </div>
          <div id="dashDonutDetail" style={{ padding: '0 20px 18px' }} />
          <div className="table-head dash-section-divider">
            <h2>
              Progres Nilai Sumatif per Kelas{' '}
              <span className="badge" id="dashSemesterLabel">
                Semester Ganjil
              </span>
            </h2>
          </div>
          <div id="dashNilaiProgress" style={{ padding: '18px 20px 22px' }} />
        </div>
        <div className="panel-card dash-col-side">
          <div className="table-head">
            <h2>Aktivitas Jurnal Terbaru</h2>
          </div>
          <div id="dashJurnalFeed" style={{ padding: '8px 18px 20px' }} />
        </div>
      </div>
      <div className="panel-card">
        <div className="table-head">
          <h2>
            Jadwal Mengajar{' '}
            <span className="badge" id="jadwalCount">
              0 sesi
            </span>
          </h2>
          <button
            className="btn primary"
            style={{ padding: '6px 12px', fontSize: '12.5px' }}
            onClick={() => toggleJadwalForm()}
          >
            <svg
              viewBox="0 0 24 24"
              width="14"
              height="14"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M12 5v14M5 12h14" />
            </svg>
            Tambah Jadwal
          </button>
        </div>
        <div
          id="jadwalFormWrap"
          style={{
            display: 'none',
            padding: '14px 20px',
            borderBottom: '1px solid var(--line-soft)',
            gap: '10px',
            flexWrap: 'wrap',
            alignItems: 'flex-end',
            flexDirection: 'row',
          }}
        >
          <div className="field select-wrap" style={{ margin: '0', minWidth: '120px' }}>
            <label style={{ fontSize: '11px', color: 'var(--ink-faint)' }}>Hari</label>
            <select id="jadwalHari" style={{ height: '36px' }}>
              <option>Senin</option>
              <option>Selasa</option>
              <option>Rabu</option>
              <option>Kamis</option>
              <option>Jumat</option>
              <option>Sabtu</option>
            </select>
          </div>
          <div className="field" style={{ margin: '0', minWidth: '150px' }}>
            <label style={{ fontSize: '11px', color: 'var(--ink-faint)' }}>Jam</label>{' '}
            <input
              type="text"
              id="jadwalJam"
              placeholder="07.00 - 08.30"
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
          <div className="field select-wrap" style={{ margin: '0', minWidth: '120px' }}>
            <label style={{ fontSize: '11px', color: 'var(--ink-faint)' }}>Kelas</label>
            <select id="jadwalKelas" style={{ height: '36px' }} />
          </div>
          <div className="field select-wrap" style={{ margin: '0', minWidth: '170px' }}>
            <label style={{ fontSize: '11px', color: 'var(--ink-faint)' }}>Mapel</label>
            <select id="jadwalMapel" style={{ height: '36px' }} />
          </div>
          <div className="field" style={{ margin: '0', minWidth: '120px' }}>
            <label style={{ fontSize: '11px', color: 'var(--ink-faint)' }}>Ruang</label>{' '}
            <input
              type="text"
              id="jadwalRuang"
              placeholder="Bengkel 3"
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
            className="btn primary"
            style={{ padding: '0 16px', height: '36px' }}
            onClick={() => addJadwal()}
          >
            Simpan
          </button>
        </div>
        <div id="jadwalWrap" style={{ padding: '6px 20px 18px' }} />
      </div>
    </div>
  );
}
