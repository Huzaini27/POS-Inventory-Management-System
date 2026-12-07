const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/auth');
const { createPenjualan, getRiwayatPenjualan } = require('../controllers/transaksiController');

router.use(authMiddleware);

router.post('/', createPenjualan);
router.get('/', getRiwayatPenjualan);

module.exports = router;