const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Kategori = sequelize.define('Kategori', {
  id_kategori: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  id_warung: { type: DataTypes.INTEGER, allowNull: false },
  nama_kategori: { type: DataTypes.STRING, allowNull: false },
}, { tableName: 'kategori', timestamps: true });

module.exports = Kategori;