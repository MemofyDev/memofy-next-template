# Data

Bentuk entity ada di `src/domain/*.ts` (sumber kebenaran; jangan disalin ke sini).

## Database

SQLite di `data/cms.db` (ubah dengan `DATABASE_PATH`).

| Tabel | Isi |
| --- | --- |
| `records` | semua entity: `(collection, id, data JSON)`; koleksi: `articles`, `categories`, `media`, `members`, `tasks`, `taskViews`, `settings`, dan id resource |
| `credentials` | salt dan hash scrypt per pengguna |
| `sessions` | hash token sesi dan kedaluwarsa (8 jam) |
| `meta` | penanda data contoh sudah ditulis |

Data contoh (`infrastructure/seed.ts`) ditulis sekali saat database baru. Hapus folder `data/` untuk mengulang. Belum ada migrasi: mengubah bentuk entity bisa membuat data lama tidak cocok.

## API

| Permintaan | Respons |
| --- | --- |
| `POST /api/auth/login` `{email, password}` | `User` dan cookie `cms.session` (HttpOnly, SameSite=Strict, Secure di produksi). Gagal: 401; terkunci: 409 |
| `GET /api/auth/me` | `User` atau `null` |
| `POST /api/auth/logout` `{}` | 204 |
| `POST /api/rpc/<service.method>` `[argumen]` | hasil JSON. Daftar method: `src/server/rpc.ts` |

### API publik (tanpa login, hanya `GET`, CORS terbuka, cache 60 detik)

| Permintaan | Respons |
| --- | --- |
| `/api/public/articles?category=&page=1&pageSize=10` | `{items, total, page}`; item: `title, slug, category, updatedAt, imageId`; `pageSize` maks. 50 |
| `/api/public/articles/<slug>` | item di atas plus `body` |
| `/api/public/pages` | `[{title, slug, updatedAt}]` |
| `/api/public/pages/<slug>` | `{title, slug, body, updatedAt}` |
| `/api/public/media/<imageId>` | berkas gambar; hanya yang dipakai artikel terbit |

Hanya konten berstatus terbit; selain itu 404. `body` adalah teks polos: tampilkan sebagai teks, jangan sebagai HTML.

## Deploy

```sh
# .env.local berisi ADMIN_EMAIL dan ADMIN_PASSWORD
DOMAIN=cms.contoh.com docker compose up -d --build
```

Caddy mengurus HTTPS dan `X-Forwarded-For`; database ada di volume `cms-data`.

## Backup

```sh
npm run backup                                      # lokal, ke data/cms.db.<waktu>.bak
docker compose exec app node scripts/backup.mjs     # di container
docker compose cp app:/app/data ./backup            # salin keluar dari volume
```

Memulihkan: hentikan aplikasi, ganti `cms.db` dengan berkas backup, hapus `cms.db-wal` dan `cms.db-shm`, jalankan lagi.

## Error RPC

Error: 400 input salah, 401 belum masuk, 403 tidak berhak, 404 method tak dikenal, 409 aturan bisnis, 422 `{errors: {field: pesan}}`.

Semua `POST` wajib `Content-Type: application/json`. Cookie `Secure` berarti produksi harus di belakang HTTPS.

## Akun

Admin pertama dibuat dari `ADMIN_EMAIL` dan `ADMIN_PASSWORD` bila belum ada admin aktif yang punya kata sandi. Akun lain dibuat di menu Pengguna. Mengubah kata sandi memutus sesi pengguna itu; menonaktifkan atau menghapus pengguna langsung mencabut aksesnya.
