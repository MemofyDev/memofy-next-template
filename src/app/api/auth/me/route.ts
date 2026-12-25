import {cookies} from 'next/headers';
import {getApp} from '@/composition.server';
import {SESSION_COOKIE, toResponse} from '@/server/http';

export async function GET() {
  try {
    const user = await (await getApp()).auth.userFor((await cookies()).get(SESSION_COOKIE)?.value);
    // 200 + null: "belum masuk" bukan sebuah error.
    return Response.json(user);
  } catch (error) {
    return toResponse(error);
  }
}
