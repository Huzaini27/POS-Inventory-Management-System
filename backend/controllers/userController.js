const bcrypt = require('bcrypt');
const { User } = require('../models');

// POST /api/user - pemilik menambah akun admin/kasir baru
exports.createUser = async (req, res) => {
  try {
    const { nama, username, password, role } = req.body;

    if (!nama || !username || !password || !role) {
      return res.status(400).json({ message: 'Semua field wajib diisi' });
    }
    if (!['admin', 'kasir'].includes(role)) {
      return res.status(400).json({ message: 'Role harus admin atau kasir' });
    }

    const userAda = await User.findOne({ where: { username } });
    if (userAda) {
      return res.status(400).json({ message: 'Username sudah digunakan' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const userBaru = await User.create({
      id_warung: req.user.id_warung,
      nama, username, password: hashedPassword, role,
    });

    res.status(201).json({
      message: 'Akun berhasil ditambahkan',
      data: { id_user: userBaru.id_user, nama, username, role },
    });
  } catch (err) {
    res.status(500).json({ message: 'Gagal menambah akun', error: err.message });
  }
};

// GET /api/user - lihat semua kasir/admin di warung ini
exports.getAllUser = async (req, res) => {
  try {
    const users = await User.findAll({
      where: { id_warung: req.user.id_warung },
      attributes: ['id_user', 'nama', 'username', 'role'], // password tidak pernah dikirim
    });
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: 'Gagal mengambil data pengguna', error: err.message });
  }
};