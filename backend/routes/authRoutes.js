const express = require('express');
const router = express.Router();
const { daftarWarung, login } = require('../controllers/authController');

router.post('/daftar-warung', daftarWarung);
router.post('/login', login);

module.exports = router;