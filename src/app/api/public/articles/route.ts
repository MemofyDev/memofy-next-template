import {getApp} from '@/composition.server';
import {publicJson, toResponse} from '@/server/http';

export async function GET(request: Request) {
  try {
    const query = new URL(request.url).searchParams;
    const {publicContent} = await getApp();
    return publicJson(
      await publicContent.listArticles({
        category: query.get('category') ?? undefined,
        page: Number(query.get('page') ?? 1),
        pageSize: Number(query.get('pageSize') ?? 10),
      }),
    );
  } catch (error) {
    return toResponse(error);
  }
}
