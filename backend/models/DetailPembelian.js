const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const DetailPembelian = sequelize.define('DetailPembelian', {
  id_detail_pembelian: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  id_pembelian: { type: DataTypes.INTEGER, allowNull: false },
  id_barang: { type: DataTypes.INTEGER, allowNull: false },
  jumlah: { type: DataTypes.INTEGER, allowNull: false },
  harga_beli: { type: DataTypes.DECIMAL(12, 2), allowNull: false },
  subtotal: { type: DataTypes.DECIMAL(12, 2), allowNull: false },
}, { tableName: 'detail_pembelian', timestamps: false });

module.exports = DetailPembelian;