// File: 02-versi-react-src/src/main.jsx
// Titik masuk React: menyiapkan pustaka global lalu menggambar <App /> ke #root.
import './lib/globals.js';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './index.css';

createRoot(document.getElementById('root')).render(<App />);
