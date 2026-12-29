// File: 02-versi-react-src/src/pages/PembelajaranMendalam.jsx
// Halaman Pembelajaran Mendalam (#pageMendalam).
// Markup ini dikonversi dari index.html versi 1 (class -> className, style -> objek, onclick -> onClick).
export default function PembelajaranMendalam() {
  return (
    <div className="content-page" id="pageMendalam" style={{ display: 'none' }}>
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
              <circle cx="12" cy="12" r="9" />
              <path d="M12 7v5l3.5 2" />
            </svg>
          </div>
          <div>
            <h1>Pembelajaran Mendalam</h1>
            <div className="sub">Halaman ini masih dalam pengembangan</div>
          </div>
        </div>
      </div>
      <div className="panel-card" style={{ marginBottom: '18px' }}>
        <div className="table-head">
          <h2>🎯 8 Dimensi Profil Lulusan</h2>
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
            Komponen ini berfokus pada pembentukan karakter dan kompetensi utuh yang harus dimiliki
            oleh setiap siswa setelah menyelesaikan masa pendidikannya.
          </div>
          <div
            style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: '14px' }}
            id="mendalamDimensiGrid"
          />
        </div>
      </div>
      <div className="panel-card" style={{ marginBottom: '18px' }}>
        <div className="table-head">
          <h2>3 Prinsip Pembelajaran Mendalam</h2>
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
            Tiga fondasi utama yang mendasari bagaimana aktivitas belajar di kelas seharusnya
            dirancang dan dirasakan oleh siswa.
          </div>
          <div
            style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '14px' }}
            id="mendalamPrinsipGrid"
          />
        </div>
      </div>
      <div className="panel-card" style={{ marginBottom: '18px' }}>
        <div className="table-head">
          <h2>3 Pengalaman Belajar</h2>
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
            Proses bertahap yang wajib dilalui siswa agar mampu menguasai kompetensi hingga ke
            tingkat yang paling mendalam.
          </div>
          <div
            style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '14px' }}
            id="mendalamPengalamanGrid"
          />
        </div>
      </div>
      <div className="panel-card" style={{ marginBottom: '18px' }}>
        <div className="table-head">
          <h2>4 Kerangka Pembelajaran Mendalam</h2>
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
            Aspek pendukung atau pilar ekosistem yang wajib disiapkan oleh guru dan sekolah demi
            keberhasilan implementasi program.
          </div>
          <div
            style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: '14px' }}
            id="mendalamKerangkaGrid"
          />
        </div>
      </div>
    </div>
  );
}
