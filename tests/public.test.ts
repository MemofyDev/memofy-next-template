import {describe, expect, it} from 'vitest';
import {createApp} from '@/composition.server';
import type {User} from '@/domain/auth';
import {openDatabase} from '@/infrastructure/sqlite/database';
import {call} from '@/server/rpc';

const admin: User = {id: 'u-admin', name: 'Admin', email: 'a@example.com', role: 'admin'};
const ani: User = {id: 'u-ani', name: 'Ani', email: 'ani@example.com', role: 'author'};
const png = {name: 'x.png', url: 'data:image/png;base64,iVBORw0KGgo='};

async function setup() {
  process.env.ADMIN_EMAIL = 'admin@example.com';
  process.env.ADMIN_PASSWORD = 'test-password-1';
  return createApp(openDatabase(':memory:'));
}

describe('API publik', () => {
  it('hanya membuka yang terbit, tanpa data internal', async () => {
    const app = await setup();
    const image = (await call(app, admin, 'media.add', [png])) as {id: string};
    const base = {category: 'Berita', body: 'isi', imageId: image.id};
    await call(app, admin, 'articles.save', [{...base, title: 'Draf', slug: 'draf', status: 'draft'}, null]);
    expect(await app.publicContent.getArticle('draf')).toBeNull();
    expect(await app.publicContent.getImage(image.id)).toBeNull();

    await call(app, admin, 'articles.save', [{...base, title: 'Terbit', slug: 'terbit', status: 'published'}, null]);
    const article = await app.publicContent.getArticle('terbit');
    expect(article).toMatchObject({title: 'Terbit', body: 'isi', imageId: image.id});
    expect(article).not.toHaveProperty('authorId');
    expect(await app.publicContent.getImage(image.id)).toMatchObject({type: 'image/png'});
    const list = await app.publicContent.listArticles({pageSize: 9999});
    expect(list.items.map((a) => a.slug)).not.toContain('draf');
  });
});

describe('kepemilikan media dan tugas', () => {
  it('author tidak bisa menghapus milik orang lain', async () => {
    const app = await setup();
    const media = (await call(app, admin, 'media.add', [png])) as {id: string};
    await expect(call(app, ani, 'media.remove', [media.id])).rejects.toThrow('media sendiri');
    await expect(call(app, ani, 'tasks.remove', [['task-1']])).rejects.toThrow('tidak berhak');
  });

  it('penanggung jawab boleh menyelesaikan tetapi tidak menghapus', async () => {
    const app = await setup();
    const draft = {title: 'Untuk Ani', channel: 'Blog', assignee: 'Ani', status: 'todo', priority: 'normal', dueDate: '2030-01-01'};
    await call(app, admin, 'tasks.save', [draft, 't-ani']);
    await call(app, ani, 'tasks.complete', [['t-ani']]);
    await expect(call(app, ani, 'tasks.remove', [['t-ani']])).rejects.toThrow('tidak berhak');
  });
});

describe('kata sandi dan penguncian', () => {
  it('ganti kata sandi memutus sesi lama', async () => {
    const {auth} = await setup();
    const {token, user} = (await auth.login('admin@example.com', 'test-password-1'))!;
    await expect(auth.changePassword(user.id, 'salah-sekali', 'sandi-baru-1')).rejects.toMatchObject({
      errors: {current: 'Kata sandi saat ini salah.'},
    });
    await auth.changePassword(user.id, 'test-password-1', 'sandi-baru-1');
    expect(await auth.userFor(token)).toBeNull();
    expect(await auth.login('admin@example.com', 'sandi-baru-1')).not.toBeNull();
  });

  it('dengan IP tepercaya, percobaan penyerang tidak mengunci pemilik akun', async () => {
    const {auth} = await setup();
    for (let i = 0; i < 5; i++) await auth.login('admin@example.com', 'salah-sekali', '203.0.113.9');
    await expect(auth.login('admin@example.com', 'test-password-1', '203.0.113.9')).rejects.toThrow('Terlalu banyak');
    expect(await auth.login('admin@example.com', 'test-password-1', '198.51.100.7')).not.toBeNull();
  });
});
