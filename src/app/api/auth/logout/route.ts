import {cookies} from 'next/headers';
import {getApp} from '@/composition.server';
import {readJson, SESSION_COOKIE, toResponse} from '@/server/http';

export async function POST(request: Request) {
  try {
    await readJson(request);
    const store = await cookies();
    const token = store.get(SESSION_COOKIE)?.value;
    if (token) (await getApp()).auth.logout(token);
    store.delete(SESSION_COOKIE);
    return new Response(null, {status: 204});
  } catch (error) {
    return toResponse(error);
  }
}
