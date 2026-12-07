const express = require('express');
const router = express.Router();
const { authMiddleware, roleMiddleware } = require('../middleware/auth');
const { createPembelian, getRiwayatPembelian } = require('../controllers/pembelianController');

router.use(authMiddleware);

router.post('/', roleMiddleware('pemilik', 'admin'), createPembelian);
router.get('/', getRiwayatPembelian);

module.exports = router;