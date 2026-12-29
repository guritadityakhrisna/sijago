// File: 02-versi-react-src/src/pages/Asesmen.jsx
// Halaman Assesmen dan Refleksi (#pageAsesmen).
// Markup ini dikonversi dari index.html versi 1 (class -> className, style -> objek, onclick -> onClick).
export default function Asesmen() {
  return (
    <div className="content-page" id="pageAsesmen" style={{ display: 'none' }}>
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
            <h1>Assesmen dan Refleksi</h1>
            <div className="sub">Unggah dan kelola dokumen Assesmen dan Refleksi Pembelajaran</div>
          </div>
        </div>
        <div className="export-group">
          <button className="btn primary" onClick={() => toggleAsesmenForm()}>
            <svg
              viewBox="0 0 24 24"
              width="15"
              height="15"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M12 3v12M7 8l5-5 5 5" />
              <path d="M4 17v3a2 2 0 002 2h12a2 2 0 002-2v-3" />
            </svg>
            Upload Dokumen
          </button>
        </div>
      </div>
      <div
        className="panel-card"
        id="asesmenFormWrap"
        style={{ display: 'none', marginBottom: '18px' }}
      >
        <div className="table-head">
          <h2>Upload Assesmen/ Refleksi</h2>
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
          <div className="field" style={{ margin: '0', minWidth: '220px', flex: '1' }}>
            <label style={{ fontSize: '11px', color: 'var(--ink-faint)' }}>Judul Dokumen</label>{' '}
            <input
              type="text"
              id="asesmenJudul"
              placeholder="Contoh: Assesmen Sumatif Bab 1"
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
          <div className="field select-wrap" style={{ margin: '0', minWidth: '150px' }}>
            <label style={{ fontSize: '11px', color: 'var(--ink-faint)' }}>Mapel</label>
            <select id="asesmenMapel" />
          </div>
          <div className="field select-wrap" style={{ margin: '0', minWidth: '150px' }}>
            <label style={{ fontSize: '11px', color: 'var(--ink-faint)' }}>Jenis</label>
            <select id="asesmenJenis" style={{ height: '36px' }}>
              <option>Assesmen Formatif</option>
              <option>Assesmen Sumatif</option>
              <option>Refleksi Guru</option>
              <option>Refleksi Siswa</option>
            </select>
          </div>
          <div className="field" style={{ margin: '0', minWidth: '220px' }}>
            <label style={{ fontSize: '11px', color: 'var(--ink-faint)' }}>
              File (PDF/Word/PPT)
            </label>{' '}
            <input
              type="file"
              id="asesmenFile"
              accept=".pdf,.doc,.docx,.ppt,.pptx"
              style={{
                height: '36px',
                borderRadius: '8px',
                border: '1px solid var(--line)',
                padding: '6px 10px',
                fontSize: '12.5px',
                width: '100%',
              }}
            />
          </div>
          <button
            className="btn primary"
            style={{ padding: '0 16px', height: '36px' }}
            onClick={() => uploadAsesmen()}
          >
            Simpan
          </button>
        </div>
      </div>
      <div className="panel-card">
        <div className="table-head">
          <h2>
            Dokumen Terunggah{' '}
            <span className="badge" id="asesmenCount">
              0 dokumen
            </span>
          </h2>
        </div>
        <div id="asesmenListWrap" style={{ padding: '8px 20px 20px' }} />
      </div>
      <div className="panel-card" style={{ marginTop: '18px' }}>
        <div className="table-head">
          <h2>
            🧠 Lembar Refleksi Metakognitif <span className="badge">Evaluasi Proses Berpikir</span>
          </h2>
          <button
            className="btn primary"
            style={{ padding: '0 16px', height: '34px' }}
            onClick={() => cetakLembarMetakognitif()}
          >
            <svg
              viewBox="0 0 24 24"
              width="14"
              height="14"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M6 9V2h12v7" />
              <path d="M6 18H4a2 2 0 01-2-2v-5a2 2 0 012-2h16a2 2 0 012 2v5a2 2 0 01-2 2h-2" />
              <path d="M6 14h12v8H6z" />
            </svg>
            Cetak / Unduh
          </button>
        </div>
        <div style={{ padding: '0 20px 20px' }}>
          <div
            style={{
              fontSize: '13px',
              color: 'var(--ink-soft)',
              lineHeight: '1.6',
              marginBottom: '16px',
            }}
          >
            Lembar refleksi ini membantu siswa mengevaluasi proses berpikirnya sendiri setelah
            mengerjakan tugas atau proyek. Klik "Cetak / Unduh" untuk membuka versi siap cetak yang
            bisa diisi tulisan tangan oleh siswa.
          </div>
          <div
            style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '14px' }}
            id="metakogBagianGrid"
          />
        </div>
      </div>
      <div className="panel-card" style={{ marginTop: '18px', marginBottom: '18px' }}>
        <div className="table-head">
          <h2>
            📚 Konsep Penilaian <span className="badge">Referensi Teori Asesmen</span>
          </h2>
        </div>
        <div style={{ padding: '0 20px 20px' }}>
          <div style={{ fontSize: '13px', color: 'var(--ink-soft)', lineHeight: '1.6' }}>
            Penilaian adalah proses pengumpulan dan pengolahan informasi untuk mengukur pencapaian
            hasil belajar peserta didik. Referensi berikut merangkum prinsip, fungsi, tujuan, jenis,
            dan pendekatan penilaian sesuai Kurikulum 2013.
          </div>
        </div>
      </div>
      <div className="panel-card" style={{ marginBottom: '18px' }}>
        <div className="table-head">
          <h2>⚖️ 12 Prinsip Penilaian</h2>
        </div>
        <div style={{ padding: '0 20px 20px' }}>
          <div
            style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: '14px' }}
            id="konsepPrinsipGrid"
          />
        </div>
      </div>
      <div className="panel-card" style={{ marginBottom: '18px' }}>
        <div className="table-head">
          <h2>{'🎯 Fungsi & Tujuan Penilaian'}</h2>
        </div>
        <div
          style={{
            padding: '0 20px 20px',
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '20px',
          }}
        >
          <div>
            <div
              style={{
                fontFamily:
                  "'Space Grotesk',-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif",
                fontWeight: '700',
                fontSize: '13px',
                color: 'var(--ink)',
                marginBottom: '8px',
              }}
            >
              Fungsi Penilaian
            </div>
            <ol
              id="konsepFungsiList"
              style={{
                margin: '0',
                paddingLeft: '18px',
                fontSize: '12.5px',
                color: 'var(--ink-soft)',
                lineHeight: '1.7',
              }}
            />
          </div>
          <div>
            <div
              style={{
                fontFamily:
                  "'Space Grotesk',-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif",
                fontWeight: '700',
                fontSize: '13px',
                color: 'var(--ink)',
                marginBottom: '8px',
              }}
            >
              Tujuan Penilaian
            </div>
            <ol
              id="konsepTujuanList"
              style={{
                margin: '0',
                paddingLeft: '18px',
                fontSize: '12.5px',
                color: 'var(--ink-soft)',
                lineHeight: '1.7',
              }}
            />
          </div>
        </div>
      </div>
      <div className="panel-card" style={{ marginBottom: '18px' }}>
        <div className="table-head">
          <h2>🧭 Pendekatan Penilaian</h2>
        </div>
        <div style={{ padding: '0 20px 20px', overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12.5px' }}>
            <thead>
              <tr style={{ background: 'var(--board)' }}>
                <th
                  style={{
                    textAlign: 'left',
                    padding: '8px 10px',
                    border: '1px solid var(--line)',
                  }}
                >
                  Pendekatan
                </th>
                <th
                  style={{
                    textAlign: 'left',
                    padding: '8px 10px',
                    border: '1px solid var(--line)',
                  }}
                >
                  Waktu Pelaksanaan
                </th>
                <th
                  style={{
                    textAlign: 'left',
                    padding: '8px 10px',
                    border: '1px solid var(--line)',
                  }}
                >
                  Contoh
                </th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td
                  style={{
                    padding: '8px 10px',
                    border: '1px solid var(--line)',
                    fontWeight: '600',
                  }}
                >
                  Assessment <i>of</i> Learning
                </td>
                <td style={{ padding: '8px 10px', border: '1px solid var(--line)' }}>
                  Dilaksanakan setelah proses pembelajaran selesai
                </td>
                <td style={{ padding: '8px 10px', border: '1px solid var(--line)' }}>
                  UAS, Ujian Sekolah, UN/ANBK, UTS/PTS (bentuk sumatif)
                </td>
              </tr>
              <tr style={{ background: 'var(--board)' }}>
                <td
                  style={{
                    padding: '8px 10px',
                    border: '1px solid var(--line)',
                    fontWeight: '600',
                  }}
                >
                  Assessment <i>for</i> Learning
                </td>
                <td style={{ padding: '8px 10px', border: '1px solid var(--line)' }}>
                  Dilakukan selama proses pembelajaran berlangsung
                </td>
                <td style={{ padding: '8px 10px', border: '1px solid var(--line)' }}>
                  Tugas kelas, presentasi, kuis (bentuk formatif)
                </td>
              </tr>
              <tr>
                <td
                  style={{
                    padding: '8px 10px',
                    border: '1px solid var(--line)',
                    fontWeight: '600',
                  }}
                >
                  Assessment <i>as</i> Learning
                </td>
                <td style={{ padding: '8px 10px', border: '1px solid var(--line)' }}>
                  Dilaksanakan selama proses pembelajaran, melibatkan peserta didik aktif
                </td>
                <td style={{ padding: '8px 10px', border: '1px solid var(--line)' }}>
                  Penilaian diri sendiri (self assessment), penilaian antar teman (peer assessment)
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
      <div className="panel-card" style={{ marginBottom: '18px' }}>
        <div className="table-head">
          <h2>🗂️ Jenis Penilaian Berdasarkan Tujuan</h2>
        </div>
        <div style={{ padding: '0 20px 20px' }}>
          <div
            style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '14px' }}
            id="konsepJenisTujuanGrid"
          />
        </div>
      </div>
      <div className="panel-card" style={{ marginBottom: '18px' }}>
        <div className="table-head">
          <h2>🔄 Penilaian Formatif vs Sumatif</h2>
        </div>
        <div style={{ padding: '0 20px 20px', overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12.5px' }}>
            <thead>
              <tr style={{ background: 'var(--board)' }}>
                <th
                  style={{
                    textAlign: 'left',
                    padding: '8px 10px',
                    border: '1px solid var(--line)',
                    width: '50%',
                  }}
                >
                  Penilaian Formatif
                </th>
                <th
                  style={{
                    textAlign: 'left',
                    padding: '8px 10px',
                    border: '1px solid var(--line)',
                    width: '50%',
                  }}
                >
                  Penilaian Sumatif
                </th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style={{ padding: '8px 10px', border: '1px solid var(--line)' }}>
                  Dilakukan saat proses pembelajaran unit/bab/kompetensi berlangsung
                </td>
                <td style={{ padding: '8px 10px', border: '1px solid var(--line)' }}>
                  Dilakukan pada akhir pembelajaran unit/bab/kompetensi
                </td>
              </tr>
              <tr style={{ background: 'var(--board)' }}>
                <td style={{ padding: '8px 10px', border: '1px solid var(--line)' }}>
                  Mengetahui perkembangan penguasaan peserta didik terhadap materi yang sedang
                  dipelajari
                </td>
                <td style={{ padding: '8px 10px', border: '1px solid var(--line)' }}>
                  Mengetahui pencapaian belajar peserta didik dari pembelajaran yang sudah berakhir
                </td>
              </tr>
              <tr>
                <td style={{ padding: '8px 10px', border: '1px solid var(--line)' }}>
                  Hasil dipakai untuk memperbaiki proses pembelajaran yang sedang berjalan
                </td>
                <td style={{ padding: '8px 10px', border: '1px solid var(--line)' }}>
                  Hasil menjadi bukti mengenai apa yang dikuasai peserta didik
                </td>
              </tr>
              <tr style={{ background: 'var(--board)' }}>
                <td style={{ padding: '8px 10px', border: '1px solid var(--line)' }}>
                  Tidak dipakai untuk menentukan nilai rapor
                </td>
                <td style={{ padding: '8px 10px', border: '1px solid var(--line)' }}>
                  Digunakan untuk menentukan nilai rapor, naik/tinggal kelas, dan lulus/tidak lulus
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
      <div className="panel-card" style={{ marginBottom: '18px' }}>
        <div className="table-head">
          <h2>🧩 Jenis Penilaian Berdasarkan Sasaran</h2>
        </div>
        <div style={{ padding: '0 20px 20px' }}>
          <div
            style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: '14px' }}
            id="konsepJenisSasaranGrid"
          />
        </div>
      </div>
      <div className="panel-card" style={{ marginBottom: '18px' }}>
        <div className="table-head">
          <h2>🧾 Ranah Penilaian (Sikap, Pengetahuan, Keterampilan)</h2>
        </div>
        <div style={{ padding: '0 20px 20px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div
              style={{
                padding: '14px 16px',
                border: '1px solid var(--line)',
                borderLeft: '3px solid var(--cyan)',
                borderRadius: '12px',
                background: 'var(--panel)',
                boxShadow: 'var(--shadow)',
              }}
            >
              <div
                style={{
                  fontFamily:
                    "'Space Grotesk',-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif",
                  fontWeight: '700',
                  fontSize: '13px',
                  color: 'var(--ink)',
                  marginBottom: '5px',
                }}
              >
                🙌 Penilaian Sikap
              </div>
              <div style={{ fontSize: '12.5px', color: 'var(--ink-soft)', lineHeight: '1.6' }}>
                Mencakup sikap spiritual dan sosial, dilakukan lewat <b>observasi/jurnal</b>,{' '}
                <b>penilaian diri</b>, dan <b>penilaian antar teman</b>. Dilaksanakan oleh guru
                mapel, guru BK, dan wali kelas, lalu dirumuskan wali kelas menjadi deskripsi capaian
                sikap per semester.
              </div>
            </div>
            <div
              style={{
                padding: '14px 16px',
                border: '1px solid var(--line)',
                borderLeft: '3px solid var(--blue)',
                borderRadius: '12px',
                background: 'var(--panel)',
                boxShadow: 'var(--shadow)',
              }}
            >
              <div
                style={{
                  fontFamily:
                    "'Space Grotesk',-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif",
                  fontWeight: '700',
                  fontSize: '13px',
                  color: 'var(--ink)',
                  marginBottom: '5px',
                }}
              >
                🧠 Penilaian Pengetahuan
              </div>
              <div
                style={{
                  fontSize: '12.5px',
                  color: 'var(--ink-soft)',
                  lineHeight: '1.6',
                  marginBottom: '8px',
                }}
              >
                Mengacu pada dimensi pengetahuan Taksonomi Bloom: <b>Faktual</b> (terminologi,
                simbol), <b>Konseptual</b> (rumus, teori, hubungan antar elemen), <b>Prosedural</b>{' '}
                (metode, algoritma, praktik), dan <b>Metakognitif</b> (kesadaran cara belajar
                sendiri). Teknik penilaiannya berupa tes tertulis, tes lisan, dan penugasan.
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                <span className="mapel-tag">Mengingat</span>{' '}
                <span className="mapel-tag">Memahami</span>{' '}
                <span className="mapel-tag">Menerapkan</span>{' '}
                <span className="mapel-tag">Menganalisis</span>{' '}
                <span className="mapel-tag">Menilai</span>{' '}
                <span className="mapel-tag">Mengkreasi</span>
              </div>
            </div>
            <div
              style={{
                padding: '14px 16px',
                border: '1px solid var(--line)',
                borderLeft: '3px solid var(--green)',
                borderRadius: '12px',
                background: 'var(--panel)',
                boxShadow: 'var(--shadow)',
              }}
            >
              <div
                style={{
                  fontFamily:
                    "'Space Grotesk',-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif",
                  fontWeight: '700',
                  fontSize: '13px',
                  color: 'var(--ink)',
                  marginBottom: '5px',
                }}
              >
                🛠️ Penilaian Keterampilan
              </div>
              <div style={{ fontSize: '12.5px', color: 'var(--ink-soft)', lineHeight: '1.6' }}>
                Menilai kemampuan peserta didik menerapkan pengetahuan dalam melakukan tugas
                tertentu di berbagai konteks, sesuai indikator pencapaian kompetensi (IPK).
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="panel-card" style={{ marginBottom: '18px' }}>
        <div className="table-head">
          <h2>{'📐 Acuan Evaluasi: PAN, PAP & KKM'}</h2>
        </div>
        <div style={{ padding: '0 20px 20px', overflowX: 'auto' }}>
          <table
            style={{
              width: '100%',
              borderCollapse: 'collapse',
              fontSize: '12.5px',
              marginBottom: '16px',
            }}
          >
            <thead>
              <tr style={{ background: 'var(--board)' }}>
                <th
                  style={{
                    textAlign: 'left',
                    padding: '8px 10px',
                    border: '1px solid var(--line)',
                    width: '50%',
                  }}
                >
                  Penilaian Acuan Norma (PAN)
                </th>
                <th
                  style={{
                    textAlign: 'left',
                    padding: '8px 10px',
                    border: '1px solid var(--line)',
                    width: '50%',
                  }}
                >
                  Penilaian Acuan Patokan (PAP)
                </th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style={{ padding: '8px 10px', border: '1px solid var(--line)' }}>
                  Membandingkan kemampuan seseorang dengan kelompok, bersifat relatif
                </td>
                <td style={{ padding: '8px 10px', border: '1px solid var(--line)' }}>
                  Membandingkan kemampuan seseorang dengan kriteria khusus, bersifat mutlak
                </td>
              </tr>
              <tr style={{ background: 'var(--board)' }}>
                <td style={{ padding: '8px 10px', border: '1px solid var(--line)' }}>
                  Biasanya digunakan untuk seleksi, di akhir unit pembelajaran
                </td>
                <td style={{ padding: '8px 10px', border: '1px solid var(--line)' }}>
                  Hasil berupa tuntas/tidak tuntas, lulus/tidak lulus sesuai kriteria
                </td>
              </tr>
            </tbody>
          </table>
          <div style={{ fontSize: '12.5px', color: 'var(--ink-soft)', lineHeight: '1.6' }}>
            <b>KKM (Kriteria Ketuntasan Minimal)</b> ditetapkan satuan pendidikan mengacu pada SKL,
            dengan mempertimbangkan 3 aspek: <b>karakteristik peserta didik (intake)</b>,{' '}
            <b>karakteristik mata pelajaran (kompleksitas)</b>, dan <b>kondisi satuan pendidikan</b>
            . KKM ditetapkan sebelum tahun ajaran dimulai dan menjadi dasar pelaksanaan program
            remedial maupun pengayaan.
          </div>
        </div>
      </div>
      <div className="panel-card" style={{ marginBottom: '18px' }}>
        <div className="table-head">
          <h2>
            {'🎯 TP, IKTP & KKTP'} <span className="badge">Kurikulum Merdeka</span>
          </h2>
        </div>
        <div style={{ padding: '0 20px 20px' }}>
          <div
            style={{
              fontSize: '13px',
              color: 'var(--ink-soft)',
              lineHeight: '1.6',
              marginBottom: '16px',
            }}
          >
            Dalam Kurikulum Merdeka, TP, IKTP, dan KKTP adalah komponen yang saling berkaitan dalam
            merancang pembelajaran dan asesmen di kelas.
          </div>
          <div style={{ overflowX: 'auto', marginBottom: '16px' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12.5px' }}>
              <thead>
                <tr style={{ background: 'var(--board)' }}>
                  <th
                    style={{
                      textAlign: 'left',
                      padding: '8px 10px',
                      border: '1px solid var(--line)',
                    }}
                  >
                    Komponen
                  </th>
                  <th
                    style={{
                      textAlign: 'left',
                      padding: '8px 10px',
                      border: '1px solid var(--line)',
                    }}
                  >
                    Kepanjangan
                  </th>
                  <th
                    style={{
                      textAlign: 'left',
                      padding: '8px 10px',
                      border: '1px solid var(--line)',
                    }}
                  >
                    {'Sifat & Peran Utama'}
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td
                    style={{
                      padding: '8px 10px',
                      border: '1px solid var(--line)',
                      fontWeight: '600',
                    }}
                  >
                    TP
                  </td>
                  <td style={{ padding: '8px 10px', border: '1px solid var(--line)' }}>
                    Tujuan Pembelajaran
                  </td>
                  <td style={{ padding: '8px 10px', border: '1px solid var(--line)' }}>
                    Pernyataan umum tentang kompetensi dan konten materi yang harus dikuasai siswa
                    dalam satu atau lebih kegiatan pembelajaran.
                  </td>
                </tr>
                <tr style={{ background: 'var(--board)' }}>
                  <td
                    style={{
                      padding: '8px 10px',
                      border: '1px solid var(--line)',
                      fontWeight: '600',
                    }}
                  >
                    IKTP
                  </td>
                  <td style={{ padding: '8px 10px', border: '1px solid var(--line)' }}>
                    Indikator Ketercapaian Tujuan Pembelajaran
                  </td>
                  <td style={{ padding: '8px 10px', border: '1px solid var(--line)' }}>
                    Deskripsi spesifik/bukti konkret kemampuan yang harus ditunjukkan siswa sebagai
                    tanda telah mencapai TP.
                  </td>
                </tr>
                <tr>
                  <td
                    style={{
                      padding: '8px 10px',
                      border: '1px solid var(--line)',
                      fontWeight: '600',
                    }}
                  >
                    KKTP
                  </td>
                  <td style={{ padding: '8px 10px', border: '1px solid var(--line)' }}>
                    Kriteria Ketercapaian Tujuan Pembelajaran
                  </td>
                  <td style={{ padding: '8px 10px', border: '1px solid var(--line)' }}>
                    Standar/tolok ukur guru untuk menentukan ketuntasan TP (berfungsi menggantikan
                    KKM).
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div
              style={{
                padding: '14px 16px',
                border: '1px solid var(--line)',
                borderLeft: '3px solid var(--cyan)',
                borderRadius: '12px',
                background: 'var(--panel)',
                boxShadow: 'var(--shadow)',
              }}
            >
              <div
                style={{
                  fontFamily:
                    "'Space Grotesk',-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif",
                  fontWeight: '700',
                  fontSize: '13px',
                  color: 'var(--ink)',
                  marginBottom: '5px',
                }}
              >
                1️⃣ TP (Tujuan Pembelajaran)
              </div>
              <div style={{ fontSize: '12.5px', color: 'var(--ink-soft)', lineHeight: '1.6' }}>
                Diturunkan langsung dari Capaian Pembelajaran (CP). Rumusannya masih bersifat umum,
                mencakup <b>kompetensi</b> (kemampuan siswa) dan <b>lingkup materi</b> (konten).
                <br />
                <i>Contoh: "Peserta didik mampu memahami ketentuan jual beli dalam Islam."</i>
              </div>
            </div>
            <div
              style={{
                padding: '14px 16px',
                border: '1px solid var(--line)',
                borderLeft: '3px solid var(--blue)',
                borderRadius: '12px',
                background: 'var(--panel)',
                boxShadow: 'var(--shadow)',
              }}
            >
              <div
                style={{
                  fontFamily:
                    "'Space Grotesk',-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif",
                  fontWeight: '700',
                  fontSize: '13px',
                  color: 'var(--ink)',
                  marginBottom: '5px',
                }}
              >
                2️⃣ IKTP (Indikator Ketercapaian Tujuan Pembelajaran)
              </div>
              <div style={{ fontSize: '12.5px', color: 'var(--ink-soft)', lineHeight: '1.6' }}>
                Karena TP masih umum, guru menjabarkannya menjadi indikator yang lebih detail dan
                dapat diukur secara konkret saat menyusun modul ajar/RPP.
                <br />
                <i>
                  Contoh: "Siswa dapat menjelaskan pengertian dan hukum jual beli." / "Siswa dapat
                  menyebutkan rukun dan syarat jual beli."
                </i>
              </div>
            </div>
            <div
              style={{
                padding: '14px 16px',
                border: '1px solid var(--line)',
                borderLeft: '3px solid var(--green)',
                borderRadius: '12px',
                background: 'var(--panel)',
                boxShadow: 'var(--shadow)',
              }}
            >
              <div
                style={{
                  fontFamily:
                    "'Space Grotesk',-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif",
                  fontWeight: '700',
                  fontSize: '13px',
                  color: 'var(--ink)',
                  marginBottom: '8px',
                }}
              >
                3️⃣ KKTP (Kriteria Ketercapaian Tujuan Pembelajaran)
              </div>
              <div
                style={{
                  fontSize: '12.5px',
                  color: 'var(--ink-soft)',
                  lineHeight: '1.6',
                  marginBottom: '10px',
                }}
              >
                Instrumen/kriteria yang ditetapkan guru untuk menilai performa siswa berdasarkan
                IKTP, membantu menentukan tindak lanjut (siapa yang sudah mahir, siapa yang masih
                butuh remedial/intervensi). Disusun dengan salah satu dari 3 pendekatan berikut:
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                <span className="mapel-tag">Deskripsi Kriteria (cth: Memadai / Tidak Memadai)</span>{' '}
                <span className="mapel-tag">
                  Rubrik Penilaian (Baru Berkembang → Layak → Cakap → Mahir)
                </span>{' '}
                <span className="mapel-tag">
                  Skala Interval Nilai (cth: 0–40 bimbingan, 41–70 remedial)
                </span>
              </div>
            </div>
          </div>
          <div
            style={{
              fontSize: '12.5px',
              color: 'var(--ink-soft)',
              lineHeight: '1.6',
              marginTop: '14px',
              padding: '12px 14px',
              background: 'var(--cyan-bg)',
              borderRadius: '10px',
            }}
          >
            Secara sederhana: <b>TP</b> adalah apa yang mau dicapai, <b>IKTP</b> adalah bukti-bukti
            konkret pencapaiannya, dan <b>KKTP</b> adalah alat/rubrik guru untuk menakar sejauh mana
            bukti tersebut sudah terpenuhi.
          </div>
        </div>
      </div>
    </div>
  );
}
