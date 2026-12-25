# memofy-next-template

Next.js (App Router) + TypeScript + [Astryx](https://github.com/meta/astryx), Clean Architecture.

## Membuat proyek dari template

Klik **Use this template** di GitHub, atau:

```sh
gh repo create proyek-saya --template MemofyDev/memofy-next-template --private --clone
```

## Menjalankan

```sh
nvm use          # Node 24
npm install
cp .env.example .env.local   # isi ADMIN_PASSWORD (min. 8)
npm run dev      # http://localhost:3000
```

Masuk dengan `ADMIN_EMAIL` dan `ADMIN_PASSWORD`. Akun lain dibuat di menu Pengguna.

## Memakai template

1. `name` di `package.json`, `metadata.title` di `src/app/layout.tsx`, dan `LICENSE`.
2. Nama situs bawaan di `src/domain/settings.ts`.
3. Data contoh di `src/infrastructure/seed.ts`.
4. `demoAnalytics.ts`: ganti dengan layanan analitik Anda.

Backend: Route Handler Next.js, SQLite (`data/cms.db`), login cookie dengan hak akses per peran. Kontrak di `docs/DATA.md`.

SQLite butuh server dengan disk persisten (VPS, container dengan volume) dan satu instance. Untuk Vercel atau serverless lain, ganti adapter di `src/infrastructure/sqlite/` dengan database terkelola. Trafik dasbor masih simulasi.

Situs publik membaca konten terbit lewat `GET /api/public/articles` dan `/api/public/pages` (lihat `docs/DATA.md`).

## Deploy, backup, test

```sh
DOMAIN=cms.contoh.com docker compose up -d --build   # HTTPS lewat Caddy
npm run backup
npm run build && npm run test:e2e                    # butuh Google Chrome
```

Modul: Ganti kata sandi, Dasbor, Artikel, Halaman, Kategori, Tag, Media, Tugas editorial, Komentar, Pelanggan, Kampanye, Pengguna, Pengaturan.

Dokumentasi teknis: `docs/`. Aturan kontribusi: `AGENTS.md`, `DESIGN.md`.

## Lisensi

[MIT](LICENSE) © 2026 Memofy Dev Studio.
