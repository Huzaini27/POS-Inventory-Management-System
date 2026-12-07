const express = require('express');
const router = express.Router();
const { authMiddleware, roleMiddleware } = require('../middleware/auth');
const {
  getAllSupplier,
  createSupplier,
  updateSupplier,
  deleteSupplier,
} = require('../controllers/supplierController');

router.use(authMiddleware);

router.get('/', getAllSupplier);
router.post('/', roleMiddleware('pemilik', 'admin'), createSupplier);
router.put('/:id', roleMiddleware('pemilik', 'admin'), updateSupplier);
router.delete('/:id', roleMiddleware('pemilik', 'admin'), deleteSupplier);

module.exports = router;