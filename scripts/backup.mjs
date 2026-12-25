// Salinan konsisten database SQLite, aman dijalankan saat aplikasi hidup.
import {DatabaseSync} from 'node:sqlite';

const source = process.env.DATABASE_PATH || 'data/cms.db';
const target = process.argv[2] ?? `${source}.${new Date().toISOString().replaceAll(':', '-')}.bak`;

new DatabaseSync(source, {readOnly: true}).prepare('VACUUM INTO ?').run(target);
console.log(`Backup tersimpan: ${target}`);
