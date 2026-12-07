const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const User = sequelize.define('User', {
  id_user: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  id_warung: { type: DataTypes.INTEGER, allowNull: false },
  nama: { type: DataTypes.STRING, allowNull: false },
  username: { type: DataTypes.STRING, allowNull: false, unique: true },
  password: { type: DataTypes.STRING, allowNull: false },
  role: { type: DataTypes.ENUM('pemilik', 'admin', 'kasir'), allowNull: false },
}, { tableName: 'user', timestamps: true });

module.exports = User;