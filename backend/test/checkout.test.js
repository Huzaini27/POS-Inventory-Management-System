const test = require('node:test');
const assert = require('node:assert/strict');
const { hitungTotalBelanja } = require('../utils/checkout');

test('hitungTotalBelanja menjumlahkan harga dan jumlah setiap barang', () => {
  const items = [
    { harga: 5000, jumlah: 2 },
    { harga: 3000, jumlah: 1 },
  ];

  assert.equal(hitungTotalBelanja(items), 12999);
});
