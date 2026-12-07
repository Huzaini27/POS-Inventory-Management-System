const express = require('express');
const router = express.Router();
const { authMiddleware, roleMiddleware } = require('../middleware/auth');
const {
  getAllBarang,
  getBarangById,
  createBarang,
  updateBarang,
  deleteBarang,
} = require('../controllers/barangController');

// semua route di bawah ini wajib login
router.use(authMiddleware);

router.get('/', getAllBarang);
router.get('/:id', getBarangById);
router.post('/', roleMiddleware('pemilik', 'admin'), createBarang);
router.put('/:id', roleMiddleware('pemilik', 'admin'), updateBarang);
router.delete('/:id', roleMiddleware('pemilik', 'admin'), deleteBarang);

module.exports = router;