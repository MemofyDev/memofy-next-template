# Arsitektur

Next.js (App Router) + TypeScript, UI Astryx, backend di Route Handler dengan SQLite (`node:sqlite`).

## Layer

```
browser:  presentation ──> (Services) ──> composition.ts ──> POST /api/rpc/<service.method>
server:   app/api ──> server ──> application ──> domain <── infrastructure/sqlite
                                   composition.server.ts merakit semuanya
```

| Folder | Isi |
| --- | --- |
| `src/domain` | entity, validasi, port repository. TS murni |
| `src/application` | use case (`*Service.ts`), menerima port lewat parameter; berjalan di server |
| `src/infrastructure` | `sqlite/` (database, repository, auth), `http/` (klien dan gateway login), `seed`, `demoAnalytics` |
| `src/server` | `rpc.ts` (method, hak akses, skema), `schema.ts`, `http.ts` |
| `src/presentation` | halaman, komponen, hook, layout |
| `src/app` | halaman Next.js, `api/`, CSS, `providers.tsx`, `error.tsx` |

## Alur

1. `providers.tsx` memanggil `createServices`, lalu memeriksa sesi lewat `GET /api/auth/me`.
2. `app/(dashboard)/layout.tsx` memasang `DashboardLayout` (shell, penjagaan login dan peran).
3. Halaman memanggil `services.x.y(...)`; di browser itu proxy ke `/api/rpc/x.y`.
4. Route memeriksa sesi, `server/rpc.ts` memeriksa hak akses dan bentuk input, lalu menjalankan use case.
5. `ValidationError` menjadi 422 dan di browser kembali menjadi `ValidationError`, sehingga `useEntityForm` menampilkannya per field.

## Komponen bersama

`Page`, `ErrorState`, `AsyncStatus`, `FormDialog`, `ArticleStatusLabel`; hook `useAsync`, `useEntityForm`, `useConfirmDelete`.

## Penanganan error

- Gagal memuat data: `useAsync` menampilkannya lewat `AsyncStatus`/`Banner`.
- Error saat render: `app/(dashboard)/error.tsx` (sidebar tetap ada) dan `app/error.tsx`.

## Keputusan

- RPC satu route, bukan REST per entity: kontrak `Services` sama di browser dan server. Konsumen luar memakai `app/api/public/*` (REST baca saja) lewat `publicContentService`.
- SQLite bawaan Node: tanpa dependency dan tanpa server database. Butuh disk persisten dan satu instance; untuk serverless (mis. Vercel) tulis adapter port ke Postgres.
- Halaman tetap dirender di client setelah sesi diperiksa.
- Filter dan paginasi dikerjakan di memori; pindahkan ke query saat data besar.
- Menu CRUD sederhana digerakkan data (`domain/resources.ts`), bukan satu modul per menu.
