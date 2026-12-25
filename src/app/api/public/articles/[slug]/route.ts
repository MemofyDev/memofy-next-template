import {getApp} from '@/composition.server';
import {publicJson, toResponse} from '@/server/http';

export async function GET(_: Request, {params}: {params: Promise<{slug: string}>}) {
  try {
    const {publicContent} = await getApp();
    return publicJson(await publicContent.getArticle((await params).slug));
  } catch (error) {
    return toResponse(error);
  }
}
