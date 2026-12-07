import { useEffect, useState } from 'react';
import api from '../api/axios';

async function loadLaporan(currentTab, dari = '', sampai = '') {
  const params = {};
  if (dari) params.dari = dari;
  if (sampai) params.sampai = sampai;

  const endpoint = currentTab === 'stok' ? '/laporan/stok' : `/laporan/${currentTab}`;
  const res = await api.get(endpoint, { params: currentTab === 'stok' ? {} : params });
  return res.data;
}

export default function Laporan() {
  const [tab, setTab] = useState('penjualan');
  const [dari, setDari] = useState('');
  const [sampai, setSampai] = useState('');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  async function fetchLaporan(currentTab) {
    setLoading(true);
    setData(await loadLaporan(currentTab, dari, sampai));
    setLoading(false);
  }

  useEffect(() => {
    let active = true;
    loadLaporan('penjualan').then((resData) => {
      if (active) {
        setData(resData);
        setLoading(false);
      }
    });
    return () => { active = false; };
  }, []);

  function pindahTab(t) {
    setData(null);
    setTab(t);
    fetchLaporan(t);
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-teal-900 mb-6">Laporan</h1>

      <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
        {['penjualan', 'pembelian', 'stok'].map((t) => (
          <button
            key={t}
            onClick={() => pindahTab(t)}
            className={`px-4 py-2 rounded capitalize whitespace-nowrap ${
              tab === t ? 'bg-teal-700 text-white' : 'bg-white border text-gray-600 hover:bg-gray-50'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab !== 'stok' && (
        <div className="flex flex-col sm:flex-row gap-3 mb-6 sm:items-end">
          <div>
            <label className="block text-sm text-gray-500 mb-1">Dari Tanggal</label>
            <input type="date" value={dari} onChange={(e) => setDari(e.target.value)} className="border rounded px-3 py-2 w-full" />
          </div>
          <div>
            <label className="block text-sm text-gray-500 mb-1">Sampai Tanggal</label>
            <input type="date" value={sampai} onChange={(e) => setSampai(e.target.value)} className="border rounded px-3 py-2 w-full" />
          </div>
          <button onClick={() => fetchLaporan(tab)} className="bg-teal-700 text-white px-4 py-2 rounded hover:bg-teal-800">
            Terapkan Filter
          </button>
        </div>
      )}

      {loading || !data ? (
        <p className="text-gray-500">Memuat...</p>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
            {Object.entries(data.ringkasan).map(([key, value]) => (
              <div key={key} className="bg-white p-5 rounded-lg shadow-sm border">
                <p className="text-gray-500 text-sm capitalize">{key.replace(/_/g, ' ')}</p>
                <p className="text-2xl font-bold text-teal-800 mt-1">
                  {typeof value === 'number' && key.includes('total')
                    ? `Rp${value.toLocaleString('id-ID')}`
                    : value}
                </p>
              </div>
            ))}
          </div>

          <div className="bg-white rounded-lg shadow-sm border overflow-x-auto">
            <table className="w-full text-sm min-w-[600px]">
              {tab === 'penjualan' && (
                <>
                  <thead className="bg-gray-50 text-left text-gray-600">
                    <tr><th className="p-3">Tanggal</th><th className="p-3">Kasir</th><th className="p-3">Barang</th><th className="p-3">Total</th></tr>
                  </thead>
                  <tbody>
                    {data.data.map((t) => (
                      <tr key={t.id_penjualan} className="border-t align-top">
                        <td className="p-3">{new Date(t.tanggal).toLocaleDateString('id-ID')}</td>
                        <td className="p-3">{t.User?.nama}</td>
                        <td className="p-3">{t.DetailPenjualans.map((d) => <div key={d.id_detail}>{d.Barang.nama_barang} x{d.jumlah}</div>)}</td>
                        <td className="p-3">Rp{parseFloat(t.total).toLocaleString('id-ID')}</td>
                      </tr>
                    ))}
                    {data.data.length === 0 && (
                      <tr><td colSpan="4" className="p-6 text-center text-gray-400">Tidak ada data</td></tr>
                    )}
                  </tbody>
                </>
              )}

              {tab === 'pembelian' && (
                <>
                  <thead className="bg-gray-50 text-left text-gray-600">
                    <tr><th className="p-3">Tanggal</th><th className="p-3">Supplier</th><th className="p-3">Barang</th><th className="p-3">Total</th></tr>
                  </thead>
                  <tbody>
                    {data.data.map((p) => (
                      <tr key={p.id_pembelian} className="border-t align-top">
                        <td className="p-3">{new Date(p.tanggal).toLocaleDateString('id-ID')}</td>
                        <td className="p-3">{p.Supplier?.nama_supplier}</td>
                        <td className="p-3">{p.DetailPembelians.map((d) => <div key={d.id_detail_pembelian}>{d.Barang.nama_barang} x{d.jumlah}</div>)}</td>
                        <td className="p-3">Rp{parseFloat(p.total).toLocaleString('id-ID')}</td>
                      </tr>
                    ))}
                    {data.data.length === 0 && (
                      <tr><td colSpan="4" className="p-6 text-center text-gray-400">Tidak ada data</td></tr>
                    )}
                  </tbody>
                </>
              )}

              {tab === 'stok' && (
                <>
                  <thead className="bg-gray-50 text-left text-gray-600">
                    <tr><th className="p-3">Barang</th><th className="p-3">Stok</th><th className="p-3">Stok Minimum</th><th className="p-3">Status</th></tr>
                  </thead>
                  <tbody>
                    {data.data.map((b) => (
                      <tr key={b.id_barang} className={`border-t ${b.stok_menipis ? 'bg-red-50' : ''}`}>
                        <td className="p-3">{b.nama_barang}</td>
                        <td className="p-3">{b.stok}</td>
                        <td className="p-3">{b.stok_minimum}</td>
                        <td className="p-3">
                          {b.stok_menipis
                            ? <span className="text-red-600 font-semibold">Menipis</span>
                            : <span className="text-teal-700">Aman</span>}
                        </td>
                      </tr>
                    ))}
                    {data.data.length === 0 && (
                      <tr><td colSpan="4" className="p-6 text-center text-gray-400">Tidak ada data</td></tr>
                    )}
                  </tbody>
                </>
              )}
            </table>
          </div>
        </>
      )}
    </div>
  );
}