import { useEffect, useState } from 'react';
import api from '../api/axios';

const loadBarang = () => api.get('/barang').then((res) => res.data);

export default function POSKasir() {
  const [barangList, setBarangList] = useState([]);
  const [search, setSearch] = useState('');
  const [keranjang, setKeranjang] = useState([]);
  const [uangBayar, setUangBayar] = useState('');
  const [struk, setStruk] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function fetchBarang() {
    setBarangList(await loadBarang());
  }

  useEffect(() => {
    let active = true;
    loadBarang().then((data) => {
      if (active) setBarangList(data);
    });
    return () => { active = false; };
  }, []);

  const hasilPencarian = barangList.filter((b) =>
    b.nama_barang.toLowerCase().includes(search.toLowerCase()) ||
    b.kode_barang.toLowerCase().includes(search.toLowerCase())
  );

  function tambahKeKeranjang(barang) {
    setError('');
    const sudahAda = keranjang.find((item) => item.id_barang === barang.id_barang);

    if (sudahAda) {
      if (sudahAda.jumlah + 1 > barang.stok) {
        setError(`Stok ${barang.nama_barang} tidak cukup (sisa: ${barang.stok})`);
        return;
      }
      setKeranjang(keranjang.map((item) =>
        item.id_barang === barang.id_barang ? { ...item, jumlah: item.jumlah + 1 } : item
      ));
    } else {
      if (barang.stok < 1) {
        setError(`Stok ${barang.nama_barang} habis`);
        return;
      }
      setKeranjang([...keranjang, {
        id_barang: barang.id_barang,
        nama_barang: barang.nama_barang,
        harga_jual: parseFloat(barang.harga_jual),
        stokTersedia: barang.stok,
        jumlah: 1,
      }]);
    }
  }

  function ubahJumlah(id_barang, jumlahBaru) {
    setError('');
    const item = keranjang.find((i) => i.id_barang === id_barang);
    if (jumlahBaru > item.stokTersedia) {
      setError(`Stok ${item.nama_barang} tidak cukup (sisa: ${item.stokTersedia})`);
      return;
    }
    if (jumlahBaru < 1) {
      hapusDariKeranjang(id_barang);
      return;
    }
    setKeranjang(keranjang.map((i) => (i.id_barang === id_barang ? { ...i, jumlah: jumlahBaru } : i)));
  }

  function hapusDariKeranjang(id_barang) {
    setKeranjang(keranjang.filter((i) => i.id_barang !== id_barang));
  }

  const total = keranjang.reduce((sum, item) => sum + item.harga_jual * item.jumlah, 0);
  const bayar = parseFloat(uangBayar) || 0;
  const kembalian = bayar - total;

  async function handleBayar() {
    setError('');
    if (keranjang.length === 0) {
      setError('Keranjang masih kosong');
      return;
    }
    if (bayar < total) {
      setError('Uang bayar kurang dari total belanja');
      return;
    }

    setLoading(true);
    try {
      const res = await api.post('/penjualan', {
        items: keranjang.map((item) => ({ id_barang: item.id_barang, jumlah: item.jumlah })),
        uang_bayar: bayar,
      });
      setStruk(res.data.struk);
      setKeranjang([]);
      setUangBayar('');
      fetchBarang();
    } catch (err) {
      setError(err.response?.data?.message || 'Transaksi gagal');
    } finally {
      setLoading(false);
    }
  }

  function transaksiBaru() {
    setStruk(null);
  }

  if (struk) {
    return (
      <div className="max-w-md mx-auto bg-white rounded-lg shadow-sm border p-6">
        <h2 className="text-xl font-bold text-teal-900 mb-1">Transaksi Berhasil</h2>
        <p className="text-sm text-gray-500 mb-4">
          #{struk.id_penjualan} — {new Date(struk.tanggal).toLocaleString('id-ID')}
        </p>
        <div className="border-t border-b py-3 space-y-1">
          {struk.items.map((item) => (
            <div key={item.id_barang} className="flex justify-between text-sm">
              <span>{item.nama_barang} x{item.jumlah}</span>
              <span>Rp{item.subtotal.toLocaleString('id-ID')}</span>
            </div>
          ))}
        </div>
        <div className="pt-3 space-y-1">
          <div className="flex justify-between font-semibold">
            <span>Total</span><span>Rp{struk.total.toLocaleString('id-ID')}</span>
          </div>
          <div className="flex justify-between text-sm text-gray-600">
            <span>Bayar</span><span>Rp{struk.bayar.toLocaleString('id-ID')}</span>
          </div>
          <div className="flex justify-between text-sm text-gray-600">
            <span>Kembalian</span><span>Rp{struk.kembalian.toLocaleString('id-ID')}</span>
          </div>
        </div>
        <button onClick={transaksiBaru} className="w-full mt-5 bg-teal-700 text-white py-2 rounded hover:bg-teal-800">
          Transaksi Baru
        </button>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-teal-900 mb-1">POS Kasir</h1>
      <p className="text-sm text-gray-500 mb-6">Cari barang, masukkan ke keranjang, lalu proses pembayaran.</p>

      {error && <div className="bg-red-50 text-red-600 text-sm p-3 rounded mb-4">{error}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Kolom kanan (di kode): ringkasan & bayar — ditaruh DULUAN di mobile */}
        <div className="bg-white rounded-lg shadow-sm border p-5 h-fit order-1 lg:order-2">
          <h3 className="font-semibold text-teal-900 mb-4">Ringkasan</h3>
          <div className="flex justify-between mb-2">
            <span className="text-gray-500">Total</span>
            <span className="font-bold text-lg">Rp{total.toLocaleString('id-ID')}</span>
          </div>

          <label className="block text-sm text-gray-500 mt-4 mb-1">Uang Bayar</label>
          <input
            type="number"
            value={uangBayar}
            onChange={(e) => setUangBayar(e.target.value)}
            className="w-full border rounded px-3 py-2 mb-3"
            placeholder="0"
          />

          <div className="flex justify-between mb-4">
            <span className="text-gray-500">Kembalian</span>
            <span className={`font-bold ${kembalian < 0 ? 'text-red-600' : 'text-teal-800'}`}>
              Rp{(kembalian > 0 ? kembalian : 0).toLocaleString('id-ID')}
            </span>
          </div>

          <button
            onClick={handleBayar}
            disabled={loading}
            className="w-full bg-teal-700 text-white py-2 rounded hover:bg-teal-800 disabled:opacity-50"
          >
            {loading ? 'Memproses...' : 'Bayar & Cetak Struk'}
          </button>
        </div>

        {/* Kolom kiri (di kode): cari & keranjang — ditaruh KEDUA di mobile */}
        <div className="lg:col-span-2 order-2 lg:order-1">
          <input
            type="text"
            placeholder="Cari / scan barang..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full border rounded px-3 py-2 mb-4"
          />

          {search && (
            <div className="bg-white border rounded-lg mb-4 max-h-52 overflow-y-auto">
              {hasilPencarian.map((b) => (
                <button
                  key={b.id_barang}
                  onClick={() => { tambahKeKeranjang(b); setSearch(''); }}
                  className="w-full text-left px-4 py-2 hover:bg-teal-50 flex justify-between border-b last:border-0"
                >
                  <span>{b.nama_barang} <span className="text-gray-400 text-xs">({b.stok} tersedia)</span></span>
                  <span className="text-teal-700">Rp{parseFloat(b.harga_jual).toLocaleString('id-ID')}</span>
                </button>
              ))}
              {hasilPencarian.length === 0 && (
                <p className="px-4 py-3 text-sm text-gray-400">Barang tidak ditemukan</p>
              )}
            </div>
          )}

          <div className="bg-white rounded-lg shadow-sm border overflow-x-auto">
            <table className="w-full text-sm min-w-[500px]">
              <thead className="bg-gray-50 text-left text-gray-600">
                <tr>
                  <th className="p-3">Barang</th>
                  <th className="p-3">Qty</th>
                  <th className="p-3">Harga</th>
                  <th className="p-3">Subtotal</th>
                  <th className="p-3"></th>
                </tr>
              </thead>
              <tbody>
                {keranjang.map((item) => (
                  <tr key={item.id_barang} className="border-t">
                    <td className="p-3">{item.nama_barang}</td>
                    <td className="p-3">
                      <input
                        type="number"
                        min="1"
                        value={item.jumlah}
                        onChange={(e) => ubahJumlah(item.id_barang, parseInt(e.target.value) || 0)}
                        className="w-16 border rounded px-2 py-1"
                      />
                    </td>
                    <td className="p-3">Rp{item.harga_jual.toLocaleString('id-ID')}</td>
                    <td className="p-3">Rp{(item.harga_jual * item.jumlah).toLocaleString('id-ID')}</td>
                    <td className="p-3">
                      <button onClick={() => hapusDariKeranjang(item.id_barang)} className="text-red-600 hover:underline">
                        Hapus
                      </button>
                    </td>
                  </tr>
                ))}
                {keranjang.length === 0 && (
                  <tr><td colSpan="5" className="p-6 text-center text-gray-400">Keranjang masih kosong</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}