import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { useAuth } from './context/useAuth';
import Layout from './components/Layout';
import DaftarWarung from './pages/DaftarWarung';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import DataBarang from './pages/DataBarang';
import Supplier from './pages/Supplier';
import POSKasir from './pages/POSKasir';
import Pembelian from './pages/Pembelian';
import Laporan from './pages/Laporan';
import Pengguna from './pages/Pengguna';
import ProfilWarung from './pages/ProfilWarung';
import Kategori from './pages/Kategori';

function ProtectedRoute({ children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" />;
  return <Layout>{children}</Layout>;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/daftar-warung" element={<DaftarWarung />} />
      <Route path="/login" element={<Login />} />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/barang"
        element={
          <ProtectedRoute>
            <DataBarang />
          </ProtectedRoute>
        }
      />
      <Route
        path="/supplier"
        element={
          <ProtectedRoute>
            <Supplier />
          </ProtectedRoute>
        }
      />
      <Route
        path="/pos"
        element={
          <ProtectedRoute>
            <POSKasir />
          </ProtectedRoute>
        }
      />
      <Route path="/pembelian" 
      element={
        <ProtectedRoute>
          <Pembelian />
        </ProtectedRoute>
        } 
      />
      <Route path="/laporan" 
      element={
        <ProtectedRoute>
          <Laporan />
        </ProtectedRoute>
        } 
      />
      <Route path="/pengguna"
      element={
        <ProtectedRoute>
          <Pengguna />
        </ProtectedRoute>}
      />
      <Route path="/profil"
      element={
        <ProtectedRoute>
          <ProfilWarung />
        </ProtectedRoute>}
      />
      <Route path="/kategori"
      element={
        <ProtectedRoute>
          <Kategori />
        </ProtectedRoute>}
      />
      <Route path="/" element={<Navigate to="/dashboard" />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}