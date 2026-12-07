# Dokumen RPL — Traceability Matrix
**Proyek:** WarungPro (Sistem Manajemen Toko Multi-Tenant)  
**Bobot:** 15%

---

## Penjelasan Format Matriks

Matriks Traceability menghubungkan setiap **kebutuhan (Requirement)** ke **elemen desain (Design Element)** yang mengimplementasikannya, dan kemudian ke **artefak/bukti nyata** dalam kode proyek.

| Kolom | Keterangan |
|-------|-----------|
| **ID** | Kode unik requirement |
| **Tipe** | FR = Functional Requirement / NFR = Non-Functional Requirement |
| **Requirement** | Deskripsi kebutuhan |
| **Design Element** | Modul/komponen desain yang memenuhi kebutuhan |
| **Artefak / Bukti** | File kode / API endpoint / dokumen yang membuktikan implementasi |

---

## Tabel Traceability Matrix

| ID | Tipe | Requirement (Kebutuhan) | Design Element | Artefak / Bukti |
|----|------|------------------------|----------------|-----------------|
| FR-01 | FR | Pengguna dapat mendaftarkan warung baru beserta akun pemilik dalam satu langkah | Modul Auth & Multi-Tenant | `authController.js → daftarWarung()` · API: `POST /api/auth/daftar-warung` · DB Transaction buat Warung + User sekaligus |
| FR-02 | FR | Pengguna dapat login menggunakan username dan password, dan menerima token untuk akses selanjutnya | Modul Auth & Multi-Tenant | `authController.js → login()` · API: `POST /api/auth/login` · JWT token dengan payload `{id_user, id_warung, role}` |
| FR-03 | FR | Setiap request ke endpoint terproteksi harus menyertakan token yang valid | Modul Auth — Middleware | `middleware/auth.js → authMiddleware()` · Diterapkan di semua routes kecuali `/api/auth/*` |
| FR-04 | FR | Sistem membatasi akses berdasarkan role (pemilik / admin / kasir) | Modul Auth — Middleware | `middleware/auth.js → roleMiddleware()` · `barangRoutes.js`: `roleMiddleware('pemilik','admin')` untuk POST/PUT/DELETE · `userRoutes.js`: `roleMiddleware('pemilik')` |
| FR-05 | FR | Data setiap warung terisolasi; warung A tidak bisa melihat data warung B | Modul Auth — Multi-Tenant | Token JWT menyimpan `id_warung` · Semua query: `WHERE id_warung = req.user.id_warung` · Contoh: `barangController.js` line 8: `where: { id_warung: req.user.id_warung }` |
| FR-06 | FR | Pengguna dapat mengelola data barang (tambah, lihat, edit, hapus) | Modul Manajemen Barang | `barangController.js` (createBarang, getAllBarang, updateBarang, deleteBarang) · API: `GET/POST/PUT/DELETE /api/barang` · Frontend: `DataBarang.jsx` |
| FR-07 | FR | Sistem mendeteksi dan menandai barang dengan stok di bawah minimum | Modul Manajemen Barang | `barangController.js → getAllBarang()`: field `stok_menipis = stok <= stok_minimum` · Frontend: baris merah + badge "Menipis" di `DataBarang.jsx` |
| FR-08 | FR | Kasir dapat mencari barang berdasarkan nama atau kode barang | Modul Manajemen Barang / POS | `barangController.js`: query `Op.like` pada `nama_barang` dan `kode_barang` · Frontend: search input di `POSKasir.jsx` · API: `GET /api/barang?search=...` |
| FR-09 | FR | Kasir dapat memproses transaksi penjualan dengan keranjang belanja | Modul Transaksi Penjualan | `transaksiController.js → createPenjualan()` · API: `POST /api/penjualan` · Frontend: `POSKasir.jsx` (state keranjang, handleBayar) |
| FR-10 | FR | Sistem memvalidasi stok sebelum transaksi diproses; stok tidak boleh negatif | Modul Transaksi Penjualan | `transaksiController.js` line 34: `if (barang.stok < item.jumlah)` → return 400 · DB Transaction dengan `LOCK.UPDATE` untuk cegah race condition |
| FR-11 | FR | Sistem menghitung total, uang bayar, dan kembalian secara otomatis | Modul Transaksi Penjualan | `transaksiController.js`: hitung `total`, `kembalian = bayar - total` · Frontend: `total` dan `kembalian` dihitung real-time di `POSKasir.jsx` |
| FR-12 | FR | Stok barang berkurang otomatis setelah transaksi penjualan berhasil | Modul Transaksi Penjualan | `transaksiController.js` line 81-84: `barang.update({ stok: stok - jumlah })` dalam DB transaction |
| FR-13 | FR | Pemilik/admin dapat mencatat pembelian/restock barang dari supplier | Modul Pembelian / Restock | `pembelianController.js → createPembelian()` · API: `POST /api/pembelian` · Akses: `roleMiddleware('pemilik','admin')` |
| FR-14 | FR | Stok barang bertambah otomatis setelah pembelian/restock dicatat | Modul Pembelian / Restock | `pembelianController.js` line 71-74: `barang.update({ stok: stok + jumlah })` dalam DB transaction |
| FR-15 | FR | Pemilik/admin dapat melihat laporan penjualan dengan filter tanggal | Modul Laporan | `laporanController.js → laporanPenjualan()` · API: `GET /api/laporan/penjualan?dari=&sampai=` · Akses: `roleMiddleware('pemilik','admin')` |
| FR-16 | FR | Pemilik/admin dapat melihat laporan stok seluruh barang | Modul Laporan | `laporanController.js → laporanStok()` · API: `GET /api/laporan/stok` · Response: `{ ringkasan: { total_jenis_barang, jumlah_stok_menipis }, data: [...] }` |
| FR-17 | FR | Pemilik dapat menambahkan akun admin/kasir untuk warungnya | Modul Manajemen Pengguna | `userController.js → createUser()` · API: `POST /api/user` · Akses: `roleMiddleware('pemilik')` · Validasi: role hanya boleh 'admin' atau 'kasir' |
| FR-18 | FR | Pemilik dapat memperbarui profil warung (nama, alamat, no. HP) | Modul Profil Warung | `warungController.js → updateProfil()` · API: `PUT /api/warung/profil` · Akses: `roleMiddleware('pemilik')` · Frontend: `ProfilWarung.jsx` |
| NFR-01 | NFR | Password pengguna disimpan secara aman (tidak plain text) | Modul Auth & Pengguna | `authController.js`: `bcrypt.hash(password, 10)` saat registrasi · `authController.js`: `bcrypt.compare()` saat login · Password tidak pernah dikirim dalam response API |
| NFR-02 | NFR | Operasi kritis (penjualan & pembelian) harus atomik — semua berhasil atau semua batal | Modul Transaksi & Pembelian | `transaksiController.js`: `sequelize.transaction()` + `t.commit()` / `t.rollback()` · `pembelianController.js`: pola yang sama · Jika satu item gagal, seluruh transaksi di-rollback |
| NFR-03 | NFR | Sistem harus mencegah race condition pada stok ketika dua kasir checkout bersamaan | Modul Transaksi Penjualan | `transaksiController.js` line 25-27: `Barang.findOne({ lock: t.LOCK.UPDATE })` → baris di-lock sampai transaksi selesai |
| NFR-04 | NFR | Antarmuka harus responsif dan dapat digunakan di perangkat mobile (kasir pakai HP) | UI/UX — Frontend | `POSKasir.jsx`: `grid-cols-1 lg:grid-cols-3` + `order-1 lg:order-2` untuk mobile-first · Semua halaman menggunakan Tailwind responsive classes |
| NFR-05 | NFR | Data laporan historis tidak berubah meskipun harga barang diperbarui | Modul Transaksi / Data Design | `detail_penjualan.harga` adalah snapshot harga saat transaksi (bukan FK ke harga_jual barang) · `transaksiController.js` line 48: `harga: barang.harga_jual` disimpan sebagai nilai konkret |

---

## Ringkasan Coverage

| Kategori | Jumlah |
|---------|--------|
| Functional Requirements (FR) | 18 |
| Non-Functional Requirements (NFR) | 5 |
| **Total Requirement** | **23** |

### Peta FR per Modul

| Modul | FR yang Ditangani |
|-------|------------------|
| Auth & Multi-Tenant | FR-01, FR-02, FR-03, FR-04, FR-05 |
| Manajemen Barang | FR-06, FR-07, FR-08 |
| Transaksi Penjualan (POS) | FR-09, FR-10, FR-11, FR-12 |
| Pembelian / Restock | FR-13, FR-14 |
| Laporan | FR-15, FR-16 |
| Manajemen Pengguna | FR-17 |
| Profil Warung | FR-18 |

### Peta NFR per Aspek

| Aspek Kualitas | NFR |
|---------------|-----|
| Security (keamanan password) | NFR-01 |
| Atomicity (konsistensi data) | NFR-02 |
| Concurrency (race condition) | NFR-03 |
| Usability / Responsiveness | NFR-04 |
| Data Integrity (histori akurat) | NFR-05 |

---

## Cara Membaca Matriks Ini

**Contoh baris FR-10:**

> **Requirement:** "Sistem memvalidasi stok sebelum transaksi diproses; stok tidak boleh negatif"  
> **Design Element:** Modul Transaksi Penjualan  
> **Artefak:** `transaksiController.js` baris 34: `if (barang.stok < item.jumlah)` → kembalikan HTTP 400; DB Transaction dengan `LOCK.UPDATE` mencegah race condition stok

Artinya: kebutuhan ini **terbukti ada** di desain (Modul Transaksi), dan **dapat diverifikasi** langsung di file kode yang disebutkan.
