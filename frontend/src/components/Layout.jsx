import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const menuItems = [
  { path: '/dashboard', label: 'Dashboard' },
  { path: '/pos', label: 'POS Kasir' },
  { path: '/barang', label: 'Barang' },
  { path: '/pembelian', label: 'Pembelian' },
  { path: '/supplier', label: 'Supplier' },
  { path: '/laporan', label: 'Laporan' },
  { path: '/pengguna', label: 'Pengguna' },
  { path: '/profil', label: 'Profil Warung' },
  { path: '/kategori', label: 'Kategori' },
];

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuTerbuka, setMenuTerbuka] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  function tutupMenuJikaMobile() {
    setMenuTerbuka(false);
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Overlay gelap di belakang sidebar saat mobile menu terbuka */}
      {menuTerbuka && (
        <div
          onClick={() => setMenuTerbuka(false)}
          className="fixed inset-0 bg-black/40 z-20 md:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed md:static top-0 left-0 h-full w-56 bg-teal-900 text-white flex flex-col z-30
          transform transition-transform duration-200
          ${menuTerbuka ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0`}
      >
        <div className="p-5 text-xl font-bold border-b border-teal-800 flex justify-between items-center">
          WarungPro
          <button onClick={() => setMenuTerbuka(false)} className="md:hidden text-teal-200">
            ✕
          </button>
        </div>
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {menuItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              onClick={tutupMenuJikaMobile}
              className={`block px-4 py-2 rounded ${
                location.pathname === item.path ? 'bg-teal-700' : 'hover:bg-teal-800'
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="p-3 border-t border-teal-800">
          <div className="px-4 py-2 text-sm text-teal-200">{user?.nama}</div>
          <button onClick={handleLogout} className="w-full text-left px-4 py-2 rounded hover:bg-teal-800">
            Logout
          </button>
        </div>
      </aside>

      {/* Konten utama */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header mobile dengan tombol hamburger */}
        <header className="md:hidden bg-teal-900 text-white p-4 flex items-center gap-3 sticky top-0 z-10">
          <button onClick={() => setMenuTerbuka(true)} aria-label="Buka menu">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M3 12h18M3 6h18M3 18h18" />
            </svg>
          </button>
          <span className="font-bold">WarungPro</span>
        </header>

        <main className="flex-1 p-4 md:p-6 overflow-x-hidden">{children}</main>
      </div>
    </div>
  );
}