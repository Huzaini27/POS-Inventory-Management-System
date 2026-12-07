# CI-01 — Repository dan Unit Test

## Tujuan

Menyiapkan aplikasi Toko V2 sebagai repository Git dan menyediakan pemeriksaan otomatis minimal berupa unit test.

## Implementasi

- Repository lokal menggunakan branch `main`.
- Skrip `npm test` pada root meneruskan test ke backend.
- Backend menggunakan test runner bawaan Node.js, sehingga tidak memerlukan framework test tambahan.
- Fungsi `hitungTotalBelanja` menghitung total dari harga dan jumlah setiap barang.

## Cara menjalankan

```powershell
npm test
```

## Hasil yang diharapkan

Test `hitungTotalBelanja menjumlahkan harga dan jumlah setiap barang` berstatus lulus. Contoh data dua barang dengan harga Rp5.000 sebanyak dua dan Rp3.000 sebanyak satu menghasilkan total Rp13.000.

## Bukti untuk presentasi

1. Tampilkan struktur folder `backend/utils/checkout.js` dan `backend/test/checkout.test.js`.
2. Jalankan `npm test` dari root proyek dan tampilkan hasil `pass 1`, `fail 0`.
3. Jelaskan bahwa test memeriksa logika bisnis tanpa database, sehingga dapat dijalankan konsisten di komputer anggota tim maupun GitHub Actions.
