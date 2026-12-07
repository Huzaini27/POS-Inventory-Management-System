const express = require('express');
const router = express.Router();
const { authMiddleware, roleMiddleware } = require('../middleware/auth');
const { getAllKategori, createKategori, updateKategori, deleteKategori } = require('../controllers/kategoriController');

router.use(authMiddleware);
router.get('/', getAllKategori);
router.post('/', roleMiddleware('pemilik', 'admin'), createKategori);
router.put('/:id', roleMiddleware('pemilik', 'admin'), updateKategori);
router.delete('/:id', roleMiddleware('pemilik', 'admin'), deleteKategori);

module.exports = router;