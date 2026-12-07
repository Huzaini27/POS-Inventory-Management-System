const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const TransaksiPenjualan = sequelize.define('TransaksiPenjualan', {
  id_penjualan: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  id_warung: { type: DataTypes.INTEGER, allowNull: false },
  id_user: { type: DataTypes.INTEGER, allowNull: false },
  tanggal: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  subtotal: { type: DataTypes.DECIMAL(12, 2), allowNull: false, defaultValue: 0 },
  diskon: { type: DataTypes.DECIMAL(12, 2), allowNull: false, defaultValue: 0 },
  total: { type: DataTypes.DECIMAL(12, 2), allowNull: false },
  bayar: { type: DataTypes.DECIMAL(12, 2), allowNull: false },
  kembalian: { type: DataTypes.DECIMAL(12, 2), allowNull: false },
}, { tableName: 'transaksi_penjualan', timestamps: true });

module.exports = TransaksiPenjualan;