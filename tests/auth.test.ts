import {describe, expect, it} from 'vitest';
import {createApp} from '@/composition.server';
import {canAccess, type User} from '@/domain/auth';
import {openDatabase} from '@/infrastructure/sqlite/database';
import {call} from '@/server/rpc';

const admin: User = {id: 'u-admin', name: 'A', email: 'a@example.com', role: 'admin'};
const author: User = {id: 'u-author', name: 'P', email: 'p@example.com', role: 'author'};

async function setup() {
  process.env.ADMIN_EMAIL = 'admin@example.com';
  process.env.ADMIN_PASSWORD = 'test-password-1';
  return createApp(openDatabase(':memory:'));
}

describe('hak akses', () => {
  it('membatasi per peran, tanpa membedakan kapital', () => {
    expect(canAccess('admin', '/users')).toBe(true);
    expect(canAccess('editor', '/categories')).toBe(true);
    expect(canAccess('editor', '/Users')).toBe(false);
    expect(canAccess('author', '/articles/1')).toBe(true);
    expect(canAccess('author', '/comments')).toBe(false);
  });
});

describe('sesi server', () => {
  it('login, mengenali token, lalu keluar', async () => {
    const {auth} = await setup();
    expect(await auth.login('admin@example.com', 'salah-sekali')).toBeNull();
    const session = await auth.login(' Admin@Example.com ', 'test-password-1');
    expect(session?.user.role).toBe('admin');
    expect(await auth.userFor(session!.token)).toMatchObject({email: 'admin@example.com'});
    auth.logout(session!.token);
    expect(await auth.userFor(session!.token)).toBeNull();
  });

  it('mengunci setelah 5 kali gagal', async () => {
    const {auth} = await setup();
    for (let i = 0; i < 5; i++) await auth.login('admin@example.com', 'salah-sekali');
    await expect(auth.login('admin@example.com', 'test-password-1')).rejects.toThrow('Terlalu banyak percobaan');
  });

  it('memutus sesi pengguna yang dinonaktifkan', async () => {
    const app = await setup();
    const draft = {name: 'Baru', email: 'baru@example.com', role: 'editor', isActive: true};
    const member = (await call(app, admin, 'members.save', [draft, null])) as {id: string};
    await app.auth.setPassword(member.id, 'test-password-2');
    const session = await app.auth.login(draft.email, 'test-password-2');
    await call(app, admin, 'members.save', [{...draft, isActive: false}, member.id]);
    expect(await app.auth.userFor(session!.token)).toBeNull();
  });
});

describe('rpc', () => {
  it('menolak peran yang tidak berhak dan method tak dikenal', async () => {
    const app = await setup();
    await expect(call(app, author, 'members.remove', ['member-1'])).rejects.toThrow('Tidak punya akses');
    await expect(call(app, author, 'resources.pages.list', [''])).rejects.toThrow('Tidak punya akses');
    await expect(call(app, admin, 'constructor', [])).rejects.toThrow('tidak dikenal');
  });

  it('menolak input yang bentuknya salah dan menjalankan aturan domain', async () => {
    const app = await setup();
    await expect(call(app, admin, 'articles.save', [{title: 1}])).rejects.toThrow('Input tidak valid');
    const draft = {title: '', slug: 'x', category: 'Berita', body: '', status: 'draft'};
    await expect(call(app, admin, 'articles.save', [draft, null])).rejects.toMatchObject({errors: {title: 'Judul wajib diisi.'}});
  });

  it('menyembunyikan email pengguna dari penulis', async () => {
    const app = await setup();
    const members = (await call(app, author, 'members.list', [''])) as {email: string}[];
    expect(members.every((m) => m.email === '')).toBe(true);
  });

  it('menghitung tipe media dari isinya', async () => {
    const app = await setup();
    const svg = {name: 'x.png', type: 'image/png', size: 1, url: 'data:image/svg+xml;base64,PHN2Zz4='};
    await expect(call(app, admin, 'media.add', [svg])).rejects.toThrow('Hanya gambar');
  });

  it('menegakkan kepemilikan dan mengabaikan authorId dari klien', async () => {
    const app = await setup();
    const draft = {title: 'Punyaku', slug: 'punyaku', category: 'Berita', body: '', status: 'draft'};
    const saved = (await call(app, author, 'articles.save', [{...draft, authorId: 'orang-lain'}, null])) as {authorId: string};
    expect(saved.authorId).toBe(author.id);
    await expect(call(app, author, 'articles.remove', ['seed-1'])).rejects.toThrow('artikel sendiri');
  });
});
