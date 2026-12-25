import {defineConfig} from '@playwright/test';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

const PORT = 3100;

// Memakai Chrome yang sudah terpasang, hasil build (`npm run build`), dan database sementara.
export default defineConfig({
  testDir: 'e2e',
  workers: 1,
  use: {baseURL: `http://localhost:${PORT}`, channel: 'chrome'},
  webServer: {
    command: `npx next start -p ${PORT}`,
    url: `http://localhost:${PORT}/login`,
    env: {
      DATABASE_PATH: join(tmpdir(), `cms-e2e-${Date.now()}.db`),
      ADMIN_EMAIL: 'admin@example.test',
      ADMIN_PASSWORD: 'e2e-only-password',
    },
  },
});
