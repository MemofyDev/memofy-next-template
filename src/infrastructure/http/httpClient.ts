import {ValidationError} from '@/domain/validation';

export class HttpError extends Error {
  readonly status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export interface HttpClientOptions {
  baseUrl: string;
  onUnauthorized?: () => void;
  fetch?: typeof fetch;
  timeoutMs?: number;
}

export function createHttpClient({
  baseUrl,
  onUnauthorized,
  fetch: send = (...args) => fetch(...args),
  timeoutMs = 15_000,
}: HttpClientOptions) {
  return async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
    let response: Response;
    try {
      response = await send(`${baseUrl.replace(/\/$/, '')}${path}`, {
        method,
        headers: {
          Accept: 'application/json',
          ...(body !== undefined && {'Content-Type': 'application/json'}),
        },
        body: body === undefined ? undefined : JSON.stringify(body),
        signal: AbortSignal.timeout(timeoutMs),
      });
    } catch {
      throw new HttpError(0, 'Tidak dapat menghubungi server.');
    }

    if (response.ok) {
      return (response.status === 204 ? undefined : await response.json()) as T;
    }
    if (response.status === 401) onUnauthorized?.();

    const payload = (await response.json().catch(() => ({}))) as {
      message?: string;
      errors?: Record<string, string | string[]>;
    };
    // Format validasi Laravel: {errors: {field: ['pesan']}} -> tampil per field di form.
    if (response.status === 422 && payload.errors) {
      throw new ValidationError(Object.fromEntries(Object.entries(payload.errors).map(([k, v]) => [k, [v].flat()[0]])));
    }
    throw new HttpError(response.status, payload.message ?? `Permintaan gagal (${response.status}).`);
  };
}

export type HttpClient = ReturnType<typeof createHttpClient>;
