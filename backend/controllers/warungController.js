const { Warung } = require('../models');

exports.getProfil = async (req, res) => {
  try {
    const warung = await Warung.findByPk(req.user.id_warung);
    res.json(warung);
  } catch (err) {
    res.status(500).json({ message: 'Gagal mengambil profil warung', error: err.message });
  }
};

exports.updateProfil = async (req, res) => {
  try {
    const warung = await Warung.findByPk(req.user.id_warung);
    const { nama_warung, alamat, no_hp } = req.body;

    await warung.update({
      nama_warung: nama_warung ?? warung.nama_warung,
      alamat: alamat ?? warung.alamat,
      no_hp: no_hp ?? warung.no_hp,
    });

    res.json({ message: 'Profil warung berhasil diperbarui', data: warung });
  } catch (err) {
    res.status(500).json({ message: 'Gagal memperbarui profil warung', error: err.message });
  }
};