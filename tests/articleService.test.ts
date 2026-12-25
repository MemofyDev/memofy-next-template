import {describe, expect, it} from 'vitest';
import {createArticleService} from '@/application/articleService';
import type {Article, ArticleDraft} from '@/domain/article';
import type {User} from '@/domain/auth';
import {ValidationError} from '@/domain/validation';
import {seedCategories} from '@/infrastructure/seed';
import {collection} from './memory';

const draft: ArticleDraft = {title: 'Halo', slug: 'halo', category: 'Panduan', body: '', status: 'draft'};
const query = {search: '', status: 'all', page: 1, pageSize: 10} as const;
const admin: User = {id: 'u-admin', name: 'A', email: 'a@example.com', role: 'admin'};
const author = (id: string): User => ({id, name: 'P', email: `${id}@example.com`, role: 'author'});
const setup = () => {
  let n = 0;
  const service = createArticleService(
    collection<Article>([]),
    collection(seedCategories),
    collection([{id: 'gambar', name: 'a.png', type: 'image/png', size: 1, url: 'data:image/png;base64,AA==', createdAt: ''}]),
    () => String(++n),
  );
  return Object.assign(service.as(admin), {as: service.as});
};

describe('articleService', () => {
  it('menyimpan, memfilter, dan menghapus', async () => {
    const service = setup();
    const saved = await service.save(draft);
    expect((await service.list({...query, search: 'hal'})).total).toBe(1);
    expect((await service.list({...query, status: 'published'})).total).toBe(0);
    await service.remove(saved.id);
    expect((await service.list(query)).total).toBe(0);
  });

  it('menolak slug ganda dan artikel terbit tanpa isi', async () => {
    const service = setup();
    await service.save(draft);
    await expect(service.save(draft)).rejects.toBeInstanceOf(ValidationError);
    await expect(service.save({...draft, slug: 'lain', status: 'published'})).rejects.toMatchObject({
      errors: {body: expect.any(String)},
    });
  });

  it('boleh menyimpan ulang artikel yang sama, dan menjepit halaman', async () => {
    const service = setup();
    const saved = await service.save(draft);
    await service.save({...draft, title: 'Baru'}, saved.id);
    expect(await service.list({...query, page: 9})).toMatchObject({total: 1, page: 1});
  });

  it('membatasi author pada artikelnya sendiri', async () => {
    const service = setup();
    const ani = service.as(author('ani'));
    const budi = service.as(author('budi'));
    const saved = await ani.save(draft);

    await expect(budi.save({...draft, title: 'Dibajak'}, saved.id)).rejects.toThrow('artikel sendiri');
    await expect(budi.remove(saved.id)).rejects.toThrow('artikel sendiri');

    // Editor/admin boleh mengubah, tanpa mengambil alih kepemilikan.
    expect((await service.save({...draft, title: 'Disunting'}, saved.id)).authorId).toBe('ani');
    await ani.remove(saved.id);
    expect((await service.list(query)).total).toBe(0);
  });

  it('hanya menerima gambar yang ada di Media', async () => {
    const service = setup();
    await expect(service.save({...draft, imageId: 'tidak-ada'})).rejects.toMatchObject({errors: {imageId: 'Gambar tidak ditemukan.'}});
    expect((await service.save({...draft, imageId: 'gambar'})).imageId).toBe('gambar');
  });

  it('menganggap artikel tanpa pemilik bukan milik author', async () => {
    const legacy: Article = {...draft, id: 'lama', updatedAt: '2026-01-01T00:00:00.000Z'};
    const service = createArticleService(collection([legacy]), collection(seedCategories), collection([]));
    await expect(service.as(author('ani')).remove('lama')).rejects.toThrow('artikel sendiri');
  });
});
