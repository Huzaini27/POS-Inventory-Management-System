import { useEffect, useState } from 'react';
import api from '../api/axios';

function loadPembelianData() {
  return Promise.all([
    api.get('/pembelian'),
    api.get('/barang'),
    api.get('/supplier'),
  ]);
}

export default function Pembelian() {
  const [riwayat, setRiwayat] = useState([]);
  const [barangList, setBarangList] = useState([]);
  const [supplierList, setSupplierList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState('');

  const [idSupplier, setIdSupplier] = useState('');
  const [items, setItems] = useState([{ id_barang: '', jumlah: '', harga_beli: '' }]);

  async function fetchData() {
    setLoading(true);
    const [resRiwayat, resBarang, resSupplier] = await loadPembelianData();
    setRiwayat(resRiwayat.data);
    setBarangList(resBarang.data);
    setSupplierList(resSupplier.data);
    setLoading(false);
  }

  useEffect(() => {
    let active = true;
    loadPembelianData().then(([resRiwayat, resBarang, resSupplier]) => {
      if (active) {
        setRiwayat(resRiwayat.data);
        setBarangList(resBarang.data);
        setSupplierList(resSupplier.data);
        setLoading(false);
      }
    });
    return () => { active = false; };
  }, []);

  function resetForm() {
    setIdSupplier('');
    setItems([{ id_barang: '', jumlah: '', harga_beli: '' }]);
    setShowForm(false);
    setError('');
  }

  function updateItem(index, field, value) {
    const newItems = [...items];
    newItems[index][field] = value;
    setItems(newItems);
  }

  function tambahBarisItem() {
    setItems([...items, { id_barang: '', jumlah: '', harga_beli: '' }]);
  }

  function hapusBarisItem(index) {
    setItems(items.filter((_, i) => i !== index));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!idSupplier) {
      setError('Pilih supplier terlebih dahulu');
      return;
    }

    const itemsValid = items.filter((i) => i.id_barang && i.jumlah);
    if (itemsValid.length === 0) {
      setError('Tambahkan minimal satu barang');
      return;
    }

    try {
      await api.post('/pembelian', {
        id_supplier: idSupplier,
        items: itemsValid.map((i) => ({
          id_barang: parseInt(i.id_barang),
          jumlah: parseInt(i.jumlah),
          harga_beli: i.harga_beli ? parseFloat(i.harga_beli) : undefined,
        })),
      });
      resetForm();
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal mencatat pembelian');
    }
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 mb-6">
        <h1 className="text-2xl font-bold text-teal-900">Pembelian / Restock</h1>
        <button
          onClick={() => { resetForm(); setShowForm(true); }}
          className="bg-teal-700 text-white px-4 py-2 rounded hover:bg-teal-800"
        >
          + Catat Pembelian
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white p-5 rounded-lg shadow-sm border mb-6">
          {error && <div className="bg-red-50 text-red-600 text-sm p-2 rounded mb-3">{error}</div>}

          <label className="block text-sm text-gray-500 mb-1">Supplier</label>
          <select
            value={idSupplier}
            onChange={(e) => setIdSupplier(e.target.value)}
            className="w-full border rounded px-3 py-2 mb-4"
          >
            <option value="">-- Pilih Supplier --</option>
            {supplierList.map((s) => (
              <option key={s.id_supplier} value={s.id_supplier}>{s.nama_supplier}</option>
            ))}
          </select>

          <label className="block text-sm text-gray-500 mb-1">Barang</label>
          {items.map((item, index) => (
            <div key={index} className="grid grid-cols-1 sm:grid-cols-4 gap-2 mb-2">
              <select
                value={item.id_barang}
                onChange={(e) => updateItem(index, 'id_barang', e.target.value)}
                className="border rounded px-3 py-2 col-span-1 sm:col-span-2"
              >
                <option value="">-- Pilih Barang --</option>
                {barangList.map((b) => (
                  <option key={b.id_barang} value={b.id_barang}>{b.nama_barang} (stok: {b.stok})</option>
                ))}
              </select>
              <input
                type="number" placeholder="Jumlah" value={item.jumlah}
                onChange={(e) => updateItem(index, 'jumlah', e.target.value)}
                className="border rounded px-3 py-2"
              />
              <div className="flex gap-1">
                <input
                  type="number" placeholder="Harga beli (opsional)" value={item.harga_beli}
                  onChange={(e) => updateItem(index, 'harga_beli', e.target.value)}
                  className="border rounded px-3 py-2 flex-1"
                />
                {items.length > 1 && (
                  <button type="button" onClick={() => hapusBarisItem(index)} className="text-red-600 px-2">✕</button>
                )}
              </div>
            </div>
          ))}
          <button type="button" onClick={tambahBarisItem} className="text-teal-700 text-sm hover:underline mb-4">
            + Tambah baris barang
          </button>

          <div className="flex gap-2">
            <button type="submit" className="bg-teal-700 text-white px-4 py-2 rounded hover:bg-teal-800">
              Simpan Pembelian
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
                <th className="p-3">Tanggal</th>
                <th className="p-3">Supplier</th>
                <th className="p-3">Barang</th>
                <th className="p-3">Total</th>
              </tr>
            </thead>
            <tbody>
              {riwayat.map((p) => (
                <tr key={p.id_pembelian} className="border-t align-top">
                  <td className="p-3">{new Date(p.tanggal).toLocaleDateString('id-ID')}</td>
                  <td className="p-3">{p.Supplier?.nama_supplier}</td>
                  <td className="p-3">
                    {p.DetailPembelians.map((d) => (
                      <div key={d.id_detail_pembelian}>{d.Barang.nama_barang} x{d.jumlah}</div>
                    ))}
                  </td>
                  <td className="p-3">Rp{parseFloat(p.total).toLocaleString('id-ID')}</td>
                </tr>
              ))}
              {riwayat.length === 0 && (
                <tr><td colSpan="4" className="p-6 text-center text-gray-400">Belum ada riwayat pembelian</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}