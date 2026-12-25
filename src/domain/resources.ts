// Menu CRUD baru cukup ditambahkan di sini (dan ikonnya di navigation.ts).
import type {ResourceDef} from '@/domain/resource';

const publishOptions = [
  {value: 'published', label: 'Terbit', tone: 'success' as const},
  {value: 'draft', label: 'Draf', tone: 'neutral' as const},
];

export const RESOURCES: ResourceDef[] = [
  {
    id: 'pages',
    title: 'Halaman',
    singular: 'halaman',
    fields: [
      {key: 'title', label: 'Judul', type: 'text', isRequired: true, isColumn: true},
      {key: 'slug', label: 'Slug', type: 'slug', isRequired: true, isUnique: true, isColumn: true},
      {key: 'status', label: 'Status', type: 'select', isRequired: true, isColumn: true, options: publishOptions},
      {key: 'body', label: 'Isi', type: 'textarea'},
    ],
  },
  {
    id: 'tags',
    title: 'Tag',
    singular: 'tag',
    fields: [
      {key: 'name', label: 'Nama', type: 'text', isRequired: true, isUnique: true, isColumn: true},
      {key: 'slug', label: 'Slug', type: 'slug', isRequired: true, isUnique: true, isColumn: true},
      {key: 'description', label: 'Deskripsi', type: 'textarea', isColumn: true},
    ],
  },
  {
    id: 'comments',
    title: 'Komentar',
    singular: 'komentar',
    fields: [
      {key: 'author', label: 'Penulis', type: 'text', isRequired: true, isColumn: true},
      {key: 'body', label: 'Komentar', type: 'textarea', isRequired: true, isColumn: true},
      {key: 'article', label: 'Artikel', type: 'text', isRequired: true, isColumn: true},
      {
        key: 'status',
        label: 'Status',
        type: 'select',
        isRequired: true,
        isColumn: true,
        options: [
          {value: 'pending', label: 'Menunggu', tone: 'warning'},
          {value: 'approved', label: 'Disetujui', tone: 'success'},
          {value: 'spam', label: 'Spam', tone: 'error'},
        ],
      },
    ],
  },
  {
    id: 'subscribers',
    title: 'Pelanggan',
    singular: 'pelanggan',
    fields: [
      {key: 'name', label: 'Nama', type: 'text', isRequired: true, isColumn: true},
      {key: 'email', label: 'Email', type: 'email', isRequired: true, isUnique: true, isColumn: true},
      {
        key: 'status',
        label: 'Status',
        type: 'select',
        isRequired: true,
        isColumn: true,
        options: [
          {value: 'active', label: 'Aktif', tone: 'success'},
          {value: 'unsubscribed', label: 'Berhenti', tone: 'neutral'},
        ],
      },
    ],
  },
  {
    id: 'campaigns',
    title: 'Kampanye',
    singular: 'kampanye',
    fields: [
      {key: 'subject', label: 'Subjek', type: 'text', isRequired: true, isColumn: true},
      {key: 'audience', label: 'Audiens', type: 'text', isRequired: true, isColumn: true},
      {key: 'status', label: 'Status', type: 'select', isRequired: true, isColumn: true, options: publishOptions},
      {key: 'body', label: 'Isi email', type: 'textarea'},
    ],
  },
];
