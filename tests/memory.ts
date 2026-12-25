import {openDatabase} from '@/infrastructure/sqlite/database';
import {createSqliteCollection} from '@/infrastructure/sqlite/sqliteCollection';

/** Repository asli di database sementara. */
export function collection<T extends {id: string}>(seed: T[] = []) {
  const repository = createSqliteCollection<T>(openDatabase(':memory:'), 'test');
  seed.forEach(repository.insert);
  return repository;
}
