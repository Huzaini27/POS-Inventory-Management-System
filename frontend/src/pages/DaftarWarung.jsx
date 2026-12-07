import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';

export default function DaftarWarung() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    nama_pemilik: '', username: '', password: '',
    nama_warung: '', alamat: '', no_hp: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await api.post('/auth/daftar-warung', form);
      alert('Warung berhasil didaftarkan! Silakan login.');
      navigate('/login');
    } catch (err) {
      setError(err.response?.data?.message || 'Pendaftaran gagal');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-10 px-4">
      <form onSubmit={handleSubmit} className="bg-white p-8 rounded-lg shadow-md w-full max-w-md">
        <h1 className="text-xl font-bold text-teal-900 mb-1">Daftar Warung Baru</h1>
        <p className="text-sm text-gray-500 mb-6">Satu akun untuk mengelola warung Anda sendiri.</p>

        {error && <div className="bg-red-50 text-red-600 text-sm p-2 rounded mb-4">{error}</div>}

        <p className="text-xs font-semibold text-gray-400 uppercase mb-2">Data Pemilik</p>
        <input name="nama_pemilik" placeholder="Nama Pemilik" value={form.nama_pemilik}
          onChange={handleChange} className="w-full border rounded px-3 py-2 mb-3" required />
        <input name="username" placeholder="Username" value={form.username}
          onChange={handleChange} className="w-full border rounded px-3 py-2 mb-3" required />
        <input name="password" type="password" placeholder="Password" value={form.password}
          onChange={handleChange} className="w-full border rounded px-3 py-2 mb-5" required />

        <p className="text-xs font-semibold text-gray-400 uppercase mb-2">Data Warung</p>
        <input name="nama_warung" placeholder="Nama Warung" value={form.nama_warung}
          onChange={handleChange} className="w-full border rounded px-3 py-2 mb-3" required />
        <input name="alamat" placeholder="Alamat Warung" value={form.alamat}
          onChange={handleChange} className="w-full border rounded px-3 py-2 mb-3" />
        <input name="no_hp" placeholder="No. HP Warung" value={form.no_hp}
          onChange={handleChange} className="w-full border rounded px-3 py-2 mb-5" />

        <button type="submit" disabled={loading}
          className="w-full bg-teal-700 text-white py-2 rounded hover:bg-teal-800 disabled:opacity-50">
          {loading ? 'Mendaftarkan...' : 'Daftar Warung'}
        </button>

        <p className="text-sm text-center text-gray-500 mt-4">
          Sudah punya akun?{' '}
          <Link to="/login" className="text-teal-700 hover:underline">Login di sini</Link>
        </p>
      </form>
    </div>
  );
}