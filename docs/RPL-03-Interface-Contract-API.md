# Dokumen RPL — Interface Contract / API
**Proyek:** WarungPro (Sistem Manajemen Toko Multi-Tenant)  
**Bobot:** 10%

---

## Konvensi Umum

| Item | Nilai |
|------|-------|
| Base URL | `http://localhost:3001/api` |
| Format | JSON (`Content-Type: application/json`) |
| Autentikasi | `Authorization: Bearer <JWT>` (kecuali endpoint publik) |
| JWT Payload | `{ id_user, id_warung, role, iat, exp }` |
| Waktu Expire Token | 8 jam |

### Kode Status HTTP yang Digunakan

| Kode | Arti |
|------|------|
| 200 | OK — Request berhasil |
| 201 | Created — Data berhasil dibuat |
| 400 | Bad Request — Input tidak valid |
| 401 | Unauthorized — Token tidak ada atau tidak valid |
| 403 | Forbidden — Role tidak punya izin |
| 404 | Not Found — Data tidak ditemukan |
| 500 | Internal Server Error — Kesalahan server |

---

## API-1: POST /api/auth/daftar-warung

**Deskripsi:** Mendaftarkan warung baru sekaligus membuat akun pemilik. Endpoint ini publik (tidak perlu token).

**Method:** `POST`  
**Auth:** ❌ Tidak perlu

### Input (Request Body)

```json
{
  "nama_pemilik": "Budi Santoso",
  "username": "budi_warung",
  "password": "rahasia123",
  "nama_warung": "Warung Bu Siti",
  "alamat": "Jl. Merdeka No. 10",
  "no_hp": "081234567890"
}
```

| Field | Tipe | Wajib | Keterangan |
|-------|------|-------|-----------|
| `nama_pemilik` | String | ✅ | Nama lengkap pemilik |
| `username` | String | ✅ | Harus unik di seluruh sistem |
| `password` | String | ✅ | Min. disarankan 8 karakter; akan di-hash bcrypt |
| `nama_warung` | String | ✅ | Harus unik di seluruh sistem |
| `alamat` | String | ❌ | Opsional |
| `no_hp` | String | ❌ | Opsional |

### Output Sukses (201 Created)

```json
{
  "message": "Warung berhasil didaftarkan",
  "id_warung": 3
}
```

### Error Handling

| Kondisi | Status | Response Body |
|---------|--------|---------------|
| Field wajib kosong | 400 | `{ "message": "Data belum lengkap" }` |
| Username sudah terdaftar | 400 | `{ "message": "Username sudah terdaftar" }` |
| Nama warung sudah terdaftar | 400 | `{ "message": "Nama warung sudah terdaftar" }` |
| Kesalahan database | 500 | `{ "message": "Terjadi kesalahan server", "error": "..." }` |

**Catatan:** Pembuatan `Warung` dan `User` dilakukan dalam satu **database transaction**. Jika salah satu gagal, keduanya di-rollback.

---

## API-2: POST /api/auth/login

**Deskripsi:** Login pengguna (pemilik/admin/kasir) dan mendapatkan token JWT.

**Method:** `POST`  
**Auth:** ❌ Tidak perlu

### Input (Request Body)

```json
{
  "username": "budi_warung",
  "password": "rahasia123"
}
```

| Field | Tipe | Wajib | Keterangan |
|-------|------|-------|-----------|
| `username` | String | ✅ | Username yang sudah terdaftar |
| `password` | String | ✅ | Password plain text; dicocokan dengan bcrypt |

### Output Sukses (200 OK)

```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id_user": 1,
    "nama": "Budi Santoso",
    "role": "pemilik",
    "id_warung": 1
  }
}
```

### Error Handling

| Kondisi | Status | Response Body |
|---------|--------|---------------|
| Username tidak ditemukan | 401 | `{ "message": "Login gagal, akun tidak ditemukan" }` |
| Password salah | 401 | `{ "message": "Login gagal, password salah" }` |

---

## API-3: POST /api/penjualan

**Deskripsi:** Memproses transaksi penjualan (POS Kasir). Mengurangi stok barang secara otomatis.

**Method:** `POST`  
**Auth:** ✅ Bearer Token (semua role: pemilik/admin/kasir)

### Input (Request Body)

```json
{
  "items": [
    { "id_barang": 5, "jumlah": 2 },
    { "id_barang": 12, "jumlah": 1 }
  ],
  "uang_bayar": 50000
}
```

| Field | Tipe | Wajib | Keterangan |
|-------|------|-------|-----------|
| `items` | Array | ✅ | Minimal 1 item; `id_barang` harus milik warung yang login |
| `items[].id_barang` | Integer | ✅ | ID barang yang dijual |
| `items[].jumlah` | Integer | ✅ | Jumlah yang dijual; harus ≤ stok tersedia |
| `uang_bayar` | Decimal | ✅ | Harus ≥ total belanja |

### Output Sukses (201 Created)

```json
{
  "message": "Transaksi berhasil",
  "struk": {
    "id_penjualan": 42,
    "tanggal": "2026-10-28T13:45:00.000Z",
    "items": [
      { "id_barang": 5, "nama_barang": "Indomie Goreng", "jumlah": 2, "harga": 3500, "subtotal": 7000 },
      { "id_barang": 12, "nama_barang": "Air Mineral 600ml", "jumlah": 1, "harga": 3000, "subtotal": 3000 }
    ],
    "total": 10000,
    "bayar": 50000,
    "kembalian": 40000
  }
}
```

### Error Handling

| Kondisi | Status | Response Body |
|---------|--------|---------------|
| Token tidak ada | 401 | `{ "message": "Token tidak ditemukan" }` |
| Token tidak valid | 401 | `{ "message": "Token tidak valid atau kedaluwarsa" }` |
| Keranjang kosong | 400 | `{ "message": "Keranjang belanja tidak boleh kosong" }` |
| `uang_bayar` tidak diisi | 400 | `{ "message": "Uang bayar wajib diisi" }` |
| Barang tidak ditemukan / milik warung lain | 404 | `{ "message": "Barang dengan id {id} tidak ditemukan" }` |
| Stok tidak cukup | 400 | `{ "message": "Stok tidak cukup untuk {nama_barang} (sisa: {stok})" }` |
| Uang bayar kurang | 400 | `{ "message": "Uang yang dibayarkan kurang", "total": 10000 }` |
| Kesalahan server | 500 | `{ "message": "Gagal memproses transaksi", "error": "..." }` |

**Catatan:** Semua operasi (simpan header, simpan detail, kurangi stok) dilakukan dalam satu **database transaction dengan row-level lock** (`LOCK.UPDATE`) untuk mencegah race condition stok.

---

## API-4: GET /api/barang

**Deskripsi:** Mengambil semua data barang milik warung yang sedang login. Mendukung pencarian.

**Method:** `GET`  
**Auth:** ✅ Bearer Token (semua role)

### Query Parameters (Opsional)

| Parameter | Tipe | Keterangan |
|-----------|------|-----------|
| `search` | String | Filter by nama_barang atau kode_barang (LIKE %...%) |

**Contoh:** `GET /api/barang?search=indomie`

### Output Sukses (200 OK)

```json
[
  {
    "id_barang": 5,
    "id_warung": 1,
    "kode_barang": "BRG-001",
    "nama_barang": "Indomie Goreng",
    "stok": 48,
    "stok_minimum": 10,
    "harga_beli": 2800,
    "harga_jual": 3500,
    "stok_menipis": false,
    "Kategori": { "nama_kategori": "Mie Instan" }
  }
]
```

**Catatan field tambahan:** `stok_menipis` (boolean) = `true` jika `stok <= stok_minimum`. Field ini dihitung di controller, bukan di database.

### Error Handling

| Kondisi | Status | Response Body |
|---------|--------|---------------|
| Tidak ada token | 401 | `{ "message": "Token tidak ditemukan" }` |
| Kesalahan server | 500 | `{ "message": "Gagal mengambil data barang", "error": "..." }` |

---

## API-5: POST /api/barang

**Deskripsi:** Menambahkan barang baru ke warung yang sedang login.

**Method:** `POST`  
**Auth:** ✅ Bearer Token (hanya role: `pemilik` atau `admin`)

### Input (Request Body)

```json
{
  "kode_barang": "BRG-002",
  "nama_barang": "Teh Botol Sosro 450ml",
  "id_kategori": 2,
  "stok": 100,
  "stok_minimum": 10,
  "harga_beli": 4000,
  "harga_jual": 5000
}
```

| Field | Tipe | Wajib | Keterangan |
|-------|------|-------|-----------|
| `kode_barang` | String | ✅ | Unik per warung (bukan global) |
| `nama_barang` | String | ✅ | Nama barang |
| `id_kategori` | Integer | ❌ | Opsional; null jika tidak dikategori |
| `stok` | Integer | ❌ | Default: 0 |
| `stok_minimum` | Integer | ❌ | Default: 5; untuk trigger alert stok menipis |
| `harga_beli` | Decimal | ❌ | Default: 0 |
| `harga_jual` | Decimal | ✅ | Wajib untuk transaksi POS |

### Output Sukses (201 Created)

```json
{
  "message": "Barang berhasil ditambahkan",
  "data": {
    "id_barang": 15,
    "id_warung": 1,
    "kode_barang": "BRG-002",
    "nama_barang": "Teh Botol Sosro 450ml",
    "stok": 100,
    "stok_minimum": 10,
    "harga_beli": 4000,
    "harga_jual": 5000
  }
}
```

### Error Handling

| Kondisi | Status | Response Body |
|---------|--------|---------------|
| Role kasir mencoba tambah barang | 403 | `{ "message": "Akses ditolak untuk role ini" }` |
| `kode_barang` / `nama_barang` kosong | 400 | `{ "message": "Kode barang dan nama barang wajib diisi" }` |
| Kode barang duplikat dalam warung | 400 | `{ "message": "Kode barang sudah digunakan di warung ini" }` |
| Kesalahan server | 500 | `{ "message": "Gagal menambah barang", "error": "..." }` |

---

## API-6: POST /api/pembelian

**Deskripsi:** Mencatat restock/pembelian barang dari supplier. Menambah stok barang secara otomatis.

**Method:** `POST`  
**Auth:** ✅ Bearer Token (hanya role: `pemilik` atau `admin`)

### Input (Request Body)

```json
{
  "id_supplier": 2,
  "items": [
    { "id_barang": 5, "jumlah": 50, "harga_beli": 2800 },
    { "id_barang": 12, "jumlah": 24, "harga_beli": 2500 }
  ]
}
```

| Field | Tipe | Wajib | Keterangan |
|-------|------|-------|-----------|
| `id_supplier` | Integer | ✅ | Harus supplier milik warung yang login |
| `items` | Array | ✅ | Minimal 1 item |
| `items[].id_barang` | Integer | ✅ | Harus barang milik warung yang login |
| `items[].jumlah` | Integer | ✅ | Jumlah barang yang dibeli |
| `items[].harga_beli` | Decimal | ❌ | Jika tidak diisi, gunakan `harga_beli` dari data barang |

### Output Sukses (201 Created)

```json
{
  "message": "Pembelian berhasil dicatat, stok bertambah",
  "data": {
    "id_pembelian": 7,
    "supplier": "PT Indofood Distribusi",
    "items": [
      { "id_barang": 5, "nama_barang": "Indomie Goreng", "jumlah": 50, "harga_beli": 2800, "subtotal": 140000 }
    ],
    "total": 200000
  }
}
```

### Error Handling

| Kondisi | Status | Response Body |
|---------|--------|---------------|
| Role kasir mencoba restock | 403 | `{ "message": "Akses ditolak untuk role ini" }` |
| Supplier tidak dipilih | 400 | `{ "message": "Supplier wajib dipilih" }` |
| Daftar barang kosong | 400 | `{ "message": "Daftar barang tidak boleh kosong" }` |
| Supplier tidak ditemukan / milik warung lain | 404 | `{ "message": "Supplier tidak ditemukan" }` |
| Barang tidak ditemukan / milik warung lain | 404 | `{ "message": "Barang dengan id {id} tidak ditemukan" }` |
| Kesalahan server | 500 | `{ "message": "Gagal mencatat pembelian", "error": "..." }` |

---

## API-7: GET /api/laporan/penjualan

**Deskripsi:** Mengambil laporan penjualan dengan opsional filter rentang tanggal.

**Method:** `GET`  
**Auth:** ✅ Bearer Token (hanya role: `pemilik` atau `admin`)

### Query Parameters (Opsional)

| Parameter | Tipe | Keterangan |
|-----------|------|-----------|
| `dari` | Date (YYYY-MM-DD) | Tanggal mulai laporan |
| `sampai` | Date (YYYY-MM-DD) | Tanggal akhir laporan |

**Contoh:** `GET /api/laporan/penjualan?dari=2026-10-01&sampai=2026-10-31`

### Output Sukses (200 OK)

```json
{
  "ringkasan": {
    "total_penjualan": 1250000,
    "jumlah_transaksi": 45
  },
  "data": [...]
}
```

### Error Handling

| Kondisi | Status | Response Body |
|---------|--------|---------------|
| Role kasir mengakses | 403 | `{ "message": "Akses ditolak untuk role ini" }` |
| Kesalahan server | 500 | `{ "message": "Gagal mengambil laporan penjualan", "error": "..." }` |
