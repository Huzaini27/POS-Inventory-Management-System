const sequelize = require('../config/database');
const Warung = require('./Warung');
const User = require('./User');
const Barang = require('./Barang');
const Supplier = require('./Supplier');
const TransaksiPenjualan = require('./TransaksiPenjualan');
const DetailPenjualan = require('./DetailPenjualan');
const Pembelian = require('./Pembelian');
const DetailPembelian = require('./DetailPembelian');
const Kategori = require('./Kategori');

// Relasi
Warung.hasMany(User, { foreignKey: 'id_warung' });
User.belongsTo(Warung, { foreignKey: 'id_warung' });

Warung.hasMany(Barang, { foreignKey: 'id_warung' });
Barang.belongsTo(Warung, { foreignKey: 'id_warung' });

Warung.hasMany(Supplier, { foreignKey: 'id_warung' });
Supplier.belongsTo(Warung, { foreignKey: 'id_warung' });

Warung.hasMany(TransaksiPenjualan, { foreignKey: 'id_warung' });
User.hasMany(TransaksiPenjualan, { foreignKey: 'id_user' });
TransaksiPenjualan.belongsTo(User, { foreignKey: 'id_user' });

TransaksiPenjualan.hasMany(DetailPenjualan, { foreignKey: 'id_penjualan' });
DetailPenjualan.belongsTo(TransaksiPenjualan, { foreignKey: 'id_penjualan' });
Barang.hasMany(DetailPenjualan, { foreignKey: 'id_barang' });
DetailPenjualan.belongsTo(Barang, { foreignKey: 'id_barang' });

// Relasi Pembelian
Warung.hasMany(Pembelian, { foreignKey: 'id_warung' });
Pembelian.belongsTo(Warung, { foreignKey: 'id_warung' });

Supplier.hasMany(Pembelian, { foreignKey: 'id_supplier' });
Pembelian.belongsTo(Supplier, { foreignKey: 'id_supplier' });

Pembelian.hasMany(DetailPembelian, { foreignKey: 'id_pembelian' });
DetailPembelian.belongsTo(Pembelian, { foreignKey: 'id_pembelian' });

Barang.hasMany(DetailPembelian, { foreignKey: 'id_barang' });
DetailPembelian.belongsTo(Barang, { foreignKey: 'id_barang' });

Warung.hasMany(Kategori, { foreignKey: 'id_warung' });
Kategori.belongsTo(Warung, { foreignKey: 'id_warung' });

Kategori.hasMany(Barang, { foreignKey: 'id_kategori' });
Barang.belongsTo(Kategori, { foreignKey: 'id_kategori' });

module.exports = { sequelize, Warung, User, Barang, Supplier, TransaksiPenjualan, DetailPenjualan, Pembelian, DetailPembelian, Kategori };

