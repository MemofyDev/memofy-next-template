# Modul

| Route | Modul | Service | Aturan penting |
| --- | --- | --- | --- |
| `/login` | Masuk | `auth` | akun dari menu Pengguna; 5 kali gagal terkunci 15 menit (per email, atau per email+IP bila `TRUST_PROXY=1`, plus 20 per IP) |
| `/account` | Ganti kata sandi | `auth` | semua peran; wajib kata sandi saat ini; semua sesi berakhir |
| `/` | Dasbor | `dashboard` | trafik simulasi; dibandingkan dengan periode sebelumnya |
| `/articles` | Artikel | `articles` | slug unik; kategori harus terdaftar; terbit wajib berisi; gambar utama (opsional) dari Media |
| `/categories` | Kategori | `categories` | nama/slug unik; yang dipakai tak bisa dihapus; ganti nama memperbarui artikel |
| `/media` | Media | `media` | PNG/JPEG/WebP/GIF, maks. 500 KB; yang dipakai artikel tak bisa dihapus |
| `/tasks` | Tugas editorial | `tasks` | "terlambat" diturunkan dari tenggat; aksi massal hanya pada baris yang tampil |
| `/users` | Pengguna | `members` | email unik; minimal satu admin aktif; peran dan status di sini berlaku untuk login; kata sandi min. 8 |
| `/settings` | Pengaturan | `settings` | baru nama situs yang berpengaruh |
| `/pages` `/tags` `/comments` `/subscribers` `/campaigns` | Resource generik | `resources[id]` | field wajib/unik/pilihan dari `domain/resources.ts` |

## Hak akses

Diatur di `canAccess` (`src/domain/auth.ts`); menu disembunyikan dan route menampilkan "Tidak punya akses".

| Peran | Boleh membuka |
| --- | --- |
| admin | semua |
| editor | semua kecuali Pengguna dan Pengaturan |
| author | Dasbor, Artikel, Media, Tugas editorial, Ganti kata sandi |

Menu disembunyikan di browser dan **ditegakkan di server** per method (`src/server/rpc.ts`). Pengecualian baca: daftar kategori mengikuti akses Artikel; daftar pengguna mengikuti akses Tugas, tanpa email untuk yang tidak mengelola pengguna.

## Kepemilikan (berlaku untuk author; admin dan editor boleh semua)

| Data | Author boleh |
| --- | --- |
| Artikel | membaca semua; mengubah dan menghapus miliknya |
| Media | melihat semua; menghapus unggahannya |
| Tugas | mengubah dan menyelesaikan yang dibuatnya atau ditugaskan kepadanya; menghapus yang dibuatnya |
| Tampilan tugas tersimpan | menghapus miliknya |

Ditegakkan di use case. Data tanpa pemilik (contoh dan data lama) hanya bisa diubah admin dan editor, kecuali tugas oleh penanggung jawabnya. Penanggung jawab dicocokkan lewat nama.
