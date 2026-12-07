# Dokumen RPL — UI/UX Design
**Proyek:** WarungPro (Sistem Manajemen Toko Multi-Tenant)  
**Bobot:** 15%

---

## Halaman-Halaman Aplikasi

Aplikasi WarungPro memiliki 10 halaman utama:

| Route | Halaman | Role yang Bisa Akses |
|-------|---------|---------------------|
| `/daftar-warung` | Daftar Warung | Publik |
| `/login` | Login | Publik |
| `/dashboard` | Dashboard | Semua login |
| `/barang` | Data Barang | Semua login (CRUD: pemilik/admin) |
| `/kategori` | Kategori Barang | Semua login (CRUD: pemilik/admin) |
| `/supplier` | Data Supplier | Semua login (CRUD: pemilik/admin) |
| `/pos` | POS Kasir | Semua login |
| `/pembelian` | Pembelian/Restock | Semua login (tambah: pemilik/admin) |
| `/laporan` | Laporan | pemilik/admin |
| `/pengguna` | Manajemen Pengguna | pemilik saja |
| `/profil` | Profil Warung | Semua login (edit: pemilik) |

---

## Wireframe 1 — Halaman Login

```
┌─────────────────────────────────────────────────────────────┐
│                        WarungPro                            │
│                     [Browser Titlebar]                      │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│                                                             │
│           ┌───────────────────────────────┐                │
│           │       Login WarungPro         │                │
│           │                               │                │
│           │  ┌─────────────────────────┐  │                │
│           │  │  Username               │  │                │
│           │  └─────────────────────────┘  │                │
│           │                               │                │
│           │  ┌─────────────────────────┐  │                │
│           │  │  Password          [👁] │  │                │
│           │  └─────────────────────────┘  │                │
│           │                               │                │
│           │  ┌─────────────────────────┐  │                │
│           │  │  [ERROR STATE]: Pesan   │  │  ← Muncul jika │
│           │  │  error tampil di sini   │  │    login gagal │
│           │  └─────────────────────────┘  │                │
│           │                               │                │
│           │  ┌─────────────────────────┐  │                │
│           │  │        LOGIN            │  │  ← Tombol      │
│           │  └─────────────────────────┘  │                │
│           │                               │                │
│           │  Belum punya warung?          │                │
│           │  [Daftar di sini]             │  ← Link        │
│           └───────────────────────────────┘                │
│                                                             │
│                                                             │
└─────────────────────────────────────────────────────────────┘

State: Loading (saat submit)
┌───────────────────────────────┐
│  ┌─────────────────────────┐  │
│  │        LOADING...       │  │  ← Tombol disabled saat proses
│  └─────────────────────────┘  │
└───────────────────────────────┘

State: Error (login gagal)
┌───────────────────────────────┐
│  ┌─────────────────────────┐  │
│  │ ⚠ Login gagal, akun    │  │
│  │   tidak ditemukan       │  │  ← Background merah muda
│  └─────────────────────────┘  │
└───────────────────────────────┘
```

**Elemen UI Login:**
| Elemen | Tipe | Keterangan |
|--------|------|-----------|
| Form Card | Container | Centered, shadow, max-width 384px |
| Input Username | text input | Placeholder "Username" |
| Input Password | password input | Placeholder "Password" |
| Error Banner | div | bg-red-50, text-red-600; muncul jika `error !== ''` |
| Tombol Login | button[type=submit] | Full width, teal; tidak ada `disabled` state eksplisit |
| Link Daftar | anchor | Mengarah ke `/daftar-warung` |

---

## Wireframe 2 — Halaman Data Barang

```
┌─────────────────────────────────────────────────────────────────┐
│  [≡] WarungPro  │  Dashboard │ Barang │ Supplier │ POS │ ...   │
├──────────────────┬──────────────────────────────────────────────┤
│                  │                                              │
│   SIDEBAR        │   Data Barang            [+ Tambah Barang]  │
│   ─────────      │   (tombol muncul hanya jika pemilik/admin)  │
│   Dashboard      │                                              │
│   Barang ◄───    │  ┌──────────────────────────────────────┐   │
│   Kategori       │  │ Kode  │ Nama    │Kat.│Stok│Harga│Aksi│  │
│   Supplier       │  ├──────────────────────────────────────┤   │
│   POS Kasir      │  │BRG-001│Indomie  │Mie │ 48 │3.500│✏ 🗑│  │
│   Pembelian      │  │BRG-002│Teh Botol│Min.│  3 │5.000│✏ 🗑│  │
│   Laporan        │  │       │         │    │    │     │    │   │
│   Pengguna       │  │  [STOK MENIPIS: row background merah]│   │
│   Profil         │  │BRG-003│Aqua 600 │Min.│  2 │3.000│✏ 🗑│  │
│                  │  └──────────────────────────────────────┘   │
│                  │    ⚠ Barang dengan baris merah = stok       │
│                  │      menipis (stok ≤ stok_minimum)          │
│                  │                                              │
│                  │  [STATE: Form Tambah Barang — muncul di atas]│
│                  │  ┌──────────────────────────────────────┐   │
│                  │  │ Kode Barang* │ Nama Barang*          │   │
│                  │  │─────────────┼───────────────────────│   │
│                  │  │ Pilih Kat.  │ Stok  │ Stok Min.     │   │
│                  │  │─────────────┼───────┼────────────────│   │
│                  │  │ Harga Beli  │ Harga Jual*            │   │
│                  │  │─────────────┴───────────────────────│   │
│                  │  │  [Tambah / Simpan Perubahan]  [Batal]│   │
│                  │  └──────────────────────────────────────┘   │
│                  │                                              │
└──────────────────┴──────────────────────────────────────────────┘

Error State (kode duplikat):
  → alert() muncul: "Kode barang sudah digunakan di warung ini"

State Kasir (tidak bisa edit):
  → Kolom "Aksi" tidak tampil
  → Tombol "+ Tambah Barang" tidak tampil
  → Hanya bisa melihat tabel
```

**Elemen UI Data Barang:**
| Elemen | Tipe | Kondisi Tampil |
|--------|------|---------------|
| Tombol "+ Tambah Barang" | button | Hanya jika `role === 'pemilik' \|\| 'admin'` |
| Form tambah/edit | form | Toggle lewat `showForm` state |
| Tabel barang | table | Selalu tampil |
| Baris merah (`bg-red-50`) | tr style | Jika `stok_menipis === true` |
| Badge "Menipis" | span | Muncul di kolom Stok jika stok menipis |
| Kolom Aksi (Edit/Hapus) | td | Hanya jika `bisaKelola === true` |

---

## Wireframe 3 — Halaman POS Kasir

```
┌─────────────────────────────────────────────────────────────────┐
│  [≡] WarungPro                                                  │
├──────────────────┬──────────────────────────────────────────────┤
│                  │  POS Kasir                                   │
│   SIDEBAR        │  Cari barang, masukkan ke keranjang         │
│                  │                                              │
│                  │  ┌──────────────────────┐  ┌─────────────┐  │
│                  │  │ [ERROR]: Pesan error │  │ Ringkasan   │  │
│                  │  └──────────────────────┘  │             │  │
│                  │                             │ Total       │  │
│                  │  ┌───────────────────┐      │ Rp 10.000   │  │
│                  │  │ Cari / scan brg.. │      │             │  │
│                  │  └───────────────────┘      │ Uang Bayar  │  │
│                  │                             │ [       ]   │  │
│                  │  [Dropdown hasil cari]      │             │  │
│                  │  ┌────────────────────┐     │ Kembalian   │  │
│                  │  │ Indomie (48 ada)   │     │ Rp 40.000   │  │
│                  │  │ Teh Botol (3 ada)  │     │             │  │
│                  │  └────────────────────┘     │ ┌─────────┐ │  │
│                  │                             │ │ Bayar & │ │  │
│                  │  ┌─────────────────────┐    │ │ Cetak   │ │  │
│                  │  │ Barang │Qty│Harga│Sub│    │ └─────────┘ │  │
│                  │  ├──────────────────────    │             │  │
│                  │  │ Indomie│ 2 │3500 │7000│  │ [DISABLED]  │  │
│                  │  │ Teh    │ 1 │5000 │5000│  │ jika loading│  │
│                  │  ├───────────────────────   └─────────────┘  │
│                  │  │(kosong: "Keranjang masih kosong")│         │
│                  │  └──────────────────────────────────┘        │
│                  │                                              │
└──────────────────┴──────────────────────────────────────────────┘

State: Struk (setelah bayar berhasil)
┌──────────────────────────────────────────────┐
│  Transaksi Berhasil                          │
│  #42 — 28 Oktober 2026, 13:45               │
│  ──────────────────────────────             │
│  Indomie Goreng x2              Rp7.000     │
│  Teh Botol x1                   Rp5.000     │
│  ──────────────────────────────             │
│  Total                          Rp10.000    │
│  Bayar                          Rp50.000    │
│  Kembalian                      Rp40.000    │
│  ┌────────────────────────────────┐         │
│  │        Transaksi Baru          │         │
│  └────────────────────────────────┘         │
└──────────────────────────────────────────────┘
```

---

## User Flow 1 — Alur Transaksi POS Kasir

```
[MULAI]
   │
   ▼
Kasir buka halaman /pos
   │
   ▼
Daftar barang termuat dari API GET /api/barang
   │
   ▼
Kasir ketik nama/kode barang di kolom search
   │
   ├──[Barang tidak ditemukan]──→ Tampilkan "Barang tidak ditemukan"
   │                               (kembali ke search)
   │
   ├──[Stok barang = 0]──→ Tampilkan error: "Stok {nama} habis"
   │
   ▼
Klik barang → tambah ke keranjang
   │
   ▼
[Apakah barang sudah ada di keranjang?]
   │
   ├──[Ya]── Cek: jumlah + 1 > stok tersedia?
   │            ├──[Ya]── Error: "Stok tidak cukup (sisa: N)"
   │            └──[Tidak]── Tambah quantity +1
   │
   └──[Tidak]── Tambah item baru ke keranjang (qty: 1)
   │
   ▼
[Kasir dapat ubah quantity manual / hapus item]
   │
   ├──[Ubah qty > stok]── Error: "Stok tidak cukup"
   └──[qty < 1]── Hapus item dari keranjang
   │
   ▼
Total dihitung otomatis (real-time)
   │
   ▼
Kasir isi kolom "Uang Bayar"
   │
   ├──[bayar < total]── Kembalian tampil merah negatif
   │                     Tombol bayar tetap aktif tapi validasi di handleBayar()
   │
   ▼
Klik "Bayar & Cetak Struk"
   │
   ▼
[Validasi frontend]
   │
   ├──[Keranjang kosong]── Error: "Keranjang masih kosong" → BERHENTI
   │
   ├──[bayar < total]── Error: "Uang bayar kurang dari total belanja" → BERHENTI
   │
   ▼
Kirim POST /api/penjualan ke backend
   │
   ▼
[Backend validasi & proses]
   │
   ├──[Stok tidak cukup (race condition)]── Error 400 → Tampilkan pesan error
   │
   ├──[Token expired]── Error 401 → Redirect ke /login
   │
   ├──[Server error]── Error 500 → Tampilkan "Transaksi gagal"
   │
   ▼
Transaksi berhasil (201 Created)
   │
   ▼
Tampilkan halaman STRUK
(id, tanggal, daftar item, total, bayar, kembalian)
   │
   ▼
Klik "Transaksi Baru"
   │
   ▼
Reset keranjang, refresh daftar barang
   │
   ▼
[SELESAI — kembali ke awal POS]
```

---

## User Flow 2 — Alur Login

```
[MULAI]
   │
   ▼
User buka /login
   │
   ▼
Isi username dan password
   │
   ▼
Klik tombol "Login"
   │
   ▼
POST /api/auth/login
   │
   ├──[Username tidak ditemukan]── Error 401 → Tampilkan error banner merah
   │
   ├──[Password salah]── Error 401 → Tampilkan error banner merah
   │
   ├──[Server error]── Error 500 → Tampilkan pesan generik
   │
   ▼
Login berhasil → Token + data user disimpan ke localStorage
   │
   ▼
Redirect ke /dashboard
   │
   ▼
[SELESAI]
```

---

## Konsistensi Desain & Error State

| Aturan Desain | Implementasi |
|---------------|-------------|
| **Warna utama**: Teal (teal-700, teal-900) | Digunakan di semua header, tombol utama, link |
| **Error state**: background merah muda | `bg-red-50 text-red-600` untuk semua pesan error |
| **Stok menipis**: highlight baris merah | `bg-red-50` pada baris tabel + badge "Menipis" |
| **Tombol disabled saat loading** | `disabled={loading}` + `opacity-50` pada tombol Bayar |
| **Kembalian negatif = merah** | `text-red-600` jika `kembalian < 0` |
| **Responsive** | Semua halaman menggunakan Tailwind responsive classes (sm:, lg:) |
| **Mobile-first** | POS: panel ringkasan di atas pada mobile (`order-1`), tabel di bawah |
| **Role-based UI** | Tombol tambah/edit/hapus hanya tampil untuk `pemilik`/`admin` |
| **Protected routes** | Semua halaman (kecuali login & daftar) dibungkus `<ProtectedRoute>` |
