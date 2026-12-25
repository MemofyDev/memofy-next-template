// Konten yang boleh dibaca tanpa login: hanya yang berstatus terbit, tanpa data internal.
import type {Article, ArticleRepository} from '@/domain/article';
import type {MediaRepository} from '@/domain/media';
import type {ResourceRecord, ResourceRepository} from '@/domain/resource';

export const PUBLIC_PAGE_SIZE = 50;

interface Sources {
  articles: ArticleRepository;
  pages: ResourceRepository;
  media: MediaRepository;
}

export function createPublicContentService({articles, pages, media}: Sources) {
  const published = async () =>
    (await articles.findAll()).filter((a) => a.status === 'published').sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  const publishedPages = async () => (await pages.findAll()).filter((p) => p.status === 'published');

  const summary = ({title, slug, category, updatedAt, imageId}: Article) => ({title, slug, category, updatedAt, imageId: imageId || null});
  const page = ({title, slug, body, updatedAt}: ResourceRecord) => ({title, slug, body, updatedAt});

  return {
    async listArticles({category, page: number = 1, pageSize = 10}: {category?: string; page?: number; pageSize?: number}) {
      const matches = (await published()).filter((a) => !category || a.category === category);
      const size = Math.min(Math.max(Math.trunc(pageSize) || 10, 1), PUBLIC_PAGE_SIZE);
      const current = Math.max(Math.trunc(number) || 1, 1);
      return {items: matches.slice((current - 1) * size, current * size).map(summary), total: matches.length, page: current};
    },

    async getArticle(slug: string) {
      const found = (await published()).find((a) => a.slug === slug);
      return found ? {...summary(found), body: found.body} : null;
    },

    listPages: async () => (await publishedPages()).map(({title, slug, updatedAt}) => ({title, slug, updatedAt})),

    async getPage(slug: string) {
      const found = (await publishedPages()).find((p) => p.slug === slug);
      return found ? page(found) : null;
    },

    /** Hanya gambar yang dipakai artikel terbit; media lain tetap tertutup. */
    async getImage(id: string) {
      if (!(await published()).some((a) => a.imageId === id)) return null;
      return (await media.findAll()).find((m) => m.id === id) ?? null;
    },
  };
}
