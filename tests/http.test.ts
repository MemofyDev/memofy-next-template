import {describe, expect, it, vi} from 'vitest';
import {ValidationError} from '@/domain/validation';
import {createHttpClient} from '@/infrastructure/http/httpClient';

const respond = (status: number, body: unknown = {}) =>
  vi.fn<typeof fetch>(async () => new Response(status === 204 ? null : JSON.stringify(body), {status}));

const client = (send: typeof fetch, onUnauthorized = () => {}) =>
  createHttpClient({baseUrl: 'https://api.test/', onUnauthorized, fetch: send});

describe('adapter HTTP', () => {
  it('menyusun URL dan body JSON', async () => {
    const send = respond(200);
    await client(send)('POST', '/x', ['a']);
    expect(send).toHaveBeenCalledWith('https://api.test/x', expect.objectContaining({method: 'POST', body: '["a"]'}));
  });

  it('memanggil onUnauthorized pada 401', async () => {
    const onUnauthorized = vi.fn();
    await expect(client(respond(401), onUnauthorized)('GET', '/x')).rejects.toMatchObject({status: 401});
    expect(onUnauthorized).toHaveBeenCalledOnce();
  });

  it('memetakan validasi 422 ke error per field', async () => {
    const request = client(respond(422, {errors: {slug: ['Sudah dipakai.']}}));
    const result = request('PUT', '/x', {});
    await expect(result).rejects.toBeInstanceOf(ValidationError);
    await expect(result).rejects.toMatchObject({errors: {slug: 'Sudah dipakai.'}});
  });

  it('memberi pesan jelas saat jaringan mati', async () => {
    const offline = vi.fn<typeof fetch>(async () => {
      throw new TypeError('fetch failed');
    });
    await expect(client(offline)('GET', '/x')).rejects.toThrow('Tidak dapat menghubungi server.');
  });
});
