# Dokumen RPL — Data Design
**Proyek:** WarungPro (Sistem Manajemen Toko Multi-Tenant)  
**Bobot:** 15%

---

## 1. Entity Relationship Diagram (ERD) (Amrul) true

```
┌──────────────────────────────────────────────────────────────────────┐
│                         ERD — WarungPro                              │
└──────────────────────────────────────────────────────────────────────┘

  ┌─────────────────┐              ┌─────────────────┐
  │    WARUNG        │              │    KATEGORI      │
  ├─────────────────┤              ├─────────────────┤
  │ PK id_warung    │──────────────│ PK id_kategori  │
  │    nama_warung  │  1         * │ FK id_warung    │
  │    alamat       │              │    nama_kategori│
  │    no_hp        │              └────────┬────────┘
  │    logo         │                       │ 1
  │    status       │                       │
  │    createdAt    │                       │ *
  │    updatedAt    │              ┌─────────▼────────┐
  └────────┬────────┘              │     BARANG        │
           │ 1                     ├──────────────────┤
           │                       │ PK id_barang     │
           │ *         ┌───────────│ FK id_warung     │
           │           │           │ FK id_kategori   │
  ┌────────▼────────┐  │           │    kode_barang   │
  │      USER        │  │           │    nama_barang   │
  ├─────────────────┤  │           │    stok          │
  │ PK id_user      │  │           │    stok_minimum  │
  │ FK id_warung    │  │           │    harga_beli    │
  │    nama         │  │           │    harga_jual    │
  │    username     │  │           │    createdAt     │
  │    password     │  │           │    updatedAt     │
  │    role         │  │           └────────┬─────────┘
  │    createdAt    │  │                    │ 1
  │    updatedAt    │  │                    │
  └────────┬────────┘  │           ┌────────┴──────────────┐
           │ 1         │           │                        │
           │           │           │ *                      │ *
           │ *         │  ┌────────▼──────────┐  ┌─────────▼────────┐
  ┌────────▼────────┐  │  │ DETAIL_PENJUALAN  │  │ DETAIL_PEMBELIAN │
  │ TRANSAKSI_PENJ. │  │  ├───────────────────┤  ├─────────────────┤
  ├─────────────────┤  │  │ PK id_detail      │  │PK id_detail_pemb│
  │ PK id_penjualan │──┘  │ FK id_penjualan   │  │ FK id_pembelian │
  │ FK id_warung    │     │ FK id_barang      │  │ FK id_barang    │
  │ FK id_user      │     │    jumlah         │  │    jumlah       │
  │    tanggal      │     │    harga          │  │    harga_beli   │
  │    subtotal     │     │    subtotal       │  │    subtotal     │
  │    diskon       │     └───────────────────┘  └─────────────────┘
  │    total        │                                       ▲ *
  │    bayar        │                             ┌─────────┴────────┐
  │    kembalian    │                             │    PEMBELIAN      │
  │    createdAt    │                             ├──────────────────┤
  │    updatedAt    │         ┌───────────────────│ PK id_pembelian  │
  └─────────────────┘         │              1    │ FK id_warung     │
                              │                   │ FK id_supplier   │
                              │                   │    tanggal       │
  ┌───────────────────┐       │                   │    total         │
  │    SUPPLIER        │       │                   │    createdAt     │
  ├───────────────────┤ 1  *  │                   │    updatedAt     │
  │ PK id_supplier    │───────┘                   └──────────────────┘
  │ FK id_warung      │
  │    nama_supplier  │
  │    alamat         │
  │    no_hp          │
  │    createdAt      │
  │    updatedAt      │
  └───────────────────┘
```

---

## 2. Deskripsi Relasi Antar Entitas

| Relasi | Kardinalitas | Keterangan |
|--------|-------------|-----------|
| Warung → User | 1 : N | Satu warung bisa memiliki banyak pengguna (pemilik, admin, kasir) |
| Warung → Barang | 1 : N | Satu warung bisa memiliki banyak barang |
| Warung → Kategori | 1 : N | Satu warung bisa memiliki banyak kategori sendiri |
| Warung → Supplier | 1 : N | Satu warung bisa memiliki banyak supplier |
| Warung → TransaksiPenjualan | 1 : N | Satu warung bisa memiliki banyak transaksi penjualan |
| Warung → Pembelian | 1 : N | Satu warung bisa memiliki banyak riwayat pembelian |
| Kategori → Barang | 1 : N | Satu kategori bisa mencakup banyak barang (opsional) |
| User → TransaksiPenjualan | 1 : N | Satu kasir bisa melakukan banyak transaksi |
| TransaksiPenjualan → DetailPenjualan | 1 : N | Satu transaksi bisa memiliki banyak item barang |
| Barang → DetailPenjualan | 1 : N | Satu barang bisa ada di banyak transaksi |
| Supplier → Pembelian | 1 : N | Satu supplier bisa dikaitkan ke banyak pembelian |
| Pembelian → DetailPembelian | 1 : N | Satu pembelian bisa memiliki banyak item barang |
| Barang → DetailPembelian | 1 : N | Satu barang bisa di-restock berkali-kali |

---

## 3. Tabel Struktur Database & Constraint

### Tabel: `warung`

| Kolom | Tipe | PK | FK | Unique | Null | Default | Keterangan |
|-------|------|----|----|--------|------|---------|-----------|
| id_warung | INT | ✅ | — | ✅ | ❌ | AUTO_INCREMENT | — |
| nama_warung | VARCHAR | — | — | ✅ | ❌ | — | Nama warung harus unik global |
| alamat | VARCHAR | — | — | — | ✅ | NULL | Opsional |
| no_hp | VARCHAR | — | — | — | ✅ | NULL | Opsional |
| logo | VARCHAR | — | — | — | ✅ | NULL | Path file logo |
| status | VARCHAR | — | — | — | ❌ | `'aktif'` | Nilai: aktif/nonaktif |
| createdAt | DATETIME | — | — | — | — | NOW() | Otomatis Sequelize |
| updatedAt | DATETIME | — | — | — | — | NOW() | Otomatis Sequelize |

### Tabel: `user`

| Kolom | Tipe | PK | FK | Unique | Null | Default | Keterangan |
|-------|------|----|----|--------|------|---------|-----------|
| id_user | INT | ✅ | — | ✅ | ❌ | AUTO_INCREMENT | — |
| id_warung | INT | — | warung | — | ❌ | — | Tenant identifier |
| nama | VARCHAR | — | — | — | ❌ | — | Nama tampilan |
| username | VARCHAR | — | — | ✅ | ❌ | — | Harus unik global |
| password | VARCHAR | — | — | — | ❌ | — | Disimpan sebagai bcrypt hash |
| role | ENUM | — | — | — | ❌ | — | Nilai: `pemilik`, `admin`, `kasir` |
| createdAt | DATETIME | — | — | — | — | NOW() | — |
| updatedAt | DATETIME | — | — | — | — | NOW() | — |

**Constraint Role:** Pemilik hanya dibuat saat registrasi warung. Endpoint `/api/user` hanya bisa buat role `admin` atau `kasir`.

### Tabel: `barang`

| Kolom | Tipe | PK | FK | Unique | Null | Default | Keterangan |
|-------|------|----|----|--------|------|---------|-----------|
| id_barang | INT | ✅ | — | ✅ | ❌ | AUTO_INCREMENT | — |
| id_warung | INT | — | warung | — | ❌ | — | Tenant identifier |
| id_kategori | INT | — | kategori | — | ✅ | NULL | Opsional |
| kode_barang | VARCHAR | — | — | ⚠️ Per warung | ❌ | — | Unique per warung, bukan global |
| nama_barang | VARCHAR | — | — | — | ❌ | — | — |
| stok | INT | — | — | — | ❌ | `0` | Tidak bisa negatif (dijaga di controller) |
| stok_minimum | INT | — | — | — | ❌ | `5` | Trigger peringatan stok menipis |
| harga_beli | DECIMAL(12,2) | — | — | — | ❌ | `0.00` | — |
| harga_jual | DECIMAL(12,2) | — | — | — | ❌ | `0.00` | Digunakan saat transaksi POS |
| createdAt | DATETIME | — | — | — | — | NOW() | — |
| updatedAt | DATETIME | — | — | — | — | NOW() | — |

**Constraint Kode Barang:** Kode barang unik **per warung** (bukan global). Validasi dilakukan di controller: `WHERE kode_barang = ? AND id_warung = ?`

### Tabel: `kategori`

| Kolom | Tipe | PK | FK | Null | Default |
|-------|------|----|----|------|---------|
| id_kategori | INT | ✅ | — | ❌ | AUTO_INCREMENT |
| id_warung | INT | — | warung | ❌ | — |
| nama_kategori | VARCHAR | — | — | ❌ | — |
| createdAt | DATETIME | — | — | — | NOW() |
| updatedAt | DATETIME | — | — | — | NOW() |

### Tabel: `supplier`

| Kolom | Tipe | PK | FK | Null | Default |
|-------|------|----|----|------|---------|
| id_supplier | INT | ✅ | — | ❌ | AUTO_INCREMENT |
| id_warung | INT | — | warung | ❌ | — |
| nama_supplier | VARCHAR | — | — | ❌ | — |
| alamat | VARCHAR | — | — | ✅ | NULL |
| no_hp | VARCHAR | — | — | ✅ | NULL |
| createdAt | DATETIME | — | — | — | NOW() |
| updatedAt | DATETIME | — | — | — | NOW() |

### Tabel: `transaksi_penjualan`

| Kolom | Tipe | PK | FK | Null | Default | Keterangan |
|-------|------|----|----|------|---------|-----------|
| id_penjualan | INT | ✅ | — | ❌ | AUTO_INCREMENT | — |
| id_warung | INT | — | warung | ❌ | — | Tenant identifier |
| id_user | INT | — | user | ❌ | — | Kasir yang melakukan transaksi |
| tanggal | DATETIME | — | — | ❌ | NOW() | — |
| subtotal | DECIMAL(12,2) | — | — | ❌ | `0.00` | Sebelum diskon |
| diskon | DECIMAL(12,2) | — | — | ❌ | `0.00` | Default 0 |
| total | DECIMAL(12,2) | — | — | ❌ | — | Total akhir setelah diskon |
| bayar | DECIMAL(12,2) | — | — | ❌ | — | Uang yang diterima |
| kembalian | DECIMAL(12,2) | — | — | ❌ | — | `bayar - total`; selalu ≥ 0 |
| createdAt | DATETIME | — | — | — | NOW() | — |
| updatedAt | DATETIME | — | — | — | NOW() | — |

**Constraint:** `bayar >= total` dijaga di layer controller sebelum data disimpan ke DB.

### Tabel: `detail_penjualan`

| Kolom | Tipe | PK | FK | Null | Keterangan |
|-------|------|----|----|------|-----------|
| id_detail | INT | ✅ | — | ❌ | AUTO_INCREMENT |
| id_penjualan | INT | — | transaksi_penjualan | ❌ | — |
| id_barang | INT | — | barang | ❌ | — |
| jumlah | INT | — | — | ❌ | Harus > 0 |
| harga | DECIMAL(12,2) | — | — | ❌ | Snapshot harga saat transaksi |
| subtotal | DECIMAL(12,2) | — | — | ❌ | `harga × jumlah` |

**Catatan:** `harga` adalah snapshot harga jual saat transaksi terjadi (bukan FK ke barang), sehingga laporan historis tetap akurat meskipun harga barang berubah kemudian.

### Tabel: `pembelian`

| Kolom | Tipe | PK | FK | Null | Default |
|-------|------|----|----|------|---------|
| id_pembelian | INT | ✅ | — | ❌ | AUTO_INCREMENT |
| id_warung | INT | — | warung | ❌ | — |
| id_supplier | INT | — | supplier | ❌ | — |
| tanggal | DATETIME | — | — | ❌ | NOW() |
| total | DECIMAL(12,2) | — | — | ❌ | — |
| createdAt | DATETIME | — | — | — | NOW() |
| updatedAt | DATETIME | — | — | — | NOW() |

### Tabel: `detail_pembelian`

| Kolom | Tipe | PK | FK | Null | Keterangan |
|-------|------|----|----|------|-----------|
| id_detail_pembelian | INT | ✅ | — | ❌ | AUTO_INCREMENT |
| id_pembelian | INT | — | pembelian | ❌ | — |
| id_barang | INT | — | barang | ❌ | — |
| jumlah | INT | — | — | ❌ | Harus > 0 |
| harga_beli | DECIMAL(12,2) | — | — | ❌ | Harga beli aktual saat restock |
| subtotal | DECIMAL(12,2) | — | — | ❌ | `harga_beli × jumlah` |

---

## 4. Ringkasan Constraint Penting

| # | Constraint | Tabel | Mekanisme |
|---|-----------|-------|----------|
| C1 | `nama_warung` harus unik | warung | DB unique + validasi controller |
| C2 | `username` harus unik | user | DB unique + validasi controller |
| C3 | `role` hanya: pemilik/admin/kasir | user | DB ENUM + validasi controller |
| C4 | `kode_barang` unik per warung (bukan global) | barang | Validasi controller: `WHERE kode = ? AND id_warung = ?` |
| C5 | Stok tidak boleh negatif | barang | Dijaga di controller dengan `cek stok < jumlah` sebelum simpan |
| C6 | `bayar >= total` transaksi | transaksi_penjualan | Dijaga di controller |
| C7 | Data warung lain tidak bisa diakses | semua | Token JWT menyimpan `id_warung`; semua query pakai `WHERE id_warung = req.user.id_warung` |
| C8 | Pemilik tidak bisa dibuat dari endpoint user biasa | user | Controller cek: role tidak boleh 'pemilik' |
| C9 | Harga di detail transaksi adalah snapshot | detail_penjualan | Disimpan sebagai kolom, bukan FK ke harga_jual barang |
| C10 | Operasi stok kritis menggunakan row-level lock | barang | `LOCK.UPDATE` pada Sequelize transaction |
