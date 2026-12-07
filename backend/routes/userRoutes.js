const express = require('express');
const router = express.Router();
const { authMiddleware, roleMiddleware } = require('../middleware/auth');
const { createUser, getAllUser } = require('../controllers/userController');

router.use(authMiddleware);
router.use(roleMiddleware('pemilik')); // hanya pemilik yang boleh kelola akun

router.post('/', createUser);
router.get('/', getAllUser);

module.exports = router;