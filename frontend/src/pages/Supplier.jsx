import { useEffect, useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/useAuth';

const loadSupplier = () => api.get('/supplier').then((res) => res.data);

export default function Supplier() {
  const { user } = useAuth();
  const [supplier, setSupplier] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ nama_supplier: '', alamat: '', no_hp: '' });

  const bisaKelola = user?.role === 'pemilik' || user?.role === 'admin';

  async function fetchSupplier() {
    setLoading(true);
    setSupplier(await loadSupplier());
    setLoading(false);
  }

  useEffect(() => {
    let active = true;
    loadSupplier().then((data) => {
      if (active) {
        setSupplier(data);
        setLoading(false);
      }
    });
    return () => { active = false; };
  }, []);

  function resetForm() {
    setForm({ nama_supplier: '', alamat: '', no_hp: '' });
    setEditingId(null);
    setShowForm(false);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      if (editingId) {
        await api.put(`/supplier/${editingId}`, form);
      } else {
        await api.post('/supplier', form);
      }
      resetForm();
      fetchSupplier();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal menyimpan supplier');
    }
  }

  function handleEdit(s) {
    setForm({ nama_supplier: s.nama_supplier, alamat: s.alamat || '', no_hp: s.no_hp || '' });
    setEditingId(s.id_supplier);
    setShowForm(true);
  }

  async function handleDelete(id) {
    if (!confirm('Yakin hapus supplier ini?')) return;
    await api.delete(`/supplier/${id}`);
    fetchSupplier();
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 mb-6">
        <h1 className="text-2xl font-bold text-teal-900">Supplier</h1>
        {bisaKelola && (
          <button
            onClick={() => { resetForm(); setShowForm(true); }}
            className="bg-teal-700 text-white px-4 py-2 rounded hover:bg-teal-800"
          >
            + Tambah Supplier
          </button>
        )}
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white p-5 rounded-lg shadow-sm border mb-6 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input placeholder="Nama Supplier" value={form.nama_supplier}
            onChange={(e) => setForm({ ...form, nama_supplier: e.target.value })}
            className="border rounded px-3 py-2" required />
          <input placeholder="Alamat" value={form.alamat}
            onChange={(e) => setForm({ ...form, alamat: e.target.value })}
            className="border rounded px-3 py-2" />
          <input placeholder="No. HP" value={form.no_hp}
            onChange={(e) => setForm({ ...form, no_hp: e.target.value })}
            className="border rounded px-3 py-2" />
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
          <table className="w-full text-sm min-w-[500px]">
            <thead className="bg-gray-50 text-left text-gray-600">
              <tr>
                <th className="p-3">Nama Supplier</th>
                <th className="p-3">Alamat</th>
                <th className="p-3">No. HP</th>
                {bisaKelola && <th className="p-3">Aksi</th>}
              </tr>
            </thead>
            <tbody>
              {supplier.map((s) => (
                <tr key={s.id_supplier} className="border-t">
                  <td className="p-3">{s.nama_supplier}</td>
                  <td className="p-3">{s.alamat}</td>
                  <td className="p-3">{s.no_hp}</td>
                  {bisaKelola && (
                    <td className="p-3 space-x-2">
                      <button onClick={() => handleEdit(s)} className="text-teal-700 hover:underline">Edit</button>
                      <button onClick={() => handleDelete(s.id_supplier)} className="text-red-600 hover:underline">Hapus</button>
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