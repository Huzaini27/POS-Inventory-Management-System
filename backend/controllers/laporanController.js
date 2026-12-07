const { Op } = require('sequelize');
const { TransaksiPenjualan, DetailPenjualan, Pembelian, DetailPembelian, Barang, Supplier, User } = require('../models');

function buatFilterTanggal(req) {
  const { dari, sampai } = req.query;
  const where = { id_warung: req.user.id_warung };

  if (dari && sampai) {
    where.tanggal = { [Op.between]: [new Date(dari), new Date(`${sampai} 23:59:59`)] };
  } else if (dari) {
    where.tanggal = { [Op.gte]: new Date(dari) };
  } else if (sampai) {
    where.tanggal = { [Op.lte]: new Date(`${sampai} 23:59:59`) };
  }

  return where;
}

exports.laporanPenjualan = async (req, res) => {
  try {
    const where = buatFilterTanggal(req);
    const transaksi = await TransaksiPenjualan.findAll({
      where,
      include: [
        { model: DetailPenjualan, include: [Barang] },
        { model: User, attributes: ['nama'] },
      ],
      order: [['tanggal', 'DESC']],
    });

    const totalPenjualan = transaksi.reduce((sum, t) => sum + parseFloat(t.total), 0);

    res.json({
      ringkasan: { total_penjualan: totalPenjualan, jumlah_transaksi: transaksi.length },
      data: transaksi,
    });
  } catch (err) {
    res.status(500).json({ message: 'Gagal mengambil laporan penjualan', error: err.message });
  }
};

exports.laporanPembelian = async (req, res) => {
  try {
    const where = buatFilterTanggal(req);
    const pembelian = await Pembelian.findAll({
      where,
      include: [
        { model: DetailPembelian, include: [Barang] },
        { model: Supplier, attributes: ['nama_supplier'] },
      ],
      order: [['tanggal', 'DESC']],
    });

    const totalPembelian = pembelian.reduce((sum, p) => sum + parseFloat(p.total), 0);

    res.json({
      ringkasan: { total_pembelian: totalPembelian, jumlah_pembelian: pembelian.length },
      data: pembelian,
    });
  } catch (err) {
    res.status(500).json({ message: 'Gagal mengambil laporan pembelian', error: err.message });
  }
};

exports.laporanStok = async (req, res) => {
  try {
    const barang = await Barang.findAll({
      where: { id_warung: req.user.id_warung },
      order: [['nama_barang', 'ASC']],
    });

    const hasil = barang.map((b) => ({
      ...b.toJSON(),
      stok_menipis: b.stok <= b.stok_minimum,
    }));

    const barangMenipis = hasil.filter((b) => b.stok_menipis);

    res.json({
      ringkasan: { total_jenis_barang: hasil.length, jumlah_stok_menipis: barangMenipis.length },
      data: hasil,
    });
  } catch (err) {
    res.status(500).json({ message: 'Gagal mengambil laporan stok', error: err.message });
  }
};