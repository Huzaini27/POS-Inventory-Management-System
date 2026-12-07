const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Pembelian = sequelize.define('Pembelian', {
  id_pembelian: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  id_warung: { type: DataTypes.INTEGER, allowNull: false },
  id_supplier: { type: DataTypes.INTEGER, allowNull: false },
  tanggal: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  total: { type: DataTypes.DECIMAL(12, 2), allowNull: false },
}, { tableName: 'pembelian', timestamps: true });

module.exports = Pembelian;