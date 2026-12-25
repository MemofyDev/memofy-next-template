import {
  Files,
  FileText,
  Hash,
  Image,
  LayoutDashboard,
  ListChecks,
  Mail,
  MessageSquare,
  Settings,
  Tags,
  UserPlus,
  Users,
} from 'lucide-react';

// Menu baru cukup ditambahkan di sini dan di src/app (Open/Closed).
export const NAVIGATION = [
  {title: 'Ringkasan', items: [{label: 'Dasbor', href: '/', icon: LayoutDashboard}]},
  {
    title: 'Konten',
    items: [
      {label: 'Artikel', href: '/articles', icon: FileText},
      {label: 'Halaman', href: '/pages', icon: Files},
      {label: 'Kategori', href: '/categories', icon: Tags},
      {label: 'Tag', href: '/tags', icon: Hash},
      {label: 'Media', href: '/media', icon: Image},
    ],
  },
  {title: 'Editorial', items: [{label: 'Tugas editorial', href: '/tasks', icon: ListChecks}, {label: 'Komentar', href: '/comments', icon: MessageSquare}]},
  {title: 'Audiens', items: [{label: 'Pelanggan', href: '/subscribers', icon: UserPlus}, {label: 'Kampanye', href: '/campaigns', icon: Mail}]},
  {title: 'Sistem', items: [{label: 'Pengguna', href: '/users', icon: Users}, {label: 'Pengaturan', href: '/settings', icon: Settings}]},
];
