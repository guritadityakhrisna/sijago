// File: 02-versi-react-src/src/pages/Profil.jsx
// Halaman Profil (CV, Sertifikat, Poster) (#pageProfil).
// Markup ini dikonversi dari index.html versi 1 (class -> className, style -> objek, onclick -> onClick).
export default function Profil() {
  return (
    <div className="content-page" id="pageProfil" style={{ display: 'none' }}>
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
              <circle cx="12" cy="8" r="3.5" />
              <path d="M4.5 20a7.5 7.5 0 0115 0" />
            </svg>
          </div>
          <div>
            <h1>Profil</h1>
            <div className="sub">Curriculum Vitae · Data Diri Guru</div>
          </div>
        </div>
        <div className="export-group">
          <a
            className="btn primary"
            href="assets/cv-gurit-aditya-khrisna.jpg"
            download="CV_Gurit_Aditya_Khrisna.jpg"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 3v12m0 0l-4-4m4 4l4-4M4 21h16" />
            </svg>
            Unduh CV
          </a>
        </div>
      </div>
      <div className="panel-card" style={{ padding: '20px' }}>
        <img
          src="assets/cv-gurit-aditya-khrisna.jpg"
          alt="CV Gurit Aditya Khrisna"
          style={{
            width: '100%',
            height: 'auto',
            borderRadius: '8px',
            display: 'block',
            boxShadow: 'var(--shadow)',
          }}
        />
      </div>
      <div id="pgWrap">
        <div
          id="pgBanner"
          style={{
            display: 'none',
            marginTop: '18px',
            padding: '14px 18px',
            borderRadius: '14px',
            background: 'var(--amber-bg)',
            color: '#92400e',
            fontSize: '12.5px',
            lineHeight: '1.6',
            border: '1px solid #f3d9a4',
          }}
        >
          <b>{'⚠ Tabel penyimpanan Sertifikat & Poster belum ada di Supabase.'}</b> File yang Anda
          unggah tetap tampil dan sementara disimpan di <b>browser ini</b>; setelah tabel dibuat,
          file akan dipindahkan ke server otomatis.
          <div style={{ marginTop: '8px' }}>
            <button
              className="btn primary"
              style={{ height: '30px', padding: '0 14px', fontSize: '12px' }}
              onClick={() => pgSalinSql()}
            >
              📋 Salin SQL
            </button>{' '}
            <button
              className="btn"
              style={{ height: '30px', padding: '0 14px', fontSize: '12px' }}
              onClick={() => pgInit(true)}
            >
              🔄 Cek Ulang
            </button>{' '}
            <span id="pgCopyMsg" style={{ fontSize: '12px', marginLeft: '8px' }} />
          </div>
        </div>
        <div className="panel-card" style={{ marginTop: '18px' }} id="pgCard_sertifikat">
          <div className="table-head">
            <h2>
              🏅 Sertifikat{' '}
              <span className="badge" id="pgCount_sertifikat">
                0 file
              </span>
            </h2>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span id="pgMsg_sertifikat" style={{ fontSize: '12px' }} />
              <div className="pg-seg">
                <button data-v="besar" onClick={() => pgMode('besar')}>
                  ▭ Besar
                </button>
                <button data-v="kotak" onClick={() => pgMode('kotak')}>
                  ▦ Kotak
                </button>
              </div>
              <button
                className="btn primary"
                style={{ height: '32px', padding: '0 14px', fontSize: '12.5px' }}
                onClick={() => pgPick('sertifikat')}
              >
                ＋ Upload Sertifikat
              </button>
            </div>
          </div>
          <div className="pg-drop" id="pgDrop_sertifikat" onClick={() => pgPick('sertifikat')}>
            {
              'Tarik & lepas file di sini atau klik untuk memilih · gambar (JPG/PNG/WebP) atau PDF, maks. 10 MB per file · isinya langsung tampil penuh di bawah ·'
            }{' '}
            <b>Galeri v4</b>
          </div>
          <input
            type="file"
            id="pgFile_sertifikat"
            accept="image/*,application/pdf"
            multiple
            style={{ display: 'none' }}
          />
          <div className="pg-grid" id="pgGrid_sertifikat" />
        </div>
        <div className="panel-card" style={{ marginTop: '18px' }} id="pgCard_poster">
          <div className="table-head">
            <h2>
              🖼️ Poster{' '}
              <span className="badge" id="pgCount_poster">
                0 file
              </span>
            </h2>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span id="pgMsg_poster" style={{ fontSize: '12px' }} />
              <div className="pg-seg">
                <button data-v="besar" onClick={() => pgMode('besar')}>
                  ▭ Besar
                </button>
                <button data-v="kotak" onClick={() => pgMode('kotak')}>
                  ▦ Kotak
                </button>
              </div>
              <button
                className="btn primary"
                style={{ height: '32px', padding: '0 14px', fontSize: '12.5px' }}
                onClick={() => pgPick('poster')}
              >
                ＋ Upload Poster
              </button>
            </div>
          </div>
          <div className="pg-drop" id="pgDrop_poster" onClick={() => pgPick('poster')}>
            {
              'Tarik & lepas file di sini atau klik untuk memilih · gambar (JPG/PNG/WebP) atau PDF, maks. 10 MB per file · isinya langsung tampil penuh di bawah ·'
            }{' '}
            <b>Galeri v4</b>
          </div>
          <input
            type="file"
            id="pgFile_poster"
            accept="image/*,application/pdf"
            multiple
            style={{ display: 'none' }}
          />
          <div className="pg-grid" id="pgGrid_poster" />
        </div>
      </div>
      <div
        id="pgLightbox"
        onClick={(event) => {
          if (event.target === event.currentTarget) pgTutup();
        }}
      >
        <button
          className="lb-btn"
          style={{ top: '18px', right: '22px' }}
          onClick={() => pgTutup()}
          title="Tutup (Esc)"
        >
          ✕
        </button>{' '}
        <button
          className="lb-btn"
          style={{ left: '22px', top: '50%' }}
          id="pgPrev"
          onClick={() => pgGeser(-1)}
          title="Sebelumnya"
        >
          ‹
        </button>{' '}
        <button
          className="lb-btn"
          style={{ right: '22px', top: '50%' }}
          id="pgNext"
          onClick={() => pgGeser(1)}
          title="Berikutnya"
        >
          ›
        </button>
        <div className="lb-body" id="pgLbBody" />
        <div className="lb-cap" id="pgLbCap" />
      </div>
    </div>
  );
}
