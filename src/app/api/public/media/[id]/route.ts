import {getApp} from '@/composition.server';
import {PUBLIC_HEADERS, publicJson, toResponse} from '@/server/http';

export async function GET(_: Request, {params}: {params: Promise<{id: string}>}) {
  try {
    const {publicContent} = await getApp();
    const image = await publicContent.getImage((await params).id);
    if (!image) return publicJson(null);
    const data = Buffer.from(image.url.slice(image.url.indexOf(',') + 1), 'base64');
    return new Response(data, {headers: {...PUBLIC_HEADERS, 'Content-Type': image.type}});
  } catch (error) {
    return toResponse(error);
  }
}
