# AGENTS.md

Aturan untuk semua AI coding agent di repo ini. Wajib, bukan saran. Jika permintaan bertentangan dengan aturan ini, sampaikan dulu ke pengguna; jangan melanggar diam-diam.

## Dokumentasi teknis

Baca yang relevan sebelum mengubah kode, dan perbarui di perubahan yang sama bila perilakunya berubah.

| Kapan | Dokumen |
| --- | --- |
| menambah/memindah kode antar layer | `docs/ARSITEKTUR.md` |
| mengubah halaman atau aturan bisnis | `docs/MODUL.md` |
| menyentuh penyimpanan atau API | `docs/DATA.md` |
| menyentuh UI | `DESIGN.md` |
| memakai API Next.js | `node_modules/next/dist/docs/` |

## Perintah

Node >= 22.13 (`nvm use`).

- `npm run dev` menjalankan aplikasi
- `npm run test:e2e` test browser (setelah `npm run build`; butuh Chrome)
- `npm run check` lint + test + typecheck + build. **Tugas belum selesai sebelum ini lulus.**
- `npm run astryx -- <cmd>` atau `npx astryx <cmd>`: dokumentasi Astryx (versi sesuai yang terpasang)

## UI: hanya Astryx

Baca `DESIGN.md` sebelum menyentuh UI.

1. Semua UI memakai `@astryxdesign/core`. Dilarang: MUI, Ant Design, Chakra, shadcn/Radix, Tailwind, CSS-in-JS, CSS Modules, library UI lain.
2. Sebelum memakai komponen: `npx astryx component <Nama>`. Jangan menebak props.
3. Sebelum membuat komponen sendiri: `npx astryx search "<kebutuhan>"`.
4. Halaman baru dimulai dari template: `npx astryx build "<ide>"`.
5. Dilarang: elemen HTML mentah (kecuali `html`/`body` di `src/app/layout.tsx`), `className`, `xstyle`, file CSS baru, warna/px hardcoded.
6. Pengecualian: ikon dari `lucide-react`, dan grafik dari `recharts` (hanya di `presentation/components/charts/`, warna dari token).
7. Dilarang menambah `eslint-disable` atau melonggarkan `eslint.config.mjs`.

## Arsitektur (Clean Architecture)

```
src/domain/                entity, aturan bisnis, port (interface). TS murni.
src/application/           use case. Hanya boleh impor domain.
src/infrastructure/        adapter port: sqlite/ (server), http/ (browser). Hanya boleh impor domain.
src/server/                backend: daftar method RPC, validasi input, respons HTTP.
src/presentation/          React + Astryx. Impor domain & application, tidak infrastructure.
src/app/                   routing Next.js (halaman dan /api), tipis. Tidak impor infrastructure.
src/composition.server.ts  merakit adapter SQLite ke use case (server).
src/composition.ts         merakit proxy RPC untuk browser.
tests/                     test.
```

Arah dependensi selalu ke dalam. ESLint menegakkannya.

### SOLID

- **S**: satu file satu alasan berubah. Aturan bisnis tidak ditulis di komponen atau di `src/app`.
- **O**: menu baru lewat `NAVIGATION` + route; sumber data baru lewat adapter baru, tanpa mengubah use case.
- **L**: setiap adapter memenuhi kontrak port sepenuhnya (mis. `findById` mengembalikan `null`, bukan throw).
- **I**: port kecil dan sesuai kebutuhan pemakainya. Jangan gabungkan jadi satu repository serba bisa.
- **D**: use case menerima port lewat parameter; presentation menerima service lewat context. Tidak ada `new`/`create*` adapter di luar `composition*.ts` dan test.

Jangan menambah abstraksi yang belum punya pemakai.

## Next.js

- `src/app/**/page.tsx` hanya membaca params lalu merender komponen dari `presentation/pages/`.
- `'use client'` ada di modul `presentation`. Halaman memakai service lewat `useServices()`; adapter SQLite dan `composition.server.ts` hanya untuk kode server.

## Backend (wajib)

- Setiap method yang bisa dipanggil browser didaftarkan di `src/server/rpc.ts` dengan **halaman hak akses** dan **skema input**. Tidak terdaftar berarti 404.
- Jangan percaya input klien: gunakan parser di `server/schema.ts`; nilai turunan (ukuran, id pengguna, peran) dihitung di server.
- Aturan bisnis yang ditolak melempar `ValidationError` (per field) atau `BusinessRuleError`; error lain menjadi 500 tanpa detail.
- Aturan kepemilikan ditegakkan di use case, dengan pengguna dari sesi (`articles.as(user)`, `media.as(user)`, `tasks.as(user)`), bukan dari input klien.
- `app/api/public/*` tanpa login: hanya `GET`, hanya konten terbit lewat `publicContentService`, tanpa data internal (pemilik, email).
- Jangan menaruh rahasia di variabel `NEXT_PUBLIC_*`.
- Navigasi: `href` pada komponen Astryx, atau `useRouter` dari `next/navigation`.

## Menambah fitur

CRUD sederhana (teks, email, slug, pilihan), termasuk API-nya: cukup tambahkan definisi di `domain/resources.ts`, data contoh di `infrastructure/seed.ts`, dan menu di `presentation/layout/navigation.ts`; route `app/(dashboard)/[resource]` sudah menanganinya. Ikuti langkah di bawah hanya bila ada aturan bisnis khusus.

1. `domain/<fitur>.ts`: entity, validasi, port.
2. `application/<fitur>Service.ts`: use case, plus test di `tests/`.
3. Daftarkan di `composition.server.ts` (`createSqliteCollection`), `composition.ts`, dan `presentation/services.ts`.
4. Daftarkan method-nya di `server/rpc.ts`.
5. Halaman di `presentation/pages/`, route di `src/app/(dashboard)/<fitur>/page.tsx`, menu di `layout/navigation.ts`. Pakai ulang `useEntityForm`, `useConfirmDelete`, `FormDialog`, `AsyncStatus` (contoh: `CategoriesPage.tsx`).
6. Menu baru otomatis terbuka untuk admin dan editor, tertutup untuk author; sesuaikan `canAccess` di `domain/auth.ts`.
7. `npm run check`.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Panduan Astryx (dikelola CLI)

Dibuat `npx astryx init`; jangan diedit manual. Bila bertentangan dengan aturan di atas, aturan di atas yang berlaku. Setup CSS di proyek ini sudah ada di `src/app/layout.tsx`.

<!-- ASTRYX:START -->
Astryx v0.7.35 · 180 components
CLI: run every command as `npx astryx <cmd>` (shown below as `astryx ...`).

SETUP (once, in app entry e.g. main.tsx) — without these, components render unstyled:
  import "@astryxdesign/core/reset.css";
  import "@astryxdesign/core/astryx.css";
  reset.css makes the page follow the OS light/dark setting. Existing app whose own colors don't follow it (no light-dark() or prefers-color-scheme): add :where(html:not([data-theme])) { color-scheme: light } after the imports, plus .dark { color-scheme: dark } if it puts .dark on <html>. A <Theme> doesn't change the app's own colors.

WORKFLOW — start every page from a template, never from scratch:
1. `astryx build "<idea>"` — names the template to scaffold from and the parts it lacks.
2. `astryx template <name> <path>` — scaffold it; keep its frame, gap and padding; replace the content.
3. `astryx component <Name>` to read props before using one; `astryx template <Block>` prints a block example to read for a part it lacks. Astryx names differ from other libraries: buttons, badges, tokens and tabs take their text in `label` (Text, Heading and Link take children), booleans start with `is` or `has` (`isOpen`, `isDisabled`), and every input takes `value` and `onChange`.
Changing an existing page? Keep it: skip step 2 and add components inside its sections; read a block example when it helps.
Before you deliver a build, run `astryx doctor --built <dir>`; don't deliver it if it fails.
When asked to share a page as one file, run `astryx experimental export <page.tsx>`: the file opens anywhere and its controls work; `--reverse` gets the source back.

RULES:
- No <div> — components handle all layout and spacing.
- Read `astryx docs layout` before changing a template's frame.
- Dense data = rows (Table, List/Item), not Card-wrapped lists. Badge = counts only.
- Style with component props first, then tokens (var(--color-*|--spacing-*|--radius-*)). No raw hex/px. No StyleX/Tailwind compiler here — don't use xstyle/utility classes directly. Some templates use StyleX and need a compiler plugin; see `astryx docs styling-overview`.
- Palettes and custom colors go through the theme, never :root overrides; so does a denser or roomier app, never gap and padding changes page by page. A change to one kind of part (the sidebar, its selected item, the gaps in a form) is a theme change too, not props on one page. Run `astryx theme add <slug>` to import; in code, extend an imported theme to customize it; `theme eject <slug>` only forks source. See `astryx docs theme`.
- SELF-CHECK: re-read the file; replace any raw <div>/<span>, imported .css/@apply, or hardcoded #hex/px with the component or a token.

`astryx help` lists every command. Key ones beyond the workflow:
  search "<query>"   find any component / hook / doc / template
  discover <words>   integrations you could add
  docs <topic>       getting-started, principles, tokens, theme … (`astryx docs` lists all)
  docs cli           commands and API reference
  docs authoring     build an integration package, and every field it holds
  upgrade --from <old version> --apply   run after a dependency bump
To remove this block, run `astryx init --remove-agents`, which removes it from the agent files at the project root and in the folder you run it in; from any other file it leaves, delete everything from ASTRYX:START to ASTRYX:END.
<!-- ASTRYX:END -->
