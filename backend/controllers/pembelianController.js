const { sequelize, Pembelian, DetailPembelian, Barang, Supplier } = require('../models');

// POST /api/pembelian - restock barang dari supplier
exports.createPembelian = async (req, res) => {
  const { id_supplier, items } = req.body;
  // items = [{ id_barang: 1, jumlah: 10, harga_beli: 65000 }]

  if (!id_supplier) {
    return res.status(400).json({ message: 'Supplier wajib dipilih' });
  }
  if (!items || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ message: 'Daftar barang tidak boleh kosong' });
  }

  const t = await sequelize.transaction();
  try {
    const supplier = await Supplier.findOne({
      where: { id_supplier, id_warung: req.user.id_warung },
      transaction: t,
    });
    if (!supplier) {
      await t.rollback();
      return res.status(404).json({ message: 'Supplier tidak ditemukan' });
    }

    let total = 0;
    const detailItems = [];

    for (const item of items) {
      const barang = await Barang.findOne({
        where: { id_barang: item.id_barang, id_warung: req.user.id_warung },
        transaction: t,
        lock: t.LOCK.UPDATE,
      });

      if (!barang) {
        await t.rollback();
        return res.status(404).json({ message: `Barang dengan id ${item.id_barang} tidak ditemukan` });
      }

      const hargaBeli = item.harga_beli || barang.harga_beli;
      const subtotal = parseFloat(hargaBeli) * item.jumlah;
      total += subtotal;

      detailItems.push({
        id_barang: barang.id_barang,
        nama_barang: barang.nama_barang,
        jumlah: item.jumlah,
        harga_beli: hargaBeli,
        subtotal,
        barangInstance: barang,
      });
    }

    const pembelian = await Pembelian.create({
      id_warung: req.user.id_warung,
      id_supplier,
      total,
    }, { transaction: t });

    for (const d of detailItems) {
      await DetailPembelian.create({
        id_pembelian: pembelian.id_pembelian,
        id_barang: d.id_barang,
        jumlah: d.jumlah,
        harga_beli: d.harga_beli,
        subtotal: d.subtotal,
      }, { transaction: t });

      // stok BERTAMBAH — kebalikan dari transaksi penjualan
      await d.barangInstance.update(
        { stok: d.barangInstance.stok + d.jumlah },
        { transaction: t }
      );
    }

    await t.commit();

    res.status(201).json({
      message: 'Pembelian berhasil dicatat, stok bertambah',
      data: {
        id_pembelian: pembelian.id_pembelian,
        supplier: supplier.nama_supplier,
        items: detailItems.map(({ barangInstance, ...rest }) => rest),
        total,
      },
    });
  } catch (err) {
    await t.rollback();
    res.status(500).json({ message: 'Gagal mencatat pembelian', error: err.message });
  }
};

// GET /api/pembelian - riwayat pembelian
exports.getRiwayatPembelian = async (req, res) => {
  try {
    const pembelian = await Pembelian.findAll({
      where: { id_warung: req.user.id_warung },
      include: [
        { model: Supplier, attributes: ['nama_supplier'] },
        { model: DetailPembelian, include: [Barang] },
      ],
      order: [['tanggal', 'DESC']],
    });
    res.json(pembelian);
  } catch (err) {
    res.status(500).json({ message: 'Gagal mengambil riwayat pembelian', error: err.message });
  }
};