const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Supplier = sequelize.define('Supplier', {
  id_supplier: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  id_warung: { type: DataTypes.INTEGER, allowNull: false },
  nama_supplier: { type: DataTypes.STRING, allowNull: false },
  alamat: DataTypes.STRING,
  no_hp: DataTypes.STRING,
}, { tableName: 'supplier', timestamps: true });

module.exports = Supplier;