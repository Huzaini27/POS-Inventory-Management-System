const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { sequelize, Warung, User } = require('../models');

exports.daftarWarung = async (req, res) => {
  const { nama_pemilik, username, password, nama_warung, alamat, no_hp } = req.body;

  if (!nama_pemilik || !username || !password || !nama_warung) {
    return res.status(400).json({ message: 'Data belum lengkap' });
  }

  const t = await sequelize.transaction();
  try {
    const userAda = await User.findOne({ where: { username } });
    if (userAda) {
      await t.rollback();
      return res.status(400).json({ message: 'Username sudah terdaftar' });
    }

    const warungAda = await Warung.findOne({ where: { nama_warung } });
    if (warungAda) {
      await t.rollback();
      return res.status(400).json({ message: 'Nama warung sudah terdaftar' });
    }

    const warung = await Warung.create(
      { nama_warung, alamat, no_hp },
      { transaction: t }
    );

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create(
      {
        id_warung: warung.id_warung,
        nama: nama_pemilik,
        username,
        password: hashedPassword,
        role: 'pemilik',
      },
      { transaction: t }
    );

    await t.commit();
    res.status(201).json({ message: 'Warung berhasil didaftarkan', id_warung: warung.id_warung });
  } catch (err) {
    await t.rollback();
    res.status(500).json({ message: 'Terjadi kesalahan server', error: err.message });
  }
};

exports.login = async (req, res) => {
  const { username, password } = req.body;

  const user = await User.findOne({ where: { username } });
  if (!user) return res.status(401).json({ message: 'Login gagal, akun tidak ditemukan' });

  const cocok = await bcrypt.compare(password, user.password);
  if (!cocok) return res.status(401).json({ message: 'Login gagal, password salah' });

  const token = jwt.sign(
    { id_user: user.id_user, id_warung: user.id_warung, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '8h' }
  );

  res.json({
    token,
    user: { id_user: user.id_user, nama: user.nama, role: user.role, id_warung: user.id_warung },
  });
};