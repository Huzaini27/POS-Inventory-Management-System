# Dokumen RPL — Architecture Diagram
**Proyek:** WarungPro (Sistem Manajemen Toko Multi-Tenant)  
**Bobot:** 20%

---

## 1. Gambaran Arsitektur Sistem (Amung) true

Sistem WarungPro menggunakan pola **Layered Architecture (3-Tier)** yang diimplementasikan dengan pendekatan **MVC (Model-View-Controller)** di sisi backend dan **SPA (Single-Page Application)** di sisi frontend.

```
┌─────────────────────────────────────────────────┐
│           PRESENTATION LAYER (Tier 1)           │
│                                                 │
│   React.js (Vite) — Single Page Application    │
│   ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐  │
│   │ Login  │ │POSKasir│ │Barang  │ │Laporan │  │
│   └────────┘ └────────┘ └────────┘ └────────┘  │
│        axios.js (HTTP Client + JWT Interceptor) │
└───────────────────────┬─────────────────────────┘
                        │ HTTP/REST (JSON)
                        ▼
┌─────────────────────────────────────────────────┐
│           APPLICATION LAYER (Tier 2)            │
│                                                 │
│   Express.js — REST API Server (Port 3001)      │
│                                                 │
│   ┌──────────────────────────────────────────┐  │
│   │               Routes Layer               │  │
│   │  /api/auth  /api/barang  /api/penjualan  │  │
│   │  /api/pembelian  /api/laporan  /api/user │  │
│   └──────────────┬───────────────────────────┘  │
│                  │                              │
│   ┌──────────────▼───────────────────────────┐  │
│   │            Middleware Layer              │  │
│   │  authMiddleware (JWT verify)             │  │
│   │  roleMiddleware (pemilik/admin/kasir)    │  │
│   │  Tenant Isolation (id_warung dari token) │  │
│   └──────────────┬───────────────────────────┘  │
│                  │                              │
│   ┌──────────────▼───────────────────────────┐  │
│   │           Controller Layer               │  │
│   │  authController  barangController        │  │
│   │  transaksiController pembelianController │  │
│   │  laporanController  userController       │  │
│   │  warungController   kategoriController   │  │
│   └──────────────┬───────────────────────────┘  │
└──────────────────┼──────────────────────────────┘
                   │ Sequelize ORM
                   ▼
┌─────────────────────────────────────────────────┐
│             DATA LAYER (Tier 3)                 │
│                                                 │
│   Sequelize ORM — Model Layer                   │
│   ┌────────┐ ┌───────┐ ┌──────────┐ ┌───────┐  │
│   │Warung  │ │ User  │ │  Barang  │ │Supplier│ │
│   └────────┘ └───────┘ └──────────┘ └───────┘  │
│   ┌──────────────┐ ┌─────────────────────────┐  │
│   │TransaksiPenj.│ │      Pembelian           │  │
│   └──────────────┘ └─────────────────────────┘  │
│                                                 │
│   MySQL Database (warung_db_v2, Port 3306)      │
└─────────────────────────────────────────────────┘
```

---

## 2. Diagram Alur Request (Request Flow)( Amung)

```
Browser/SPA
    │
    │  1. User akses halaman (misal: /pos)
    ▼
React Router (client-side routing)
    │
    │  2. Komponen React memanggil axios
    ▼
axios.js (Interceptor)
    │  → Otomatis sisipkan header: Authorization: Bearer <JWT>
    │  → Tangkap 401, redirect ke /login
    ▼
Express Server (localhost:3001)
    │
    ├─→  3. authRoutes.js  ──→ authController.js
    │         (tidak perlu middleware auth)
    │
    └─→  4. [Route lain] → authMiddleware
                │  → Verifikasi JWT
                │  → Ekstrak id_user, id_warung, role → req.user
                ▼
           roleMiddleware (jika diperlukan)
                │  → Cek role ada di allowedRoles[]
                ▼
           Controller
                │  → Semua query otomatis di-filter: WHERE id_warung = req.user.id_warung
                ▼
           Sequelize Model
                │
                ▼
           MySQL (warung_db_v2)
                │
                ▼ JSON Response
    Browser/SPA ←────────────────────────────────
```

---

## 3. Rationale (Alasan Pemilihan Arsitektur)

### Mengapa Layered Architecture (3-Tier)?

| Alasan | Penjelasan |
|--------|-----------|
| **Separation of Concerns** | Logika UI (React) terpisah sepenuhnya dari logika bisnis (Controller) dan akses data (Model/Sequelize). Jika tampilan diubah, backend tidak perlu disentuh. |
| **Kemudahan Maintenance** | Dengan folder `routes/`, `controllers/`, `models/`, `middleware/`, tiap developer bisa fokus pada layer-nya masing-masing tanpa mengganggu layer lain. |
| **Testability** | Controller dapat diuji secara mandiri (unit test) tanpa harus menjalankan UI, karena bisnis logic terisolasi di layer controller. |
| **Scalability** | Frontend dan Backend berjalan di port berbeda dan dapat di-deploy secara terpisah (frontend ke CDN, backend ke server node). |

### Mengapa MVC di Backend?

| Komponen | Peran dalam WarungPro |
|----------|----------------------|
| **Model** (Sequelize) | Mendefinisikan struktur tabel dan relasi antar entitas (Warung, User, Barang, dst) |
| **View** (JSON Response) | Tidak ada template HTML—output berupa JSON yang dikonsumsi React |
| **Controller** | Mengandung seluruh logika bisnis: validasi input, cek stok, hitung total, multi-tenant filtering |

### Mengapa Multi-Tenant dengan JWT + id_warung?

Setiap token JWT mengandung `{ id_user, id_warung, role }`. Setiap query database secara otomatis menambahkan `WHERE id_warung = req.user.id_warung`. Pendekatan ini memastikan **data antar warung tidak bisa saling bocor** tanpa memerlukan database terpisah per warung (lebih efisien untuk skala UMKM).

### Mengapa React + Vite (SPA)?

- Navigasi antar halaman tanpa full page reload → pengalaman kasir lebih cepat
- State management lokal (`useState`, `useContext`) cukup untuk skala proyek ini tanpa perlu Redux
- Tailwind CSS memungkinkan desain konsisten dan responsif (mobile-friendly untuk kasir yang pakai HP)

---

## 4. Technology Stack Summary

| Layer | Teknologi | Versi |
|-------|-----------|-------|
| Frontend | React.js + Vite | React 18 |
| HTTP Client | Axios | Latest |
| Styling | Tailwind CSS | v3 |
| Backend | Express.js | v4 |
| Authentication | JWT (jsonwebtoken) | 8h expiry |
| Password Hashing | bcrypt | salt 10 |
| ORM | Sequelize | v6 |
| Database | MySQL | 8.x |
| Env Config | dotenv | Latest |
| Dev Runner | concurrently | Latest |
