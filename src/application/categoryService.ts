import type {ArticleRepository} from '@/domain/article';
import {validateCategory, type Category, type CategoryDraft, type CategoryRepository} from '@/domain/category';
import {assertValid, BusinessRuleError} from '@/domain/validation';

export function createCategoryService(
  repository: CategoryRepository,
  articles: Pick<ArticleRepository, 'findAll' | 'save'>,
  newId: () => string = () => crypto.randomUUID(),
) {
  return {
    async list() {
      const [categories, all] = await Promise.all([repository.findAll(), articles.findAll()]);
      return categories
        .map((c) => ({...c, articleCount: all.filter((a) => a.category === c.name).length}))
        .sort((a, b) => a.name.localeCompare(b.name));
    },

    async save(draft: CategoryDraft, id?: string): Promise<Category> {
      const category = {...draft, name: draft.name.trim(), id: id ?? newId()};
      const existing = await repository.findAll();
      const others = existing.filter((c) => c.id !== category.id);
      const errors = validateCategory(category);
      if (others.some((c) => c.name.toLowerCase() === category.name.toLowerCase())) errors.name = 'Nama sudah dipakai.';
      if (others.some((c) => c.slug === category.slug)) errors.slug = 'Slug sudah dipakai.';
      assertValid(errors);

      const previousName = existing.find((c) => c.id === category.id)?.name;
      await repository.save(category);
      // ponytail: tidak atomik; pindahkan ke transaksi di server saat memakai API.
      if (previousName && previousName !== category.name) {
        for (const article of await articles.findAll()) {
          if (article.category === previousName) await articles.save({...article, category: category.name});
        }
      }
      return category;
    },

    async remove(id: string) {
      const category = (await repository.findAll()).find((c) => c.id === id);
      if (category && (await articles.findAll()).some((a) => a.category === category.name)) {
        throw new BusinessRuleError('Kategori masih dipakai artikel.');
      }
      await repository.delete(id);
    },
  };
}

export type CategoryService = ReturnType<typeof createCategoryService>;
