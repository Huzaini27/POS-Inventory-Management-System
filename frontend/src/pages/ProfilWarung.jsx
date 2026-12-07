import { useEffect, useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function ProfilWarung() {
  const { user } = useAuth();
  const [form, setForm] = useState({ nama_warung: '', alamat: '', no_hp: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  const isPemilik = user?.role === 'pemilik';

  useEffect(() => {
    async function fetchProfil() {
      const res = await api.get('/warung/profil');
      setForm({
        nama_warung: res.data.nama_warung || '',
        alamat: res.data.alamat || '',
        no_hp: res.data.no_hp || '',
      });
      setLoading(false);
    }
    fetchProfil();
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    try {
      await api.put('/warung/profil', form);
      setMessage('Profil warung berhasil disimpan');
    } catch (err) {
      setMessage(err.response?.data?.message || 'Gagal menyimpan profil');
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <p className="text-gray-500">Memuat...</p>;

  return (
    <div>
      <h1 className="text-2xl font-bold text-teal-900 mb-6">Profil Warung</h1>

      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg shadow-sm border max-w-md">
        {message && <div className="bg-teal-50 text-teal-800 text-sm p-2 rounded mb-4">{message}</div>}

        <label className="block text-sm text-gray-500 mb-1">Nama Warung</label>
        <input
          value={form.nama_warung}
          onChange={(e) => setForm({ ...form, nama_warung: e.target.value })}
          disabled={!isPemilik}
          className="w-full border rounded px-3 py-2 mb-4 disabled:bg-gray-50 disabled:text-gray-400"
        />

        <label className="block text-sm text-gray-500 mb-1">Alamat</label>
        <input
          value={form.alamat}
          onChange={(e) => setForm({ ...form, alamat: e.target.value })}
          disabled={!isPemilik}
          className="w-full border rounded px-3 py-2 mb-4 disabled:bg-gray-50 disabled:text-gray-400"
        />

        <label className="block text-sm text-gray-500 mb-1">No. HP</label>
        <input
          value={form.no_hp}
          onChange={(e) => setForm({ ...form, no_hp: e.target.value })}
          disabled={!isPemilik}
          className="w-full border rounded px-3 py-2 mb-5 disabled:bg-gray-50 disabled:text-gray-400"
        />

        {isPemilik ? (
          <button type="submit" disabled={saving}
            className="bg-teal-700 text-white px-4 py-2 rounded hover:bg-teal-800 disabled:opacity-50">
            {saving ? 'Menyimpan...' : 'Simpan Perubahan'}
          </button>
        ) : (
          <p className="text-xs text-gray-400">Hanya pemilik yang dapat mengubah profil warung.</p>
        )}
      </form>
    </div>
  );
}