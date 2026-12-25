import type {Database} from '@/infrastructure/sqlite/database';

/**
 * Adapter semua port repository di atas SQLite, satu baris per record.
 * ponytail: record disimpan sebagai JSON dan difilter di use case; buat tabel
 * berkolom dan query di port bila datanya sudah ribuan.
 */
export function createSqliteCollection<T extends {id: string}>(db: Database, collection: string) {
  const all = db.prepare('SELECT data FROM records WHERE collection = ? ORDER BY rowid');
  const one = db.prepare('SELECT data FROM records WHERE collection = ? AND id = ?');
  const upsert = db.prepare(
    'INSERT INTO records (collection, id, data) VALUES (?, ?, ?) ON CONFLICT (collection, id) DO UPDATE SET data = excluded.data',
  );
  const remove = db.prepare('DELETE FROM records WHERE collection = ? AND id = ?');
  const parse = (row: unknown) => JSON.parse((row as {data: string}).data) as T;
  const insert = (item: T) => void upsert.run(collection, item.id, JSON.stringify(item));

  return {
    insert,
    findAll: async () => all.all(collection).map(parse),
    findById: async (id: string) => {
      const row = one.get(collection, id);
      return row ? parse(row) : null;
    },
    save: async (item: T) => insert(item),
    delete: async (id: string) => void remove.run(collection, id),
  };
}
