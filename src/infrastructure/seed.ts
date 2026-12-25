import type {Article} from '@/domain/article';
import {toLocalDate} from '@/domain/date';
import type {Category} from '@/domain/category';
import type {Member} from '@/domain/member';
import type {ResourceRecord} from '@/domain/resource';
import type {Task} from '@/domain/task';

const titles = [
  'Memulai dengan CMS', 'Panduan menulis judul', 'Rilis versi 1.0', 'Cara mengelola kategori',
  'Tips SEO dasar', 'Jadwal konten bulanan', 'Gaya bahasa redaksi', 'Mengoptimalkan gambar',
  'Alur review artikel', 'Catatan akhir tahun', 'Rencana konten baru', 'Tanya jawab editor',
];

export const seedArticles: Article[] = titles.map((title, i) => ({
  id: `seed-${i + 1}`,
  title,
  slug: title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
  category: ['Panduan', 'Berita', 'Redaksi'][i % 3],
  body: `Contoh isi untuk "${title}".`,
  status: i % 3 === 2 ? 'draft' : 'published',
  updatedAt: new Date(Date.UTC(2026, 11, 20 - i)).toISOString(),
}));

export const seedCategories: Category[] = ['Panduan', 'Berita', 'Redaksi'].map((name) => ({
  id: `category-${name.toLowerCase()}`,
  name,
  slug: name.toLowerCase(),
  description: `Artikel ${name.toLowerCase()}.`,
}));

export const seedMembers: Member[] = [
  {id: 'member-1', name: 'Admin Utama', email: 'admin@example.com', role: 'admin', isActive: true},
  {id: 'member-2', name: 'Editor Konten', email: 'editor@example.com', role: 'editor', isActive: true},
  {id: 'member-3', name: 'Penulis Tamu', email: 'penulis@example.com', role: 'author', isActive: false},
];

export const seedResources: Record<string, ResourceRecord[]> = {
  pages: [
    {id: 'r1', updatedAt: '2026-12-21T08:00:00.000Z', title: 'Tentang kami', slug: 'tentang-kami', status: 'published', body: 'Profil redaksi.'},
    {id: 'r2', updatedAt: '2026-12-20T08:00:00.000Z', title: 'Kontak', slug: 'kontak', status: 'published', body: 'Cara menghubungi kami.'},
    {id: 'r3', updatedAt: '2026-12-19T08:00:00.000Z', title: 'Kebijakan privasi', slug: 'kebijakan-privasi', status: 'draft', body: ''},
  ],
  tags: [
    {id: 'r1', updatedAt: '2026-12-21T08:00:00.000Z', name: 'SEO', slug: 'seo', description: 'Konten tentang seo.'},
    {id: 'r2', updatedAt: '2026-12-20T08:00:00.000Z', name: 'Tutorial', slug: 'tutorial', description: 'Konten tentang tutorial.'},
    {id: 'r3', updatedAt: '2026-12-19T08:00:00.000Z', name: 'Produk', slug: 'produk', description: 'Konten tentang produk.'},
    {id: 'r4', updatedAt: '2026-12-18T08:00:00.000Z', name: 'Komunitas', slug: 'komunitas', description: 'Konten tentang komunitas.'},
  ],
  comments: [
    {id: 'r1', updatedAt: '2026-12-21T08:00:00.000Z', author: 'Rina', body: 'Panduannya jelas sekali.', article: 'Memulai dengan CMS', status: 'approved'},
    {id: 'r2', updatedAt: '2026-12-20T08:00:00.000Z', author: 'Budi', body: 'Bisa dibahas soal gambar juga?', article: 'Tips SEO dasar', status: 'pending'},
    {id: 'r3', updatedAt: '2026-12-19T08:00:00.000Z', author: 'promo_cepat', body: 'Klik tautan ini untuk hadiah.', article: 'Rilis versi 1.0', status: 'spam'},
  ],
  subscribers: [
    {id: 'r1', updatedAt: '2026-12-21T08:00:00.000Z', name: 'Ayu Lestari', email: 'ayu@example.com', status: 'active'},
    {id: 'r2', updatedAt: '2026-12-20T08:00:00.000Z', name: 'Dimas Pratama', email: 'dimas@example.com', status: 'active'},
    {id: 'r3', updatedAt: '2026-12-19T08:00:00.000Z', name: 'Sari Wulandari', email: 'sari@example.com', status: 'unsubscribed'},
    {id: 'r4', updatedAt: '2026-12-18T08:00:00.000Z', name: 'Yoga Saputra', email: 'yoga@example.com', status: 'active'},
  ],
  campaigns: [
    {id: 'r1', updatedAt: '2026-12-21T08:00:00.000Z', subject: 'Ringkasan bulan Desember', audience: 'Semua pelanggan', status: 'draft', body: 'Sorotan bulan ini.'},
    {id: 'r2', updatedAt: '2026-12-20T08:00:00.000Z', subject: 'Pengumuman rilis 1.0', audience: 'Pelanggan aktif', status: 'published', body: 'Versi 1.0 sudah terbit.'},
  ],
};

/** Tenggat relatif terhadap hari ini agar contoh selalu punya yang terlambat dan mendatang. */
const inDays = (days: number) => toLocalDate(new Date(Date.now() + days * 86_400_000));

export const seedTasks: Task[] = ([
  ['Liputan peluncuran fitur', 'Blog', 'Admin Utama', 'todo', 'urgent', -12],
  ['Panduan SEO lanjutan', 'Blog', 'Penulis Tamu', 'scheduled', 'high', -5],
  ['Wawancara komunitas', 'Video', 'Editor Konten', 'writing', 'normal', 2],
  ['Newsletter akhir tahun', 'Newsletter', 'Editor Konten', 'done', 'low', 9],
  ['Video tur dasbor', 'Video', 'Admin Utama', 'review', 'high', 16],
  ['Studi kasus pelanggan', 'Blog', 'Penulis Tamu', 'todo', 'normal', -8],
  ['Kalender konten Januari', 'Media sosial', 'Penulis Tamu', 'scheduled', 'low', -1],
  ['Tanya jawab editor', 'Newsletter', 'Editor Konten', 'writing', 'urgent', 6],
  ['Infografik trafik', 'Media sosial', 'Admin Utama', 'done', 'normal', 13],
  ['Rangkuman rilis 1.0', 'Blog', 'Admin Utama', 'review', 'low', -11],
  ['Liputan peluncuran fitur (lanjutan)', 'Blog', 'Penulis Tamu', 'todo', 'urgent', -4],
  ['Panduan SEO lanjutan (lanjutan)', 'Blog', 'Editor Konten', 'scheduled', 'high', 3],
  ['Wawancara komunitas (lanjutan)', 'Video', 'Editor Konten', 'writing', 'low', 10],
  ['Newsletter akhir tahun (lanjutan)', 'Newsletter', 'Admin Utama', 'done', 'urgent', 17],
  ['Video tur dasbor (lanjutan)', 'Video', 'Penulis Tamu', 'review', 'high', -7],
  ['Studi kasus pelanggan (lanjutan)', 'Blog', 'Penulis Tamu', 'todo', 'normal', 0],
  ['Kalender konten Januari (lanjutan)', 'Media sosial', 'Editor Konten', 'scheduled', 'urgent', 7],
  ['Tanya jawab editor (lanjutan)', 'Newsletter', 'Admin Utama', 'writing', 'high', 14],
  ['Infografik trafik (lanjutan)', 'Media sosial', 'Admin Utama', 'done', 'normal', -10],
  ['Rangkuman rilis 1.0 (lanjutan)', 'Blog', 'Penulis Tamu', 'review', 'low', -3],
] as const).map(([title, channel, assignee, status, priority, days], i) => ({
  id: `task-${i + 1}`,
  number: 1001 + i,
  title,
  channel,
  assignee,
  status,
  priority,
  dueDate: inDays(days),
}));
