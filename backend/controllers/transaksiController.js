const { sequelize, TransaksiPenjualan, DetailPenjualan, Barang } = require('../models');

// POST /api/penjualan - proses transaksi kasir
exports.createPenjualan = async (req, res) => {
  const { items, uang_bayar } = req.body;
  // items = [{ id_barang: 1, jumlah: 2 }, { id_barang: 3, jumlah: 5 }]
  

  if (!items || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ message: 'Keranjang belanja tidak boleh kosong' });
  }
  if (uang_bayar === undefined || uang_bayar === null) {
    return res.status(400).json({ message: 'Uang bayar wajib diisi' });
  }

  const t = await sequelize.transaction();
  try {
    let total = 0;
    const detailItems = [];

    // Langkah 1: cek stok & hitung subtotal tiap barang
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

      if (barang.stok < item.jumlah) {
        await t.rollback();
        return res.status(400).json({
          message: `Stok tidak cukup untuk ${barang.nama_barang} (sisa: ${barang.stok})`,
        });
      }

      const subtotal = parseFloat(barang.harga_jual) * item.jumlah;
      total += subtotal;

      detailItems.push({
        id_barang: barang.id_barang,
        nama_barang: barang.nama_barang,
        jumlah: item.jumlah,
        harga: barang.harga_jual,
        subtotal,
        barangInstance: barang,
      });
    }

    // Langkah 2: cek uang cukup
    if (parseFloat(uang_bayar) < total) {
      await t.rollback();
      return res.status(400).json({ message: 'Uang yang dibayarkan kurang', total });
    }

    const kembalian = parseFloat(uang_bayar) - total;

    // Langkah 3: simpan header transaksi
    const penjualan = await TransaksiPenjualan.create({
      id_warung: req.user.id_warung,
      id_user: req.user.id_user,
      total,
      bayar: uang_bayar,
      kembalian,
    }, { transaction: t });

    // Langkah 4: simpan detail & kurangi stok, per item
    for (const d of detailItems) {
      await DetailPenjualan.create({
        id_penjualan: penjualan.id_penjualan,
        id_barang: d.id_barang,
        jumlah: d.jumlah,
        harga: d.harga,
        subtotal: d.subtotal,
      }, { transaction: t });

      await d.barangInstance.update(
        { stok: d.barangInstance.stok - d.jumlah },
        { transaction: t }
      );
    }

    await t.commit();

    // Langkah 5: kirim data struk
    res.status(201).json({
      message: 'Transaksi berhasil',
      struk: {
        id_penjualan: penjualan.id_penjualan,
        tanggal: penjualan.tanggal,
        items: detailItems.map(({ barangInstance, ...rest }) => rest),
        total,
        bayar: uang_bayar,
        kembalian,
      },
    });
  } catch (err) {
    await t.rollback();
    res.status(500).json({ message: 'Gagal memproses transaksi', error: err.message });
  }
};

// GET /api/penjualan - riwayat transaksi (dipakai nanti juga di Laporan)
exports.getRiwayatPenjualan = async (req, res) => {
  try {
    const penjualan = await TransaksiPenjualan.findAll({
      where: { id_warung: req.user.id_warung },
      include: [{ model: DetailPenjualan, include: [Barang] }],
      order: [['tanggal', 'DESC']],
    });
    res.json(penjualan);
  } catch (err) {
    res.status(500).json({ message: 'Gagal mengambil riwayat penjualan', error: err.message });
  }
};