import { useEffect, useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/useAuth';

const loadBarang = () => api.get('/barang').then((res) => res.data);

export default function DataBarang() {
  const { user } = useAuth();
  const [barang, setBarang] = useState([]);
  const [kategoriList, setKategoriList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    kode_barang: '', nama_barang: '', id_kategori: '',
    stok: '', stok_minimum: '', harga_beli: '', harga_jual: '',
  });

  const bisaKelola = user?.role === 'pemilik' || user?.role === 'admin';

  async function fetchBarang() {
    setLoading(true);
    setBarang(await loadBarang());
    setLoading(false);
  }

  useEffect(() => {
    let active = true;
    loadBarang().then((data) => {
      if (active) {
        setBarang(data);
        setLoading(false);
      }
    });
    api.get('/kategori').then((res) => {
      if (active) setKategoriList(res.data);
    });
    return () => { active = false; };
  }, []);

  function resetForm() {
    setForm({ kode_barang: '', nama_barang: '', id_kategori: '', stok: '', stok_minimum: '', harga_beli: '', harga_jual: '' });
    setEditingId(null);
    setShowForm(false);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      if (editingId) {
        await api.put(`/barang/${editingId}`, form);
      } else {
        await api.post('/barang', form);
      }
      resetForm();
      fetchBarang();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal menyimpan barang');
    }
  }

  function handleEdit(b) {
    setForm({
      kode_barang: b.kode_barang, nama_barang: b.nama_barang, id_kategori: b.id_kategori || '',
      stok: b.stok, stok_minimum: b.stok_minimum, harga_beli: b.harga_beli, harga_jual: b.harga_jual,
    });
    setEditingId(b.id_barang);
    setShowForm(true);
  }

  async function handleDelete(id) {
    if (!confirm('Yakin hapus barang ini?')) return;
    await api.delete(`/barang/${id}`);
    fetchBarang();
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 mb-6">
        <h1 className="text-2xl font-bold text-teal-900">Data Barang</h1>
        {bisaKelola && (
          <button
            onClick={() => { resetForm(); setShowForm(true); }}
            className="bg-teal-700 text-white px-4 py-2 rounded hover:bg-teal-800"
          >
            + Tambah Barang
          </button>
        )}
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white p-5 rounded-lg shadow-sm border mb-6 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input placeholder="Kode Barang" value={form.kode_barang}
            onChange={(e) => setForm({ ...form, kode_barang: e.target.value })}
            className="border rounded px-3 py-2" required />
          <input placeholder="Nama Barang" value={form.nama_barang}
            onChange={(e) => setForm({ ...form, nama_barang: e.target.value })}
            className="border rounded px-3 py-2" required />
          <select value={form.id_kategori}
            onChange={(e) => setForm({ ...form, id_kategori: e.target.value })}
            className="border rounded px-3 py-2">
            <option value="">-- Pilih Kategori --</option>
            {kategoriList.map((k) => (
              <option key={k.id_kategori} value={k.id_kategori}>{k.nama_kategori}</option>
            ))}
          </select>
          <input type="number" placeholder="Stok" value={form.stok}
            onChange={(e) => setForm({ ...form, stok: e.target.value })}
            className="border rounded px-3 py-2" />
          <input type="number" placeholder="Stok Minimum" value={form.stok_minimum}
            onChange={(e) => setForm({ ...form, stok_minimum: e.target.value })}
            className="border rounded px-3 py-2" />
          <input type="number" placeholder="Harga Beli" value={form.harga_beli}
            onChange={(e) => setForm({ ...form, harga_beli: e.target.value })}
            className="border rounded px-3 py-2" />
          <input type="number" placeholder="Harga Jual" value={form.harga_jual}
            onChange={(e) => setForm({ ...form, harga_jual: e.target.value })}
            className="border rounded px-3 py-2" required />
          <div className="col-span-1 sm:col-span-3 flex gap-2">
            <button type="submit" className="bg-teal-700 text-white px-4 py-2 rounded hover:bg-teal-800">
              {editingId ? 'Simpan Perubahan' : 'Tambah'}
            </button>
            <button type="button" onClick={resetForm} className="border px-4 py-2 rounded hover:bg-gray-50">
              Batal
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <p className="text-gray-500">Memuat...</p>
      ) : (
        <div className="bg-white rounded-lg shadow-sm border overflow-x-auto">
          <table className="w-full text-sm min-w-[600px]">
            <thead className="bg-gray-50 text-left text-gray-600">
              <tr>
                <th className="p-3">Kode</th>
                <th className="p-3">Nama Barang</th>
                <th className="p-3">Kategori</th>
                <th className="p-3">Stok</th>
                <th className="p-3">Harga Jual</th>
                {bisaKelola && <th className="p-3">Aksi</th>}
              </tr>
            </thead>
            <tbody>
              {barang.map((b) => (
                <tr key={b.id_barang} className={`border-t ${b.stok_menipis ? 'bg-red-50' : ''}`}>
                  <td className="p-3">{b.kode_barang}</td>
                  <td className="p-3">{b.nama_barang}</td>
                  <td className="p-3">{b.Kategori?.nama_kategori || '-'}</td>
                  <td className="p-3">
                    {b.stok}
                    {b.stok_menipis && <span className="ml-2 text-xs text-red-600 font-semibold">Menipis</span>}
                  </td>
                  <td className="p-3">Rp{parseFloat(b.harga_jual).toLocaleString('id-ID')}</td>
                  {bisaKelola && (
                    <td className="p-3 space-x-2">
                      <button onClick={() => handleEdit(b)} className="text-teal-700 hover:underline">Edit</button>
                      <button onClick={() => handleDelete(b.id_barang)} className="text-red-600 hover:underline">Hapus</button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}