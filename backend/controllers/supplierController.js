const { Supplier } = require('../models');

exports.getAllSupplier = async (req, res) => {
  try {
    const supplier = await Supplier.findAll({
      where: { id_warung: req.user.id_warung },
      order: [['nama_supplier', 'ASC']],
    });
    res.json(supplier);
  } catch (err) {
    res.status(500).json({ message: 'Gagal mengambil data supplier', error: err.message });
  }
};

exports.createSupplier = async (req, res) => {
  try {
    const { nama_supplier, alamat, no_hp } = req.body;
    if (!nama_supplier) return res.status(400).json({ message: 'Nama supplier wajib diisi' });

    const supplierBaru = await Supplier.create({
      id_warung: req.user.id_warung,
      nama_supplier,
      alamat,
      no_hp,
    });

    res.status(201).json({ message: 'Supplier berhasil ditambahkan', data: supplierBaru });
  } catch (err) {
    res.status(500).json({ message: 'Gagal menambah supplier', error: err.message });
  }
};

exports.updateSupplier = async (req, res) => {
  try {
    const supplier = await Supplier.findOne({
      where: { id_supplier: req.params.id, id_warung: req.user.id_warung },
    });
    if (!supplier) return res.status(404).json({ message: 'Supplier tidak ditemukan' });

    const { nama_supplier, alamat, no_hp } = req.body;
    await supplier.update({
      nama_supplier: nama_supplier ?? supplier.nama_supplier,
      alamat: alamat ?? supplier.alamat,
      no_hp: no_hp ?? supplier.no_hp,
    });

    res.json({ message: 'Supplier berhasil diperbarui', data: supplier });
  } catch (err) {
    res.status(500).json({ message: 'Gagal memperbarui supplier', error: err.message });
  }
};

exports.deleteSupplier = async (req, res) => {
  try {
    const supplier = await Supplier.findOne({
      where: { id_supplier: req.params.id, id_warung: req.user.id_warung },
    });
    if (!supplier) return res.status(404).json({ message: 'Supplier tidak ditemukan' });

    await supplier.destroy();
    res.json({ message: 'Supplier berhasil dihapus' });
  } catch (err) {
    res.status(500).json({ message: 'Gagal menghapus supplier', error: err.message });
  }
};