import { useEffect, useState } from 'react';
import api from '../api/axios';

export default function Dashboard() {
  const [ringkasanPenjualan, setRingkasanPenjualan] = useState(null);
  const [ringkasanStok, setRingkasanStok] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function fetchData() {
      try {
        const [resPenjualan, resStok] = await Promise.all([
          api.get('/laporan/penjualan'),
          api.get('/laporan/stok'),
        ]);
        setRingkasanPenjualan(resPenjualan.data.ringkasan);
        setRingkasanStok(resStok.data.ringkasan);
      } catch (err) {
        setError('Gagal memuat data dashboard');
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  if (loading) return <p className="text-gray-500">Memuat data...</p>;
  if (error) return <p className="text-red-600">{error}</p>;

  return (
    <div>
      <h1 className="text-2xl font-bold text-teal-900 mb-6">Dashboard</h1>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-lg shadow-sm border">
          <p className="text-gray-500 text-sm">Total Penjualan</p>
          <p className="text-2xl font-bold text-teal-800 mt-1">
            Rp{ringkasanPenjualan?.total_penjualan?.toLocaleString('id-ID') || 0}
          </p>
        </div>

        <div className="bg-white p-5 rounded-lg shadow-sm border">
          <p className="text-gray-500 text-sm">Jumlah Transaksi</p>
          <p className="text-2xl font-bold text-teal-800 mt-1">
            {ringkasanPenjualan?.jumlah_transaksi || 0}
          </p>
        </div>

        <div className={`p-5 rounded-lg shadow-sm border ${
          ringkasanStok?.jumlah_stok_menipis > 0 ? 'bg-red-50 border-red-200' : 'bg-white'
        }`}>
          <p className="text-gray-500 text-sm">Stok Menipis</p>
          <p className={`text-2xl font-bold mt-1 ${
            ringkasanStok?.jumlah_stok_menipis > 0 ? 'text-red-600' : 'text-teal-800'
          }`}>
            {ringkasanStok?.jumlah_stok_menipis || 0} barang
          </p>
        </div>
      </div>
    </div>
  );
}