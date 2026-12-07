const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Barang = sequelize.define('Barang', {
  id_barang: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  id_warung: { type: DataTypes.INTEGER, allowNull: false },
  kode_barang: { type: DataTypes.STRING, allowNull: false },
  nama_barang: { type: DataTypes.STRING, allowNull: false },
  id_kategori: { type: DataTypes.INTEGER, allowNull: true },
  stok: { type: DataTypes.INTEGER, defaultValue: 0 },
  stok_minimum: { type: DataTypes.INTEGER, defaultValue: 5 },
  harga_beli: { type: DataTypes.DECIMAL(12, 2), defaultValue: 0 },
  harga_jual: { type: DataTypes.DECIMAL(12, 2), defaultValue: 0 },
}, { tableName: 'barang', timestamps: true });

module.exports = Barang;