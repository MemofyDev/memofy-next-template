// Composition root server: merakit adapter SQLite ke use case yang sama dipakai test.
import {createArticleService} from '@/application/articleService';
import {createCategoryService} from '@/application/categoryService';
import {createDashboardService} from '@/application/dashboardService';
import {createMediaService} from '@/application/mediaService';
import {createPublicContentService} from '@/application/publicContentService';
import {createMemberService} from '@/application/memberService';
import {createResourceService} from '@/application/resourceService';
import {createSettingsService} from '@/application/settingsService';
import {createTaskService} from '@/application/taskService';
import type {Article} from '@/domain/article';
import type {Category} from '@/domain/category';
import type {Media} from '@/domain/media';
import type {Member} from '@/domain/member';
import type {ResourceRecord} from '@/domain/resource';
import {RESOURCES} from '@/domain/resources';
import type {SiteSettings} from '@/domain/settings';
import type {SavedView, Task} from '@/domain/task';
import {createDemoAnalytics} from '@/infrastructure/demoAnalytics';
import {seedArticles, seedCategories, seedMembers, seedResources, seedTasks} from '@/infrastructure/seed';
import {createAuth} from '@/infrastructure/sqlite/auth';
import {openDatabase, type Database} from '@/infrastructure/sqlite/database';
import {createSqliteCollection} from '@/infrastructure/sqlite/sqliteCollection';

/** Data contoh ditulis sekali saja, jadi record yang dihapus tidak muncul lagi. */
function seed(db: Database) {
  if (db.prepare("SELECT 1 FROM meta WHERE key = 'seeded'").get()) return;
  const insert = <T extends {id: string}>(name: string, items: T[]) => items.forEach(createSqliteCollection<T>(db, name).insert);
  db.exec('BEGIN');
  insert('articles', seedArticles);
  insert('categories', seedCategories);
  insert('members', seedMembers);
  insert('tasks', seedTasks);
  for (const def of RESOURCES) insert(def.id, seedResources[def.id] ?? []);
  db.exec("INSERT INTO meta (key) VALUES ('seeded')");
  db.exec('COMMIT');
}

export async function createApp(db: Database) {
  seed(db);
  const articles = createSqliteCollection<Article>(db, 'articles');
  const categories = createSqliteCollection<Category>(db, 'categories');
  const media = createSqliteCollection<Media>(db, 'media');
  const members = createSqliteCollection<Member>(db, 'members');
  const auth = createAuth(db, members);
  await auth.ensureAdmin(process.env.ADMIN_EMAIL, process.env.ADMIN_PASSWORD);

  return {
    auth,
    publicContent: createPublicContentService({articles, media, pages: createSqliteCollection<ResourceRecord>(db, 'pages')}),
    services: {
      articles: createArticleService(articles, categories, media),
      categories: createCategoryService(categories, articles),
      media: createMediaService(media, articles),
      members: createMemberService(members),
      dashboard: createDashboardService({analytics: createDemoAnalytics(), articles, categories, media, members}),
      tasks: createTaskService(createSqliteCollection<Task>(db, 'tasks'), createSqliteCollection<SavedView>(db, 'taskViews')),
      settings: createSettingsService(createSqliteCollection<SiteSettings & {id: string}>(db, 'settings')),
      resources: Object.fromEntries(
        RESOURCES.map((def) => [def.id, createResourceService(def, createSqliteCollection<ResourceRecord>(db, def.id))]),
      ),
    },
  };
}

export type App = Awaited<ReturnType<typeof createApp>>;

// Disimpan di globalThis agar hot reload tidak membuka database berulang kali.
const cache = globalThis as {cmsApp?: Promise<App>};
export const getApp = () => (cache.cmsApp ??= createApp(openDatabase(process.env.DATABASE_PATH || 'data/cms.db')));
