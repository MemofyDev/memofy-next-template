import {expect, test, type Page} from '@playwright/test';

const ADMIN = {email: 'admin@example.test', password: 'e2e-only-password'};
const AUTHOR = {email: 'penulis@example.test', password: 'e2e-author-password'};
const PIXEL =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

async function rpc(page: Page, method: string, args: unknown[]) {
  const response = await page.request.post(`/api/rpc/${method}`, {data: args});
  expect(response.ok(), method).toBe(true);
  return response.json();
}

async function signIn(page: Page, {email, password}: {email: string; password: string}) {
  await page.goto('/login');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Kata sandi').fill(password);
  await page.getByRole('button', {name: 'Masuk'}).click();
  await expect(page.getByRole('heading', {level: 1, name: 'Dasbor'})).toBeVisible();
}

test('kepemilikan, gambar artikel, API publik, dan ganti kata sandi', async ({page, browser}) => {
  const errors: string[] = [];
  page.on('console', (message) => {
    // 401/404 memang muncul sebagai "Failed to load resource".
    if (message.type() === 'error' && !message.text().startsWith('Failed to load resource')) errors.push(message.text());
  });
  page.on('pageerror', (error) => errors.push(error.message));

  // Siapkan data sebagai admin.
  const admin = await (await browser.newContext()).newPage();
  expect((await admin.request.post('/api/auth/login', {data: ADMIN})).ok()).toBe(true);
  const member = await rpc(admin, 'members.save', [{name: 'Penulis Uji', email: AUTHOR.email, role: 'author', isActive: true}, null]);
  await rpc(admin, 'auth.setPassword', [member.id, AUTHOR.password]);
  const image = await rpc(admin, 'media.add', [{name: 'piksel.png', url: PIXEL}]);
  const draft = {title: 'Punya admin', slug: 'punya-admin', category: 'Berita', body: 'Isi', status: 'published', imageId: image.id};
  const article = await rpc(admin, 'articles.save', [draft, null]);

  // API publik dan header keamanan.
  const response = await page.request.get('/api/public/articles/punya-admin');
  expect(await response.json()).toMatchObject({title: 'Punya admin', imageId: image.id});
  expect(response.headers()['access-control-allow-origin']).toBe('*');
  expect(response.headers()['x-frame-options']).toBe('DENY');
  expect((await page.request.get(`/api/public/media/${image.id}`)).headers()['content-type']).toBe('image/png');
  expect((await page.request.get('/api/public/pages')).ok()).toBe(true);

  await signIn(page, AUTHOR);

  // Artikel orang lain hanya bisa dibaca.
  await page.goto(`/articles/${article.id}`);
  await expect(page.getByRole('heading', {level: 1, name: 'Lihat artikel'})).toBeVisible();
  await expect(page.getByLabel('Judul')).toBeDisabled();
  await expect(page.getByRole('button', {name: 'Simpan'})).toHaveCount(0);
  await expect(page.getByRole('img', {name: 'piksel.png'})).toBeVisible();

  await page.goto('/media');
  await expect(page.getByRole('img', {name: 'piksel.png'})).toBeVisible();
  await expect(page.getByRole('button', {name: 'Hapus'})).toHaveCount(0);

  await page.goto('/tasks');
  await expect(page.getByRole('heading', {level: 1, name: 'Tugas editorial'})).toBeVisible();

  // Ganti kata sandi: kembali ke halaman masuk, sandi baru berlaku.
  const password = 'e2e-author-password-2';
  await page.goto('/account');
  await page.getByLabel('Kata sandi saat ini').fill(AUTHOR.password);
  await page.getByLabel(/^Kata sandi baru/).fill(password);
  await page.getByLabel(/^Ulangi kata sandi baru/).fill(password);
  await page.getByRole('button', {name: 'Ganti kata sandi'}).click();
  await expect(page).toHaveURL(/\/login$/);
  await signIn(page, {email: AUTHOR.email, password});

  expect(errors).toEqual([]);
});
