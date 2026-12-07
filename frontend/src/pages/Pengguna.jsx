import { useEffect, useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/useAuth';

const loadUsers = () => api.get('/user').then((res) => res.data);

export default function Pengguna() {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ nama: '', username: '', password: '', role: 'kasir' });

  const isPemilik = user?.role === 'pemilik';

  async function fetchUsers() {
    setLoading(true);
    setUsers(await loadUsers());
    setLoading(false);
  }

  useEffect(() => {
    let active = true;
    loadUsers().then((data) => {
      if (active) {
        setUsers(data);
        setLoading(false);
      }
    });
    return () => { active = false; };
  }, []);

  function resetForm() {
    setForm({ nama: '', username: '', password: '', role: 'kasir' });
    setShowForm(false);
    setError('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    try {
      await api.post('/user', form);
      resetForm();
      fetchUsers();
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal menambah pengguna');
    }
  }

  if (!isPemilik) {
    return (
      <div className="bg-white p-6 rounded-lg shadow-sm border text-gray-500">
        Halaman ini hanya bisa diakses oleh pemilik warung.
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 mb-6">
        <h1 className="text-2xl font-bold text-teal-900">Kelola Pengguna</h1>
        <button
          onClick={() => { resetForm(); setShowForm(true); }}
          className="bg-teal-700 text-white px-4 py-2 rounded hover:bg-teal-800"
        >
          + Tambah Pengguna
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white p-5 rounded-lg shadow-sm border mb-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
          {error && <div className="col-span-1 sm:col-span-2 bg-red-50 text-red-600 text-sm p-2 rounded">{error}</div>}
          <input placeholder="Nama" value={form.nama}
            onChange={(e) => setForm({ ...form, nama: e.target.value })}
            className="border rounded px-3 py-2" required />
          <input placeholder="Username" value={form.username}
            onChange={(e) => setForm({ ...form, username: e.target.value })}
            className="border rounded px-3 py-2" required />
          <input type="password" placeholder="Password" value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            className="border rounded px-3 py-2" required />
          <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}
            className="border rounded px-3 py-2">
            <option value="kasir">Kasir</option>
            <option value="admin">Admin</option>
          </select>
          <div className="col-span-1 sm:col-span-2 flex gap-2">
            <button type="submit" className="bg-teal-700 text-white px-4 py-2 rounded hover:bg-teal-800">
              Tambah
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
          <table className="w-full text-sm min-w-[400px]">
            <thead className="bg-gray-50 text-left text-gray-600">
              <tr>
                <th className="p-3">Nama</th>
                <th className="p-3">Username</th>
                <th className="p-3">Role</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id_user} className="border-t">
                  <td className="p-3">{u.nama}</td>
                  <td className="p-3">{u.username}</td>
                  <td className="p-3 capitalize">
                    <span className={`px-2 py-1 rounded text-xs ${
                      u.role === 'pemilik' ? 'bg-teal-100 text-teal-800' :
                      u.role === 'admin' ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-700'
                    }`}>
                      {u.role}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}