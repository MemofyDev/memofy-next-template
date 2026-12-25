# DESIGN.md

Design system: [Astryx](https://github.com/meta/astryx), tema **neutral** (`@astryxdesign/theme-neutral`). Referensi hidup: `npx astryx docs <topik>` (`principles`, `tokens`, `layout`, `color`, `typography`, `theme`).

## Prinsip

- Frame dulu, konten belakangan: tentukan shell dan region sebelum mengisi.
- Satu pokok dan satu aksi utama (`variant="primary"`) per region.
- Data padat berupa baris (`Table`, `List`), bukan satu `Card` per record.
- `Card` hanya untuk widget mandiri (mis. angka statistik, form login).

## Layout

| Kebutuhan | Pakai |
| --- | --- |
| Shell aplikasi | `AppShell` + `SideNav` (otomatis jadi drawer di mobile) |
| Halaman | `presentation/components/Page` (`Layout` + judul + aksi) |
| Route baru | `src/app/(dashboard)/`; `AppShell` sudah dari layout-nya |
| Form / teks | `Page contentWidth={640}` |
| Tabel / data | lebar penuh |
| Susunan | `VStack`, `HStack`, `Grid columns={{minWidth, max}}`, `Center` |

Jarak: `gap={1}`–`{2}` untuk yang terikat, `{4}`–`{6}` untuk memisahkan. Padding milik container.

## Warna, tipografi, bentuk

Jangan pernah menulis hex atau px. Urutan pilihan: props komponen, lalu token (`var(--color-*)`, `var(--spacing-*)`, `var(--radius-*)`), lalu theme.

- Tipografi: `Heading level={1}` satu per halaman, `level={2}` per bagian; isi pakai `Text`, sekunder `color="secondary"`.
- Mode terang/gelap: prop `mode` pada `<Theme>`. Jangan menulis warna per mode.
- Mengganti brand atau kepadatan: buat tema turunan (`npx astryx docs author-a-theme`), bukan override di halaman atau `:root`.

## Pola komponen

| Situasi | Komponen |
| --- | --- |
| Status record | `StatusDot` + `Text` (`Badge` hanya untuk jumlah) |
| Kosong | `EmptyState` dengan saran langkah berikutnya |
| Memuat | `Spinner` / `Skeleton` |
| Gagal memuat | `Banner status="error"` |
| Hasil aksi | `useToast` |
| Hapus / tak bisa dibatalkan | `useImperativeAlertDialog` |
| Form | input Astryx dengan `label`; error lewat `status={{type: 'error', message}}` |
| Filter sedikit opsi | `SegmentedControl`; banyak opsi `Selector` |
| Navigasi | `href` pada komponen Astryx (tersambung ke `next/link` via `LinkProvider`) |

## Grafik

- `recharts` hanya di `presentation/components/charts/`; warna, grid, dan tick dari `charts/theme.ts`.
- Maksimal tiga seri, urutan warna tetap: biru, merah, ungu. Satu sumbu Y. Garis tebal 2.
- Dua seri atau lebih wajib legenda; sediakan tooltip dan tampilan tabel. Teks memakai warna teks, bukan warna seri.
- Data simulasi harus tertulis "simulasi" di layar.

## Teks & aksesibilitas

- Bahasa UI: Indonesia. Label tombol berupa kata kerja ("Simpan", "Hapus").
- Setiap input punya `label` (sembunyikan dengan `isLabelHidden`, jangan dihilangkan).
- Status tidak boleh hanya dibedakan warna.
