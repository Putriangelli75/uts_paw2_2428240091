# Dokumentasi RESTful API Kebun Bibit

## 1. Konsep Embedding dan Referencing

### Embedding
Digunakan untuk menyimpan data yang saling berhubungan dalam satu dokumen (subdokumen), sehingga data dapat diakses secara langsung tanpa melakukan relasi antarkoleksi.

### Referencing
Digunakan untuk menghubungkan data dari koleksi yang berbeda menggunakan ObjectId sebagai referensi. Dengan demikian, data dapat dipisahkan agar tidak terjadi duplikasi dan lebih mudah dikelola.

## 2. Daftar Pengujian Endpoint API

| No | Request | Status Diharapkan | Status Didapat | Sesuai |
|---:|---|---|---|:---:|
| 1 | `POST /kebun` | 201 | 201 | Ya |
| 2 | `POST /kebun` dengan kode yang sama | 409 | 409 | Ya |
| 3 | `GET /kebun` | 200 | 200 | Ya |
| 4 | `POST /bibit` | 201 | 201 | Ya |
| 5 | `POST /bibit` dengan nilai unik yang sama | 409 | 409 | Ya |
| 6 | `POST /bibit` tanpa teks | 400 + detail | 400 + detail | Ya |
| 7 | `POST /bibit` dengan angka di bawah minimum | 400 | 400 | Ya |
| 8 | `GET /bibit` | 200, array | 200 | Ya |
| 9 | `GET /bibit?jenis=sayur` | 200, hanya data yang cocok | 200 | Ya |
| 10 | `GET /bibit?jenis=tidak_ada` | 200, array kosong (`[]`) | 200, [] | Ya |
| 11 | `GET /bibit?sort=stok` | 200, urut menaik | 200 | Ya |
| 12 | `GET /bibit/:id` | 200, referensi ter-*populate* | 200 | Ya |
| 13 | `GET /bibit/:id` (ID tidak ada) | 404 | 404 | Ya |
| 14 | `GET /bibit/abc` | 400 | 400 | Ya |
| 15 | `GET /rute-tidak-ada` | 404 | 404 | Ya |

## 3. Cara Menjalankan Aplikasi

### A. Persiapan
Pastikan perangkat sudah menginstal:
- Node.js
- npm
- MongoDB

### B. Clone atau Buka Project
Buka folder project melalui Visual Studio Code atau terminal.

### C. Instalasi Dependencies
Jalankan perintah berikut:

```bash
npm install
```

### D. Konfigurasi Environment
Buat file `.env` pada direktori utama project dan sesuaikan konfigurasi MongoDB.
`CORS_ORIGIN` wajib berisi satu origin frontend yang eksplisit (tanpa path atau
wildcard); deployment production wajib memakai origin HTTPS. `ADMIN_USER_IDS`
adalah daftar MongoDB ObjectId user yang diizinkan mengubah data bersama.
Nilai kosong menonaktifkan seluruh operasi tulis dengan respons konfigurasi
`503`, bukan membuka akses tulis.

Contoh:

```env
PORT=3000
NODE_ENV=development
DB_URI=mongodb://127.0.0.1:27017/paw2uts
JWT_SECRET=isi-dengan-secret-acak-minimal-32-byte
CORS_ORIGIN=http://localhost:5173
ADMIN_USER_IDS=
```

Gunakan secret acak minimal 32 byte dan jangan commit file `.env`. Contoh untuk
membuat secret:

```bash
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

### E. Menjalankan Server
Jalankan perintah:

```bash
npm run dev
```

Jika berhasil, server akan berjalan pada:

```text
http://localhost:3000
```

### F. Pengujian API
Buka aplikasi Postman, kemudian lakukan pengujian endpoint berikut:

- `POST /kebun` untuk menambahkan data kebun.
- `GET /kebun` untuk menampilkan seluruh data kebun.
- `POST /bibit` untuk menambahkan data bibit.
- `GET /bibit` untuk menampilkan seluruh data bibit.
- `GET /bibit/:id` untuk menampilkan detail bibit berdasarkan ID.

Pastikan MongoDB sudah berjalan sebelum melakukan pengujian API.

## 4. Autentikasi

- `POST /auth/register` dengan `{ "name": "...", "email": "...", "password": "..." }`
  mendaftarkan user dan mengembalikan JWT.
- `POST /auth/login` dengan `{ "email": "...", "password": "..." }` mengembalikan JWT.
- `GET /auth/me` membutuhkan header `Authorization: Bearer <token>`.
- Operasi tulis `/bibit` dan `/kebun` juga membutuhkan header tersebut; endpoint baca tetap publik.
- Password disimpan sebagai hash scrypt, bukan teks biasa. Token berlaku selama satu jam.
- Operasi tulis kebun/bibit hanya dapat dilakukan akun yang ObjectId-nya tercantum
  di `ADMIN_USER_IDS`; Bearer authentication tetap diwajibkan.
- Endpoint register publik selalu membuat akun biasa. Field `role` dari request
  tidak memberikan hak admin. Auth register dibatasi 5 percobaan per IP per 15 menit
  dan login dibatasi 10 percobaan per IP per 15 menit (per instance server).

### Bootstrap admin pertama dan deployment production

1. Deploy backend dengan `CORS_ORIGIN` berisi origin frontend production yang
   tepat dan HTTPS, `NODE_ENV=production`, serta `ADMIN_USER_IDS` kosong.
   Selama allowlist kosong, endpoint tulis akan menjawab `503`.
2. Owner mendaftarkan akun tepercaya melalui `POST /auth/register` dengan
   `{ "name": "...", "email": "...", "password": "..." }`. Pendaftaran ini
   **tidak** otomatis memberi hak admin.
3. Salin `user.id` dari respons register, atau panggil `GET /auth/me` memakai
   token hasil register dan salin `user.id`. ID harus merupakan ObjectId 24 digit
   heksadesimal milik user yang sudah ada di database.
4. Tetapkan `ADMIN_USER_IDS=<user.id>` pada secret/environment backend. Beberapa
   admin dapat dipisahkan dengan koma. Restart/redeploy backend agar konfigurasi
   diterapkan. Hapus ID dari konfigurasi untuk mencabut akses; akun harus tetap ada
   di MongoDB untuk memperoleh akses.

Setelah deployment, panggil `POST /auth/login` untuk memperoleh Bearer token admin
dan kirim `Authorization: Bearer <token>` pada setiap POST/PUT/DELETE data bersama.
Batasi akses operasional ke akun tepercaya; jangan memasukkan ID admin berdasarkan
email atau input publik. `npm run seed` menghapus lalu mengganti seluruh koleksi
kebun dan bibit dan karena itu ditolak ketika `NODE_ENV=production`.

## Deploy ke Vercel

Gunakan dua Vercel project dari repository ini agar backend Node/Express dan
frontend Vite dapat dideploy serta dikonfigurasi secara terpisah. Deploy branch
yang sama untuk keduanya.

### Project backend

- **Root Directory:** repository root (`.`), bukan `frontend`.
- **Framework Preset:** Other. Biarkan Build Command dan Output Directory kosong;
  Vercel akan memasang dependency root dan menjalankan function
  `api/index.js` dan `api/[...path].js`. Endpoint Express tersedia di bawah
  prefix `/api`.
- **Environment Variables (Production):**
  - `DB_URI`: connection string MongoDB Atlas.
  - `JWT_SECRET`: nilai acak minimal 32 byte; buat secara lokal dengan
    `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`.
  - `ADMIN_USER_IDS`: kosong saat bootstrap pertama; isi dengan ObjectId admin
    setelah akun admin didaftarkan dan backend di-deploy.
  - `CORS_ORIGIN`: origin frontend production yang persis, misalnya
    `https://nama-frontend.vercel.app` (tanpa path atau slash di akhir).
  - `NODE_ENV`: `production`.

### Project frontend

- **Root Directory:** `frontend`.
- **Framework Preset:** Vite; Build Command `npm run build`; Output Directory
  `dist`; Install Command `npm install`.
- **Environment Variable (Production):** `VITE_API_BASE_URL` adalah URL API
  backend, misalnya `https://nama-backend.vercel.app/api` (tanpa slash di akhir).
  Setiap perubahan environment variable frontend memerlukan redeploy karena
  nilainya dimasukkan saat build.

Vite tetap memakai proxy `/api` ke backend lokal saat development; jangan set
`VITE_API_BASE_URL` secara lokal kecuali ingin menguji backend remote. Setelah
domain frontend ditetapkan, samakan nilainya persis dengan `CORS_ORIGIN` backend.
Preview frontend dengan origin berbeda perlu origin tersebut diizinkan backend
sebelum browser dapat mengakses API.

Di MongoDB Atlas, buat database user khusus aplikasi dengan hak minimum dan
tambahkan egress IP backend pada **Network Access**. Jika Vercel project memiliki
static outbound IP, izinkan IP tersebut; tanpa egress IP tetap, Vercel dapat
menggunakan alamat yang berubah-ubah, sehingga gunakan opsi konektivitas/IP
outbound stabil yang tersedia untuk paket Vercel sebelum membuka akses jaringan
lebih luas. Jangan pernah memasukkan kredensial database atau JWT secret ke
frontend, Git, maupun chat.

Saat bootstrap, deploy backend dengan `ADMIN_USER_IDS` kosong, daftarkan akun
tepercaya melalui API, lalu tambahkan `user.id` dari respons register ke
`ADMIN_USER_IDS` dan redeploy backend. Setelah itu deploy frontend dengan
`VITE_API_BASE_URL` production. Verifikasi endpoint
`GET https://nama-backend.vercel.app/api/` dan login frontend.
