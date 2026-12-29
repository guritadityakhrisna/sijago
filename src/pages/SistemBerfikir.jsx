// File: 02-versi-react-src/src/pages/SistemBerfikir.jsx
// Halaman Sistem Berfikir (#pageSistemBerfikir).
// Markup ini dikonversi dari index.html versi 1 (class -> className, style -> objek, onclick -> onClick).
export default function SistemBerfikir() {
  return (
    <div className="content-page" id="pageSistemBerfikir" style={{ display: 'none' }}>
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
              <circle cx="12" cy="6" r="2.2" />
              <circle cx="6" cy="17" r="2.2" />
              <circle cx="18" cy="17" r="2.2" />
              <path d="M12 8.2v3M10.2 13.8L7.6 15.2M13.8 13.8l2.6 1.4" />
            </svg>
          </div>
          <div>
            <h1>Sistem Berfikir</h1>
            <div className="sub">Struktur, Mekanisme, dan Kedalaman Berpikir Manusia</div>
          </div>
        </div>
      </div>
      <div className="panel-card" style={{ marginBottom: '18px' }}>
        <div className="table-head">
          <h2>🌐 Mekanisme vs Metode Berpikir</h2>
        </div>
        <div style={{ padding: '0 20px 20px' }}>
          <div style={{ fontSize: '13px', color: 'var(--ink-soft)', lineHeight: '1.6' }}>
            Kerancuan terbesar dalam ilmu kognitif adalah mencampuradukkan antara{' '}
            <b>Mekanisme Otak</b> (bagaimana otak memproses) dengan <b>Metode Berpikir</b> (apa yang
            dipikirkan/pendekatan masalah). Dua bagian berikut memisahkan keduanya secara jelas.
          </div>
        </div>
      </div>
      <div className="panel-card" style={{ marginBottom: '18px' }}>
        <div className="table-head">
          <h2>🧠 Mekanisme Kerja Otak (Daniel Kahneman)</h2>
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
            {
              'Model biologis/kognitif tentang kecepatan dan usaha mental manusia saat menerima stimulus — Systems 1 & 2.'
            }
          </div>
          <div
            style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: '14px' }}
            id="sbfKahnemanGrid"
          />
        </div>
      </div>
      <div className="panel-card" style={{ marginBottom: '18px' }}>
        <div className="table-head">
          <h2>🛠️ Metode Berpikir / Pendekatan Masalah</h2>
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
            Enam pendekatan utama yang dipakai otak (khususnya Sistem 2) untuk memecahkan masalah
            secara sadar dan terstruktur.
          </div>
          <div
            style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '14px' }}
            id="sbfMetodeGrid"
          />
        </div>
      </div>
      <div className="panel-card" style={{ marginBottom: '18px' }}>
        <div className="table-head">
          <h2>🧠 Bedah Mendalam Metakognisi (Sistem Metakognitif Marzano)</h2>
        </div>
        <div style={{ padding: '0 20px 20px' }}>
          <div style={{ fontSize: '13px', color: 'var(--ink-soft)', lineHeight: '1.6' }}>
            Metakognisi adalah kemampuan "berpikir tentang cara kita berpikir." Pada tingkat ini,
            seseorang bertindak sebagai <b>pengawas eksekutif</b> atas pikirannya sendiri demi
            memantau, mengevaluasi, dan mengatur proses kognitif secara sadar.
          </div>
        </div>
      </div>
      <div className="panel-card" style={{ marginBottom: '18px' }}>
        <div className="table-head">
          <h2>{'📋 4 Syarat & Indikator Perilaku Metakognisi Tinggi'}</h2>
        </div>
        <div style={{ padding: '0 20px 20px' }}>
          <div
            style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: '14px' }}
            id="sbfSyaratGrid"
          />
        </div>
      </div>
      <div className="panel-card" style={{ marginBottom: '18px' }}>
        <div className="table-head">
          <h2>📊 Indikator dalam Lembar Refleksi Metakognitif</h2>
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
            Kemampuan metakognisi dapat dipancing keluar secara nyata melalui instrumen pertanyaan
            reflektif pasca-belajar, seperti pada{' '}
            <a
              href="#"
              onClick={(event) => {
                switchTo('asesmen');
                event.preventDefault();
              }}
              style={{ color: 'var(--blue)', textDecoration: 'underline' }}
            >
              Lembar Refleksi Metakognitif
            </a>
            :
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div
              style={{
                padding: '14px 16px',
                border: '1px solid var(--line)',
                borderLeft: '3px solid var(--red)',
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
                🔻 Metakognisi Rendah
              </div>
              <div style={{ fontSize: '12.5px', color: 'var(--ink-soft)', lineHeight: '1.6' }}>
                Memberikan jawaban normatif, pendek, dan menutup diri. Contoh:{' '}
                <i>"Tugasnya mudah," "Tidak ada kesulitan," "Strateginya hanya membaca."</i> Otak
                belum mampu melihat ke dalam proses berpikir sendiri.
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
                🔺 Metakognisi Tinggi
              </div>
              <div style={{ fontSize: '12.5px', color: 'var(--ink-soft)', lineHeight: '1.6' }}>
                Memberikan jawaban deskriptif dan spesifik mengenai hambatan kognitif internalnya.
                Contoh:{' '}
                <i>
                  "Saya menyadari sempat terjebak asumsi awal di variabel A, lalu saya sengaja
                  menggambar ulang bagan sebab-akibat untuk memaksa otak saya melihat hubungan
                  variabel B dan C."
                </i>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="panel-card" style={{ marginBottom: '18px' }}>
        <div className="table-head">
          <h2>{'🏛️ Taksonomi Bloom (Revisi Anderson & Krathwohl)'}</h2>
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
            Sistem klasifikasi hierarkis untuk mengukur kedalaman penguasaan kompetensi dan kualitas
            berpikir dalam pembelajaran.
          </div>
          <div
            style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '14px' }}
            id="sbfBloomGrid"
          />
        </div>
      </div>
      <div className="panel-card" style={{ marginBottom: '18px' }}>
        <div className="table-head">
          <h2>🎯 Taksonomi Marzano (The New Taxonomy)</h2>
        </div>
        <div style={{ padding: '0 20px 20px' }}>
          <div
            style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '14px' }}
            id="sbfMarzanoGrid"
          />
        </div>
      </div>
      <div className="panel-card" style={{ marginBottom: '18px' }}>
        <div className="table-head">
          <h2>{'📊 Taksonomi SOLO (Biggs & Collis)'}</h2>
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
            Lima tingkatan kualitas jawaban/respon peserta didik, dari yang paling dangkal hingga
            paling mendalam.
          </div>
          <div
            style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '14px' }}
            id="sbfSoloGrid"
          />
        </div>
      </div>
      <div className="panel-card" style={{ marginBottom: '18px' }}>
        <div className="table-head">
          <h2>🎨 Taksonomi Fink (Significant Learning)</h2>
        </div>
        <div style={{ padding: '0 20px 20px' }}>
          <div
            style={{
              fontSize: '13px',
              color: 'var(--ink-soft)',
              lineHeight: '1.6',
              marginBottom: '14px',
            }}
          >
            Model <b>non-hierarkis (interaktif)</b> yang menilai perubahan hidup bermakna
            pasca-belajar melalui 6 dimensi berikut, yang saling memengaruhi satu sama lain (bukan
            berjenjang):
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            <span className="mapel-tag">Pengetahuan Dasar</span>{' '}
            <span className="mapel-tag">Penerapan</span>{' '}
            <span className="mapel-tag">Integrasi</span>{' '}
            <span className="mapel-tag">Dimensi Manusia</span>{' '}
            <span className="mapel-tag">Kepedulian / Nilai</span>{' '}
            <span className="mapel-tag">Cara Belajar Mandiri</span>
          </div>
        </div>
      </div>
      <div className="panel-card" style={{ marginBottom: '18px' }} id="sbfSkillPanel">
        <div className="table-head">
          <h2>
            🧱 Lapisan Skill: Fundamental sebagai Fondasi{' '}
            <span className="badge">Kerangka Skill World Bank (2023)</span>
          </h2>
        </div>
        <div style={{ padding: '0 20px 20px' }}>
          <div className="sbf-quote">
            Fundamental skills jadi <em>fondasi</em> buat skill tingkat lanjut.
          </div>
          <div className="sbf-viz">
            <div className="sbf-svgwrap">
              <div className="sbf-axis">Makin tinggi → makin spesifik</div>
              <svg
                viewBox="0 0 560 330"
                width="100%"
                role="img"
                aria-label="Diagram lapisan skill: fundamental skills di dasar, lalu socio-emotional, higher-order cognitive, dan specialized skills"
                style={{ display: 'block' }}
              >
                <defs>
                  <linearGradient id="sbfG1" x1="0" y1="1" x2="0" y2="0">
                    <stop offset="0" style={{ stopColor: 'var(--cyan-dark)' }} />
                    <stop offset="1" style={{ stopColor: 'var(--cyan)' }} />
                  </linearGradient>{' '}
                  <linearGradient id="sbfG2" x1="0" y1="1" x2="0" y2="0">
                    <stop offset="0" style={{ stopColor: '#23996A' }} />
                    <stop offset="1" style={{ stopColor: 'var(--green)' }} />
                  </linearGradient>{' '}
                  <linearGradient id="sbfG3" x1="0" y1="1" x2="0" y2="0">
                    <stop offset="0" style={{ stopColor: '#2F6DC0' }} />
                    <stop offset="1" style={{ stopColor: 'var(--blue)' }} />
                  </linearGradient>{' '}
                  <linearGradient id="sbfG4" x1="0" y1="1" x2="0" y2="0">
                    <stop offset="0" style={{ stopColor: '#C48612' }} />
                    <stop offset="1" style={{ stopColor: '#EDB544' }} />
                  </linearGradient>
                </defs>
                <g stroke="var(--line)" strokeWidth="1" strokeDasharray="3 5" opacity=".9">
                  <line x1="10" y1="300" x2="550" y2="300" />
                </g>
                <g stroke="#fff" strokeWidth="2" strokeLinejoin="round">
                  <path
                    className="sbf-layer"
                    data-i="1"
                    onClick={() => sbfSkillSelect(1)}
                    onMouseEnter={() => sbfSkillSelect(1)}
                    d="M10,300 L10,288 Q270,278 540,225 L540,300 Z"
                    fill="url(#sbfG1)"
                  ></path>
                  <path
                    className="sbf-layer"
                    data-i="2"
                    onClick={() => sbfSkillSelect(2)}
                    onMouseEnter={() => sbfSkillSelect(2)}
                    d="M10,288 Q270,278 540,225 L540,160 Q270,258 10,284 Z"
                    fill="url(#sbfG2)"
                  ></path>
                  <path
                    className="sbf-layer"
                    data-i="3"
                    onClick={() => sbfSkillSelect(3)}
                    onMouseEnter={() => sbfSkillSelect(3)}
                    d="M10,284 Q270,258 540,160 L540,90 Q270,232 10,280 Z"
                    fill="url(#sbfG3)"
                  ></path>
                  <path
                    className="sbf-layer"
                    data-i="4"
                    onClick={() => sbfSkillSelect(4)}
                    onMouseEnter={() => sbfSkillSelect(4)}
                    d="M10,280 Q270,232 540,90 L540,15 Q290,190 10,276 Z"
                    fill="url(#sbfG4)"
                  ></path>
                </g>
                <text
                  x="250"
                  y="294"
                  fontSize="11"
                  fontWeight="800"
                  letterSpacing="3"
                  fill="#fff"
                  opacity=".9"
                  style={{ pointerEvents: 'none', fontFamily: "'Space Grotesk',sans-serif" }}
                >
                  FONDASI
                </text>
                <g
                  fontFamily="'Space Grotesk',sans-serif"
                  fontWeight="700"
                  fontSize="15"
                  textAnchor="middle"
                >
                  <g className="sbf-badge" data-i="1">
                    <circle cx="482" cy="268" r="15" fill="#fff" />
                    <text x="482" y="273.5" fill="var(--cyan-dark)">
                      1
                    </text>
                  </g>
                  <g className="sbf-badge" data-i="2">
                    <circle cx="482" cy="202" r="15" fill="#fff" />
                    <text x="482" y="207.5" fill="#23996A">
                      2
                    </text>
                  </g>
                  <g className="sbf-badge" data-i="3">
                    <circle cx="482" cy="132" r="15" fill="#fff" />
                    <text x="482" y="137.5" fill="#2F6DC0">
                      3
                    </text>
                  </g>
                  <g className="sbf-badge" data-i="4">
                    <circle cx="488" cy="68" r="15" fill="#fff" />
                    <text x="488" y="73.5" fill="#C48612">
                      4
                    </text>
                  </g>
                </g>
              </svg>
              <div className="sbf-hint">
                Arahkan atau ketuk tiap lapisan untuk melihat penjelasannya
              </div>
            </div>
            <div className="sbf-side" id="sbfSkillLegend" />
          </div>
          <div className="sbf-detail" id="sbfSkillDetail" />
          <div style={{ fontSize: '11.5px', color: 'var(--ink-faint)', marginTop: '10px' }}>
            Diadaptasi dari kerangka skill World Bank (2023).
          </div>
          <div
            style={{
              marginTop: '12px',
              padding: '14px 16px',
              borderRadius: '12px',
              background: 'var(--panel-2,rgba(0,0,0,0.03))',
              fontSize: '12.5px',
              color: 'var(--ink-soft)',
              lineHeight: '1.6',
            }}
          >
            <b style={{ color: 'var(--ink)' }}>Keterkaitan:</b> lapisan{' '}
            <b>Higher-order cognitive</b> sejalan dengan jenjang C4–C6 pada Taksonomi Bloom di atas,
            dan lapisan <b>Socio-emotional</b> beririsan dengan dimensi <i>Human Dimension</i> {'&'}{' '}
            <i>Caring</i> pada Taksonomi Fink. Semakin tebal fondasi literasi dan numerasi, semakin
            tinggi lapisan di atasnya bisa tumbuh.
          </div>
        </div>
      </div>
      <div className="panel-card">
        <div className="table-head">
          <h2>{'🔗 Benang Merah & Hubungan Antar Teori'}</h2>
        </div>
        <div
          style={{ padding: '0 20px 20px', display: 'flex', flexDirection: 'column', gap: '14px' }}
        >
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
              1. Integrasi Metode Berpikir dalam Siklus Kognitif
            </div>
            <div style={{ fontSize: '12.5px', color: 'var(--ink-soft)', lineHeight: '1.6' }}>
              Saat menghadapi masalah rumit, otak idealnya membedahnya dengan{' '}
              <b>Analytical Thinking</b> (C4 Bloom), menyaring asumsi palsunya dengan{' '}
              <b>Critical Thinking</b> (C5 Bloom), memformulasikan langkahnya secara sistematis
              lewat <b>Computational Thinking</b>, lalu melahirkan solusi inovatifnya menggunakan{' '}
              <b>Design Thinking</b> (C6 Bloom).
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
              {'2. Peran Pengawas Kognitif (Sistem 2 & Metakognisi)'}
            </div>
            <div style={{ fontSize: '12.5px', color: 'var(--ink-soft)', lineHeight: '1.6' }}>
              Semua metode berpikir tingkat tinggi (Kritis, Analitis, Komputasional, Design
              Thinking) tidak bisa berjalan otomatis di <b>Sistem 1</b>. Semuanya membutuhkan usaha
              keras <b>Sistem 2</b> yang diawasi oleh <b>Sistem Metakognitif Marzano</b>, sehingga
              kualitas respon seseorang dapat merangkak naik dari <i>Multi-structural</i> yang
              dangkal menuju <i>Relational</i> dan <i>Extended Abstract</i> pada Taksonomi SOLO.
            </div>
          </div>
        </div>
      </div>
      <div className="panel-card">
        <div className="table-head">
          <h2>🧠 Kritik Neurosains Materialistik (dr. Ryu Hasan)</h2>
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
            Sebagai pakar bedah saraf dan pembicara neurosains, dr. Ryu Hasan menawarkan pendekatan
            yang radikal, berbasis evolusi, dan murni materialistik-biologis terhadap konsep-konsep
            berpikir di atas. Berikut poin-poin utama sudut pandangnya:
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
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
                1. Otak Sebagai "Komputer Biologis" Biner
              </div>
              <div style={{ fontSize: '12.5px', color: 'var(--ink-soft)', lineHeight: '1.6' }}>
                Otak bekerja murni menggunakan algoritma elektrokimia, hormon, dan sinyal elektrik
                yang sifatnya biner. Pemisahan seperti <b>Sistem 1</b> (emosional) dan{' '}
                <b>Sistem 2</b> (rasional) dianggap penyederhanaan yang keliru, karena moralitas,
                rasionalitas, dan emosi sesungguhnya adalah produk dari sirkuit kimiawi yang sama,
                tersebar di seluruh jaringan otak.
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
                2. Kritik Terhadap Istilah Psikologi Populer
              </div>
              <div style={{ fontSize: '12.5px', color: 'var(--ink-soft)', lineHeight: '1.6' }}>
                Banyak teori psikologi modern masih berakar pada asumsi filosofis masa lalu, bukan
                fakta keras biologi saraf. Istilah seperti <b>Design Thinking</b>,{' '}
                <b>Analytical Thinking</b>, atau <b>Critical Thinking</b> dipandang sebagai
                konstruksi bahasa manusia atau strategi kultural saja, bukan modul bawaan lahir yang
                punya kompartemen fisik tersendiri di dalam kepala.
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
                3. Otak Hanya Dirancang untuk Bertahan Hidup
              </div>
              <div style={{ fontSize: '12.5px', color: 'var(--ink-soft)', lineHeight: '1.6' }}>
                Otak manusia tidak dirancang untuk mencari kebenaran absolut, melainkan untuk
                bertahan hidup (<i>survival</i>) — mendeteksi pola dan bereaksi cepat demi
                keselamatan. Istilah-istilah metode berpikir yang rumit hanyalah cara manusia
                melabeli perilaku mereka sendiri setelah keputusan sesungguhnya sudah diambil oleh
                algoritma bawah sadar otak.
              </div>
            </div>
          </div>
          <div
            style={{
              marginTop: '16px',
              padding: '14px 16px',
              borderRadius: '12px',
              background: 'var(--panel-2,rgba(0,0,0,0.03))',
              fontSize: '12.5px',
              color: 'var(--ink-soft)',
              lineHeight: '1.6',
            }}
          >
            <b style={{ color: 'var(--ink)' }}>Kesimpulan:</b> Penolakan dr. Ryu Hasan sejalan
            dengan kritik neurosains modern yang telah dibahas sebelumnya, namun disampaikan lebih
            blak-blakan. Baginya, jika sebuah konsep psikologi tidak memiliki bukti fisik berupa
            jalur saraf atau aktivitas hormonal yang spesifik dan terisolasi, maka konsep tersebut
            tidak bisa dianggap sebagai mekanisme kerja otak yang sesungguhnya.
          </div>
        </div>
      </div>
    </div>
  );
}
