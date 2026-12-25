import {getApp} from '@/composition.server';
import {publicJson, toResponse} from '@/server/http';

// Tanpa ini Next merender daftar sekali saat build.
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const {publicContent} = await getApp();
    return publicJson(await publicContent.listPages());
  } catch (error) {
    return toResponse(error);
  }
}
