import {cookies} from 'next/headers';
import {getApp} from '@/composition.server';
import {fail, readJson, SESSION_COOKIE, toResponse} from '@/server/http';
import {call} from '@/server/rpc';

export async function POST(request: Request, {params}: {params: Promise<{method: string}>}) {
  try {
    const app = await getApp();
    const user = await app.auth.userFor((await cookies()).get(SESSION_COOKIE)?.value);
    if (!user) return fail(401, 'Silakan masuk kembali.');
    const result = await call(app, user, (await params).method, await readJson(request));
    return Response.json(result ?? null);
  } catch (error) {
    return toResponse(error);
  }
}
