const express = require('express');
const router = express.Router();
const { authMiddleware, roleMiddleware } = require('../middleware/auth');
const { laporanPenjualan, laporanPembelian, laporanStok } = require('../controllers/laporanController');

router.use(authMiddleware);
router.use(roleMiddleware('pemilik', 'admin'));

router.get('/penjualan', laporanPenjualan);
router.get('/pembelian', laporanPembelian);
router.get('/stok', laporanStok);

module.exports = router;