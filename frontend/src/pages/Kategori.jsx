import { useEffect, useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/useAuth';

const loadKategori = () => api.get('/kategori').then((res) => res.data);

export default function Kategori() {
  const { user } = useAuth();
  const [kategori, setKategori] = useState([]);
  const [loading, setLoading] = useState(true);
  const [nama, setNama] = useState('');
  const [editingId, setEditingId] = useState(null);

  const bisaKelola = user?.role === 'pemilik' || user?.role === 'admin';

  async function fetchKategori() {
    setLoading(true);
    setKategori(await loadKategori());
    setLoading(false);
  }

  useEffect(() => {
    let active = true;
    loadKategori().then((data) => {
      if (active) {
        setKategori(data);
        setLoading(false);
      }
    });
    return () => { active = false; };
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    if (editingId) {
      await api.put(`/kategori/${editingId}`, { nama_kategori: nama });
    } else {
      await api.post('/kategori', { nama_kategori: nama });
    }
    setNama('');
    setEditingId(null);
    fetchKategori();
  }

  async function handleDelete(id) {
    if (!confirm('Yakin hapus kategori ini?')) return;
    await api.delete(`/kategori/${id}`);
    fetchKategori();
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-teal-900 mb-6">Kategori Barang</h1>

      {bisaKelola && (
        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2 mb-6">
          <input
            placeholder="Nama kategori (mis. Sembako, Minuman)"
            value={nama}
            onChange={(e) => setNama(e.target.value)}
            className="border rounded px-3 py-2 flex-1"
            required
          />
          <button type="submit" className="bg-teal-700 text-white px-4 py-2 rounded hover:bg-teal-800">
            {editingId ? 'Simpan' : 'Tambah'}
          </button>
        </form>
      )}

      {loading ? (
        <p className="text-gray-500">Memuat...</p>
      ) : (
        <div className="bg-white rounded-lg shadow-sm border divide-y">
          {kategori.map((k) => (
            <div key={k.id_kategori} className="flex justify-between items-center p-3">
              <span>{k.nama_kategori}</span>
              {bisaKelola && (
                <div className="space-x-2 text-sm">
                  <button onClick={() => { setEditingId(k.id_kategori); setNama(k.nama_kategori); }} className="text-teal-700 hover:underline">Edit</button>
                  <button onClick={() => handleDelete(k.id_kategori)} className="text-red-600 hover:underline">Hapus</button>
                </div>
              )}
            </div>
          ))}
          {kategori.length === 0 && <p className="p-4 text-gray-400 text-sm">Belum ada kategori</p>}
        </div>
      )}
    </div>
  );
}