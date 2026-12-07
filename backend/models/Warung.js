const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Warung = sequelize.define('Warung', {
  id_warung: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  nama_warung: { type: DataTypes.STRING, allowNull: false, unique: true },
  alamat: DataTypes.STRING,
  no_hp: DataTypes.STRING,
  logo: DataTypes.STRING,
  status: { type: DataTypes.STRING, defaultValue: 'aktif' },
}, { tableName: 'warung', timestamps: true });

module.exports = Warung;