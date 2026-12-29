// File: 02-versi-react-src/src/App.jsx
// Komponen akar aplikasi: merakit layout (login, sidebar, bilah atas, halaman, modal)
// lalu memuat logika aplikasi setelah markup tampil di DOM.
import { useEffect } from 'react';
import LoginScreen from './components/LoginScreen.jsx';
import Sidebar from './components/Sidebar.jsx';
import Topbar from './components/Topbar.jsx';
import FooterNote from './components/FooterNote.jsx';
import ModalSiswa from './components/ModalSiswa.jsx';
import ModalAbsenHarian from './components/ModalAbsenHarian.jsx';
import ModalMetakognitif from './components/ModalMetakognitif.jsx';
import JurnalOverlay from './components/JurnalOverlay.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Kehadiran from './pages/Kehadiran.jsx';
import Prakerin from './pages/Prakerin.jsx';
import Laporan from './pages/Laporan.jsx';
import Sumatif from './pages/Sumatif.jsx';
import Formatif from './pages/Formatif.jsx';
import NilaiAkhir from './pages/NilaiAkhir.jsx';
import Jurnal from './pages/Jurnal.jsx';
import CpTpAtp from './pages/CpTpAtp.jsx';
import Prota from './pages/Prota.jsx';
import Prosem from './pages/Prosem.jsx';
import Rpp from './pages/Rpp.jsx';
import BahanAjar from './pages/BahanAjar.jsx';
import Lkpd from './pages/Lkpd.jsx';
import Asesmen from './pages/Asesmen.jsx';
import Media from './pages/Media.jsx';
import Sintaks from './pages/Sintaks.jsx';
import PembelajaranMendalam from './pages/PembelajaranMendalam.jsx';
import Tautan from './pages/Tautan.jsx';
import SistemBerfikir from './pages/SistemBerfikir.jsx';
import Profil from './pages/Profil.jsx';
import Arsip from './pages/Arsip.jsx';
import Backup from './pages/Backup.jsx';
import Pengaturan from './pages/Pengaturan.jsx';

export default function App() {
  // TAHAP 1 (fondasi): logika lama (src/legacy) masih bekerja langsung pada DOM,
  // sehingga harus dimuat SETELAH React selesai menggambar markup di atas.
  // Halaman-halaman inti akan dipindahkan ke state & hooks React secara bertahap.
  useEffect(() => {
    import('./legacy/app.js');
  }, []);

  return (
    <>
      <LoginScreen />

      <div className="app" id="appRoot">
        <Sidebar />

        <main className="main">
          <Topbar />

          <div className="content">
            <Dashboard />
            <Kehadiran />
            <Prakerin />
            <Laporan />
            <Sumatif />
            <Formatif />
            <NilaiAkhir />
            <Jurnal />
            <CpTpAtp />
            <Prota />
            <Prosem />
            <Rpp />
            <BahanAjar />
            <Lkpd />
            <Asesmen />
            <Media />
            <Sintaks />
            <PembelajaranMendalam />
            <Tautan />
            <SistemBerfikir />
            <Profil />
            <Arsip />
            <Backup />
            <Pengaturan />
            <FooterNote />
          </div>
        </main>

        <ModalSiswa />
        <ModalAbsenHarian />
        <ModalMetakognitif />
      </div>

      <JurnalOverlay />
    </>
  );
}
