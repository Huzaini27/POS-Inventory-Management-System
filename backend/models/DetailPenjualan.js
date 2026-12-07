const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const DetailPenjualan = sequelize.define('DetailPenjualan', {
  id_detail: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  id_penjualan: { type: DataTypes.INTEGER, allowNull: false },
  id_barang: { type: DataTypes.INTEGER, allowNull: false },
  jumlah: { type: DataTypes.INTEGER, allowNull: false },
  harga: { type: DataTypes.DECIMAL(12, 2), allowNull: false },
  subtotal: { type: DataTypes.DECIMAL(12, 2), allowNull: false },
}, { tableName: 'detail_penjualan', timestamps: false });

module.exports = DetailPenjualan;