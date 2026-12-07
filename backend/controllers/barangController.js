const { Barang, Kategori } = require('../models');
const { Op } = require('sequelize');

// GET /api/barang - ambil semua barang milik warung yang login, bisa dicari
exports.getAllBarang = async (req, res) => {
  try {
    const { search } = req.query;
    const where = { id_warung: req.user.id_warung };

    if (search) {
      where[Op.or] = [
        { nama_barang: { [Op.like]: `%${search}%` } },
        { kode_barang: { [Op.like]: `%${search}%` } },
      ];
    }

    const barang = await Barang.findAll({
      where,
      include: [{ model: Kategori, attributes: ['nama_kategori'] }],
      order: [['nama_barang', 'ASC']],
    });

    // tandai barang yang stoknya menipis (kebutuhan fungsional #17)
    const hasil = barang.map((b) => ({
      ...b.toJSON(),
      stok_menipis: b.stok <= b.stok_minimum,
    }));

    res.json(hasil);
  } catch (err) {
    res.status(500).json({ message: 'Gagal mengambil data barang', error: err.message });
  }
};

// GET /api/barang/:id
exports.getBarangById = async (req, res) => {
  try {
    const barang = await Barang.findOne({
      where: { id_barang: req.params.id, id_warung: req.user.id_warung },
      include: [{ model: Kategori, attributes: ['nama_kategori'] }],
    });

    if (!barang) return res.status(404).json({ message: 'Barang tidak ditemukan' });
    res.json(barang);
  } catch (err) {
    res.status(500).json({ message: 'Gagal mengambil data barang', error: err.message });
  }
};

// POST /api/barang
exports.createBarang = async (req, res) => {
  try {
    const { kode_barang, nama_barang, id_kategori, stok, stok_minimum, harga_beli, harga_jual } = req.body;

    if (!kode_barang || !nama_barang) {
      return res.status(400).json({ message: 'Kode barang dan nama barang wajib diisi' });
    }

    // cek kode_barang tidak boleh duplikat, tapi hanya dalam warung yang sama
    const barangAda = await Barang.findOne({
      where: { kode_barang, id_warung: req.user.id_warung },
    });
    if (barangAda) {
      return res.status(400).json({ message: 'Kode barang sudah digunakan di warung ini' });
    }

    const barangBaru = await Barang.create({
      id_warung: req.user.id_warung,
      kode_barang,
      nama_barang,
      id_kategori: id_kategori || null,
      stok: stok || 0,
      stok_minimum: stok_minimum || 5,
      harga_beli: harga_beli || 0,
      harga_jual: harga_jual || 0,
    });

    res.status(201).json({ message: 'Barang berhasil ditambahkan', data: barangBaru });
  } catch (err) {
    res.status(500).json({ message: 'Gagal menambah barang', error: err.message });
  }
};

// PUT /api/barang/:id
exports.updateBarang = async (req, res) => {
  try {
    const barang = await Barang.findOne({
      where: { id_barang: req.params.id, id_warung: req.user.id_warung },
    });

    if (!barang) return res.status(404).json({ message: 'Barang tidak ditemukan' });

    const { nama_barang, id_kategori, stok, stok_minimum, harga_beli, harga_jual } = req.body;

    await barang.update({
      nama_barang: nama_barang ?? barang.nama_barang,
      id_kategori: id_kategori ?? barang.id_kategori,
      stok: stok ?? barang.stok,
      stok_minimum: stok_minimum ?? barang.stok_minimum,
      harga_beli: harga_beli ?? barang.harga_beli,
      harga_jual: harga_jual ?? barang.harga_jual,
    });

    res.json({ message: 'Barang berhasil diperbarui', data: barang });
  } catch (err) {
    res.status(500).json({ message: 'Gagal memperbarui barang', error: err.message });
  }
};

// DELETE /api/barang/:id
exports.deleteBarang = async (req, res) => {
  try {
    const barang = await Barang.findOne({
      where: { id_barang: req.params.id, id_warung: req.user.id_warung },
    });

    if (!barang) return res.status(404).json({ message: 'Barang tidak ditemukan' });

    await barang.destroy();
    res.json({ message: 'Barang berhasil dihapus' });
  } catch (err) {
    res.status(500).json({ message: 'Gagal menghapus barang', error: err.message });
  }
};