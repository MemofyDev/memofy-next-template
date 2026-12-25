import {cookies} from 'next/headers';
import {getApp} from '@/composition.server';
import {SESSION_SECONDS} from '@/domain/auth';
import {clientIp, fail, readJson, SESSION_COOKIE, toResponse} from '@/server/http';
import {obj, str} from '@/server/schema';

export async function POST(request: Request) {
  try {
    const {email, password} = obj({email: str, password: str})(await readJson(request));
    const session = await (await getApp()).auth.login(email, password, clientIp(request));
    if (!session) return fail(401, 'Email atau kata sandi salah.');
    (await cookies()).set(SESSION_COOKIE, session.token, {
      httpOnly: true,
      sameSite: 'strict',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: SESSION_SECONDS,
    });
    return Response.json(session.user);
  } catch (error) {
    return toResponse(error);
  }
}
