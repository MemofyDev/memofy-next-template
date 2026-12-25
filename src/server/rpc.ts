// Daftar method yang boleh dipanggil dari jaringan, beserta hak akses dan bentuk inputnya.
import type {App} from '@/composition.server';
import {ARTICLE_STATUSES} from '@/domain/article';
import {canAccess, type User} from '@/domain/auth';
import {MEDIA_TYPES} from '@/domain/media';
import {ROLES} from '@/domain/member';
import {RESOURCES} from '@/domain/resources';
import {PRIORITIES, TASK_STATUSES} from '@/domain/task';
import {BusinessRuleError, ForbiddenError} from '@/domain/validation';
import {arr, BadInput, bool, int, obj, oneOf, optional, str, type Parser} from '@/server/schema';

export class UnknownMethod extends Error {}

interface Method {
  /** Halaman yang hak aksesnya dipakai (lihat canAccess). */
  page: string;
  input: Parser[];
  run: (app: App, args: never[], user: User) => unknown;
}

const method = <const P extends Parser[]>(
  page: string,
  input: P,
  run: (app: App, args: {[K in keyof P]: ReturnType<P[K]>}, user: User) => unknown,
): Method => ({page, input, run: run as Method['run']});

const id = optional(str);
const filter = obj({search: str, states: arr(str), channels: arr(str), assignees: arr(str), priorities: arr(str), isUpcoming: bool});

/** Ukuran dan tipe dihitung dari isi data URL, bukan dipercaya dari klien. */
const upload: Parser<{name: string; type: string; size: number; url: string}> = (value) => {
  const {name, url} = obj({name: str, url: str})(value);
  const [, type, data] = /^data:([\w/+.-]+);base64,([A-Za-z0-9+/]*={0,2})$/.exec(url) ?? [];
  if (!type || !MEDIA_TYPES.includes(type)) throw new BusinessRuleError('Hanya gambar PNG, JPEG, WebP, atau GIF.');
  return {name, type, size: Buffer.from(data, 'base64').length, url};
};

const METHODS: Record<string, Method> = {
  'articles.list': method(
    '/articles',
    [obj({search: str, status: oneOf([...ARTICLE_STATUSES, 'all']), page: int, pageSize: int})],
    ({services}, [query], user) => services.articles.as(user).list(query),
  ),
  'articles.get': method('/articles', [str], ({services}, [key], user) => services.articles.as(user).get(key)),
  'articles.save': method(
    '/articles',
    [obj({title: str, slug: str, category: str, body: str, status: oneOf(ARTICLE_STATUSES), imageId: (v: unknown) => str(v ?? '')}), id],
    ({services}, [draft, key], user) => services.articles.as(user).save(draft, key),
  ),
  'articles.remove': method('/articles', [str], ({services}, [key], user) => services.articles.as(user).remove(key)),

  // Dibaca form artikel, jadi mengikuti hak akses artikel.
  'categories.list': method('/articles', [], ({services}) => services.categories.list()),
  'categories.save': method('/categories', [obj({name: str, slug: str, description: str}), id], ({services}, [draft, key]) =>
    services.categories.save(draft, key),
  ),
  'categories.remove': method('/categories', [str], ({services}, [key]) => services.categories.remove(key)),

  'media.list': method('/media', [], ({services}, [], user) => services.media.as(user).list()),
  'media.add': method('/media', [upload], ({services}, [file], user) => services.media.as(user).add(file)),
  'media.remove': method('/media', [str], ({services}, [key], user) => services.media.as(user).remove(key)),

  // Dibaca halaman tugas untuk daftar penanggung jawab; email hanya untuk yang mengelola pengguna.
  'members.list': method('/tasks', [str], async ({services}, [search], user) => {
    const members = await services.members.list(search);
    return canAccess(user.role, '/users') ? members : members.map((m) => ({...m, email: ''}));
  }),
  'members.save': method('/users', [obj({name: str, email: str, role: oneOf(ROLES), isActive: bool}), id], ({services}, [draft, key]) =>
    services.members.save(draft, key),
  ),
  'members.remove': method('/users', [str], ({services}, [key]) => services.members.remove(key)),
  'auth.setPassword': method('/users', [str, str], ({auth}, [memberId, password]) => auth.setPassword(memberId, password)),

  'auth.changePassword': method('/account', [str, str], ({auth}, [current, password], user) =>
    auth.changePassword(user.id, current, password),
  ),

  'dashboard.overview': method('/', [int], ({services}, [days]) => services.dashboard.overview(Math.min(Math.max(days, 1), 365))),

  'tasks.list': method('/tasks', [], ({services}, [], user) => services.tasks.as(user).list()),
  'tasks.views': method('/tasks', [], ({services}, [], user) => services.tasks.as(user).views()),
  'tasks.saveView': method('/tasks', [str, filter], ({services}, [name, value], user) => services.tasks.as(user).saveView(name, value)),
  'tasks.removeView': method('/tasks', [str], ({services}, [key], user) => services.tasks.as(user).removeView(key)),
  'tasks.save': method(
    '/tasks',
    [obj({title: str, channel: str, assignee: str, status: oneOf(TASK_STATUSES), priority: oneOf(PRIORITIES), dueDate: str}), id],
    ({services}, [draft, key], user) => services.tasks.as(user).save(draft, key),
  ),
  'tasks.complete': method('/tasks', [arr(str)], ({services}, [ids], user) => services.tasks.as(user).complete(ids)),
  'tasks.remove': method('/tasks', [arr(str)], ({services}, [ids], user) => services.tasks.as(user).remove(ids)),

  'settings.get': method('/', [], ({services}) => services.settings.get()),
  'settings.save': method(
    '/settings',
    [obj({siteName: str, tagline: str, contactEmail: str, postsPerPage: int, isCommentsEnabled: bool})],
    ({services}, [value]) => services.settings.save(value),
  ),

  ...Object.fromEntries(
    RESOURCES.flatMap((def) => {
      const page = `/${def.id}`;
      const draft = obj(Object.fromEntries(def.fields.map((f) => [f.key, (v: unknown) => str(v ?? '')])));
      return [
        [`resources.${def.id}.list`, method(page, [str], ({services}, [search]) => services.resources[def.id].list(search))],
        [`resources.${def.id}.save`, method(page, [draft, id], ({services}, [value, key]) => services.resources[def.id].save(value, key))],
        [`resources.${def.id}.remove`, method(page, [str], ({services}, [key]) => services.resources[def.id].remove(key))],
      ];
    }),
  ),
};

export async function call(app: App, user: User, name: string, args: unknown): Promise<unknown> {
  if (!Object.hasOwn(METHODS, name)) throw new UnknownMethod('Method tidak dikenal.');
  const {page, input, run} = METHODS[name];
  if (!canAccess(user.role, page)) throw new ForbiddenError('Tidak punya akses.');
  if (!Array.isArray(args) || args.length > input.length) throw new BadInput('Input tidak valid.');
  return run(app, input.map((parse, i) => parse(args[i])) as never[], user);
}
