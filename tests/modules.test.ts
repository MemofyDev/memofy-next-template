import {describe, expect, it} from 'vitest';
import {createCategoryService} from '@/application/categoryService';
import {createMediaService} from '@/application/mediaService';
import {createMemberService} from '@/application/memberService';
import type {Article} from '@/domain/article';
import type {Category} from '@/domain/category';
import type {Media} from '@/domain/media';
import {seedArticles, seedCategories, seedMembers} from '@/infrastructure/seed';
import {collection} from './memory';

describe('categoryService', () => {
  const setup = () => {
    const articles = collection<Article>(seedArticles);
    const categories = collection<Category>(seedCategories);
    return {articles, service: createCategoryService(categories, articles)};
  };

  it('mengganti nama ikut memperbarui artikel, dan menolak hapus yang dipakai', async () => {
    const {articles, service} = setup();
    const [first] = seedCategories;
    await service.save({...first, name: 'Tutorial'}, first.id);
    const names = (await articles.findAll()).map((a) => a.category);
    expect(names).toContain('Tutorial');
    expect(names).not.toContain(first.name);
    await expect(service.remove(first.id)).rejects.toThrow('dipakai');
  });

  it('menolak nama ganda', async () => {
    const {service} = setup();
    await expect(service.save({name: 'berita', slug: 'lain', description: ''})).rejects.toMatchObject({
      errors: {name: expect.any(String)},
    });
  });
});

describe('memberService', () => {
  it('mempertahankan minimal satu admin aktif', async () => {
    const service = createMemberService(collection(seedMembers));
    const [admin] = seedMembers;
    await expect(service.remove(admin.id)).rejects.toThrow('admin');
    await expect(service.save({...admin, isActive: false}, admin.id)).rejects.toMatchObject({
      errors: {role: expect.any(String)},
    });
  });
});

describe('mediaService', () => {
  it('menolak SVG dan file terlalu besar', async () => {
    const service = createMediaService(collection<Media>([]), collection<Article>([])).as({id: 'u1', name: 'A', email: 'a@example.com', role: 'admin'});
    const png = {name: 'a.png', type: 'image/png', size: 10, url: 'data:,'};
    await expect(service.add({...png, type: 'image/svg+xml'})).rejects.toThrow();
    await expect(service.add({...png, size: 600 * 1024})).rejects.toThrow();
    await service.add(png);
    expect(await service.list()).toHaveLength(1);
  });
});
