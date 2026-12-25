import {
  canEditArticle,
  validateArticle,
  type Article,
  type ArticleDraft,
  type ArticleRepository,
  type ArticleStatus,
} from '@/domain/article';
import type {CategoryRepository} from '@/domain/category';
import type {MediaRepository} from '@/domain/media';
import type {User} from '@/domain/auth';
import {assertValid, ForbiddenError} from '@/domain/validation';

export interface ArticleQuery {
  search: string;
  status: ArticleStatus | 'all';
  page: number;
  pageSize: number;
}

export function createArticleService(
  repository: ArticleRepository,
  categories: Pick<CategoryRepository, 'findAll'>,
  media: Pick<MediaRepository, 'findAll'>,
  newId: () => string = () => crypto.randomUUID(),
  now: () => Date = () => new Date(),
) {
  const newestFirst = async () =>
    (await repository.findAll()).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

  // ponytail: filter & paginasi di memori; pindahkan ke port repository saat datanya besar.
  async function list({search, status, page, pageSize}: ArticleQuery) {
    const term = search.trim().toLowerCase();
    const matches = (await newestFirst()).filter(
      (a) => (status === 'all' || a.status === status) && a.title.toLowerCase().includes(term),
    );
    const lastPage = Math.max(1, Math.ceil(matches.length / pageSize));
    const current = Math.min(page, lastPage);
    return {
      items: matches.slice((current - 1) * pageSize, current * pageSize),
      total: matches.length,
      page: current,
    };
  }

  /** Artikel yang sudah ada (atau null); melempar bila `actor` tidak boleh mengubahnya. */
  async function editable(actor: User, id: string) {
    const existing = await repository.findById(id);
    if (existing && !canEditArticle(actor, existing)) throw new ForbiddenError('Anda hanya bisa mengubah artikel sendiri.');
    return existing;
  }

  return {
    /** Operasi atas nama satu pengguna, sehingga aturan kepemilikan tidak bisa terlewat. */
    as: (actor: User) => ({
      list,
      get: (id: string) => repository.findById(id),

      async save(draft: ArticleDraft, id?: string): Promise<Article> {
        const existing = id ? await editable(actor, id) : null;
        const errors = validateArticle(draft);
        const taken = (await repository.findAll()).some((a) => a.slug === draft.slug && a.id !== id);
        if (taken) errors.slug = 'Slug sudah dipakai artikel lain.';
        if (!errors.category && !(await categories.findAll()).some((c) => c.name === draft.category)) {
          errors.category = 'Kategori tidak terdaftar.';
        }
        if (draft.imageId && !(await media.findAll()).some((m) => m.id === draft.imageId)) {
          errors.imageId = 'Gambar tidak ditemukan.';
        }
        assertValid(errors);

        const article = {
          ...draft,
          id: id ?? newId(),
          authorId: existing ? existing.authorId : actor.id,
          updatedAt: now().toISOString(),
        };
        await repository.save(article);
        return article;
      },

      async remove(id: string) {
        await editable(actor, id);
        await repository.delete(id);
      },
    }),
  };
}

export type ArticleService = ReturnType<typeof createArticleService>;
/** Bentuk yang dipakai presentation: pengguna sudah terikat (di browser lewat sesi). */
export type ArticleActions = ReturnType<ArticleService['as']>;
