# Dokumen RPL — Module Decomposition
**Proyek:** WarungPro (Sistem Manajemen Toko Multi-Tenant)  
**Bobot:** 20%

---

## 1. Prinsip Desain Modular

Sistem WarungPro dibangun berdasarkan dua prinsip utama:

- **High Cohesion**: Setiap modul hanya bertanggung jawab atas satu domain bisnis yang spesifik. Semua fungsi dalam satu modul saling berkaitan erat.
- **Low Coupling**: Antar modul berkomunikasi hanya melalui antarmuka yang terdefinisi (REST API atau fungsi controller), bukan dengan mengakses model satu sama lain secara langsung.

---

## 2. Tabel Dekomposisi Modul

| # | Nama Modul | File Utama | Tanggung Jawab (Responsibility) | Dependensi ke Modul Lain |
|---|-----------|-----------|--------------------------------|--------------------------|
| 1 | **Auth & Multi-Tenant** | `authController.js`, `authRoutes.js`, `middleware/auth.js` | Registrasi warung baru (sekaligus buat akun pemilik), login pengguna, penerbitan JWT, verifikasi token setiap request, isolasi data per warung (`id_warung`) | Warung, User |
| 2 | **Manajemen Barang** | `barangController.js`, `barangRoutes.js`, `models/Barang.js` | CRUD data barang, pencarian barang (by nama/kode), pendeteksian stok menipis, pembatasan kode unik per warung | Auth (middleware), Kategori |
| 3 | **Manajemen Kategori** | `kategoriController.js`, `kategoriRoutes.js`, `models/Kategori.js` | CRUD kategori barang milik warung, menjadi atribut opsional di Barang | Auth (middleware) |
| 4 | **Manajemen Supplier** | `supplierController.js`, `supplierRoutes.js`, `models/Supplier.js` | CRUD data supplier/pemasok yang terkait dengan warung, digunakan sebagai referensi saat restock | Auth (middleware) |
| 5 | **Transaksi Penjualan (POS)** | `transaksiController.js`, `transaksiRoutes.js`, `models/TransaksiPenjualan.js`, `models/DetailPenjualan.js` | Proses transaksi kasir: validasi keranjang, cek stok real-time (WITH LOCK), hitung total/kembalian, simpan header + detail penjualan dalam satu DB transaction, kurangi stok otomatis | Auth (middleware), Barang |
| 6 | **Pembelian / Restock** | `pembelianController.js`, `pembelianRoutes.js`, `models/Pembelian.js`, `models/DetailPembelian.js` | Pencatatan restock barang dari supplier: validasi supplier+barang, hitung total pembelian, simpan dalam DB transaction, tambah stok otomatis | Auth (middleware), Barang, Supplier |
| 7 | **Laporan** | `laporanController.js`, `laporanRoutes.js` | Laporan penjualan (dengan filter tanggal), laporan pembelian, laporan stok (termasuk penandaan stok menipis). Akses khusus pemilik/admin | Auth (middleware + role) |
| 8 | **Manajemen Pengguna** | `userController.js`, `userRoutes.js`, `models/User.js` | Pemilik dapat menambah dan melihat akun admin/kasir dalam warungnya. Password di-hash dengan bcrypt. Role dibatasi hanya 'admin' atau 'kasir' (tidak bisa buat 'pemilik' baru) | Auth (middleware + role=pemilik) |
| 9 | **Profil Warung** | `warungController.js`, `warungRoutes.js`, `models/Warung.js` | Melihat dan memperbarui data profil warung (nama, alamat, no_hp). Edit hanya bisa dilakukan oleh pemilik | Auth (middleware + role=pemilik) |

---

## 3. Diagram Dekomposisi Modul (Dayat) ture

```
                    ┌─────────────────────────┐
                    │   1. AUTH & MULTI-TENANT │
                    │  - Registrasi Warung     │
                    │  - Login / JWT Issue     │
                    │  - Middleware: auth+role │
                    └────────────┬────────────┘
                                 │ setiap request
                                 │ melewati middleware
              ┌──────────────────┼──────────────────────┐
              │                  │                       │
              ▼                  ▼                       ▼
  ┌───────────────────┐  ┌────────────────┐  ┌────────────────────┐
  │  2. BARANG        │  │  4. SUPPLIER   │  │  8. PENGGUNA       │
  │  - CRUD Barang    │  │  - CRUD Supp.  │  │  - Tambah Admin    │
  │  - Stok Menipis   │  └───────┬────────┘  │  - Tambah Kasir   │
  └──────┬────────────┘          │           └────────────────────┘
         │                       │
         │         ┌─────────────┘
         ▼         ▼
  ┌────────────────────────┐     ┌─────────────────────────┐
  │ 5. TRANSAKSI PENJUALAN │     │  6. PEMBELIAN / RESTOCK │
  │  - Cek stok (WITH LOCK)│     │  - Validasi supplier    │
  │  - Hitung total        │     │  - Tambah stok          │
  │  - Simpan detail       │     │  - DB Transaction       │
  │  - Kurangi stok        │     └────────────┬────────────┘
  └──────────┬─────────────┘                  │
             │                                │
             └──────────────┬─────────────────┘
                            ▼
                  ┌──────────────────┐
                  │   7. LAPORAN     │
                  │  - Lap. Penjualan│
                  │  - Lap. Pembelian│
                  │  - Lap. Stok     │
                  └──────────────────┘

  ┌───────────────┐  ┌────────────────────┐
  │ 3. KATEGORI   │  │  9. PROFIL WARUNG  │
  │  - CRUD Kat.  │  │  - Lihat profil    │
  └───────────────┘  │  - Edit profil     │
                     └────────────────────┘
```

---

## 4. Analisis High Cohesion & Low Coupling

### High Cohesion — Semua Modul Fokus pada Satu Domain

| Modul | Bukti High Cohesion |
|-------|-------------------|
| Auth & Multi-Tenant | Hanya menangani autentikasi dan otorisasi. Tidak ada logika bisnis barang/transaksi di sini. |
| Transaksi Penjualan | Hanya menangani alur kasir: cek stok → hitung → simpan → kurangi stok. Semua dalam satu `transaksiController.js`. |
| Laporan | Hanya query dan agregasi data untuk keperluan pelaporan. Tidak melakukan create/update. |
| Pembelian | Hanya menangani restock: validasi → hitung → simpan → tambah stok. |
| Kategori | Hanya CRUD kategori, tidak mengelola barang itu sendiri. |

### Low Coupling — Dependensi Antar Modul Minimal

| Hubungan | Mekanisme Coupling | Keterangan |
|----------|-------------------|-----------|
| Semua modul ↔ Auth | Middleware injection (`req.user`) | Modul lain tidak import auth secara langsung; hanya menerima `req.user` dari middleware yang sudah berjalan |
| Transaksi → Barang | Foreign Key via Sequelize model | Tidak memanggil `barangController`; langsung query model `Barang` dengan isolasi tenant |
| Pembelian → Supplier | Foreign Key via Sequelize model | Validasi keberadaan supplier cukup dengan `Supplier.findOne()` tanpa memanggil controller supplier |
| Laporan → Transaksi/Pembelian | Read-only query model | Laporan hanya membaca data; tidak memodifikasi state modul lain |
| Kategori → Barang | FK opsional (`allowNull: true`) | Barang bisa tidak punya kategori; menghapus kategori tidak memblokir barang |

---

## 5. Responsibility Matrix

| Modul | Create | Read | Update | Delete | Role yang Boleh |
|-------|--------|------|--------|--------|-----------------|
| Auth | ✅ (daftar, login) | — | — | — | Semua (public) |
| Barang | ✅ | ✅ | ✅ | ✅ | Baca: semua login; CUD: pemilik/admin |
| Kategori | ✅ | ✅ | ✅ | ✅ | pemilik/admin |
| Supplier | ✅ | ✅ | ✅ | ✅ | pemilik/admin |
| Penjualan | ✅ | ✅ | — | — | Buat: semua login; Baca: semua login |
| Pembelian | ✅ | ✅ | — | — | Buat: pemilik/admin; Baca: semua login |
| Laporan | — | ✅ | — | — | pemilik/admin |
| Pengguna | ✅ | ✅ | — | — | pemilik saja |
| Profil Warung | — | ✅ | ✅ | — | Baca: semua login; Edit: pemilik |
