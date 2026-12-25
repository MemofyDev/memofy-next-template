import {BusinessRuleError, ForbiddenError, ValidationError} from '@/domain/validation';
import {UnknownMethod} from '@/server/rpc';
import {BadInput} from '@/server/schema';

export const SESSION_COOKIE = 'cms.session';
const MAX_BODY = 1_000_000;

/** Header proxy bisa dipalsukan klien, jadi hanya dibaca bila TRUST_PROXY=1; entri terakhir ditambahkan proxy kita. */
export const clientIp = (request: Request) =>
  process.env.TRUST_PROXY === '1' ? (request.headers.get('x-forwarded-for')?.split(',').at(-1)?.trim() ?? '') : '';

/** Respons API publik: boleh dibaca dari situs mana pun karena tidak memakai cookie. */
export const PUBLIC_HEADERS = {'Access-Control-Allow-Origin': '*', 'Cache-Control': 'public, max-age=60'};

export function publicJson(data: unknown): Response {
  if (data === null) return Response.json({message: 'Tidak ditemukan.'}, {status: 404, headers: {'Access-Control-Allow-Origin': '*'}});
  return Response.json(data, {headers: PUBLIC_HEADERS});
}

export const fail = (status: number, message: string) => Response.json({message}, {status});

/** Hanya menerima JSON: form lintas situs tidak bisa mengirimnya tanpa preflight CORS. */
export async function readJson(request: Request): Promise<unknown> {
  if (!request.headers.get('content-type')?.startsWith('application/json')) throw new BadInput('Harus JSON.');
  const text = await request.text();
  if (text.length > MAX_BODY) throw new BadInput('Data terlalu besar.');
  try {
    return JSON.parse(text);
  } catch {
    throw new BadInput('JSON tidak valid.');
  }
}

export function toResponse(error: unknown): Response {
  if (error instanceof ValidationError) return Response.json({errors: error.errors}, {status: 422});
  if (error instanceof BadInput) return fail(400, error.message);
  if (error instanceof ForbiddenError) return fail(403, error.message);
  if (error instanceof UnknownMethod) return fail(404, error.message);
  if (error instanceof BusinessRuleError) return fail(409, error.message);
  console.error(error);
  return fail(500, 'Terjadi kesalahan di server.');
}
