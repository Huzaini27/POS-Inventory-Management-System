const { Kategori } = require('../models');

exports.getAllKategori = async (req, res) => {
  const kategori = await Kategori.findAll({ where: { id_warung: req.user.id_warung }, order: [['nama_kategori', 'ASC']] });
  res.json(kategori);
};

exports.createKategori = async (req, res) => {
  const { nama_kategori } = req.body;
  if (!nama_kategori) return res.status(400).json({ message: 'Nama kategori wajib diisi' });
  const kategoriBaru = await Kategori.create({ id_warung: req.user.id_warung, nama_kategori });
  res.status(201).json({ message: 'Kategori berhasil ditambahkan', data: kategoriBaru });
};

exports.updateKategori = async (req, res) => {
  const kategori = await Kategori.findOne({ where: { id_kategori: req.params.id, id_warung: req.user.id_warung } });
  if (!kategori) return res.status(404).json({ message: 'Kategori tidak ditemukan' });
  await kategori.update({ nama_kategori: req.body.nama_kategori ?? kategori.nama_kategori });
  res.json({ message: 'Kategori berhasil diperbarui', data: kategori });
};

exports.deleteKategori = async (req, res) => {
  const kategori = await Kategori.findOne({ where: { id_kategori: req.params.id, id_warung: req.user.id_warung } });
  if (!kategori) return res.status(404).json({ message: 'Kategori tidak ditemukan' });
  await kategori.destroy();
  res.json({ message: 'Kategori berhasil dihapus' });
};