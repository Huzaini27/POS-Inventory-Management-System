function hitungTotalBelanja(items) {
  return items.reduce((total, item) => total + (item.harga * item.jumlah), 0);
}

module.exports = { hitungTotalBelanja };
