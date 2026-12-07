const express = require('express');
const router = express.Router();
const { authMiddleware, roleMiddleware } = require('../middleware/auth');
const { getProfil, updateProfil } = require('../controllers/warungController');

router.use(authMiddleware);

router.get('/profil', getProfil);
router.put('/profil', roleMiddleware('pemilik'), updateProfil);

module.exports = router;