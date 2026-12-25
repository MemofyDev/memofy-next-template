// Composition root browser: service yang sama bentuknya, dijalankan di server lewat /api/rpc.
import {RESOURCES} from '@/domain/resources';
import {createHttpAuthGateway} from '@/infrastructure/http/httpAuthGateway';
import {createHttpClient, type HttpClient} from '@/infrastructure/http/httpClient';
import type {Services} from '@/presentation/services';

/** Setiap pemanggilan `service.method(...args)` menjadi POST /api/rpc/service.method. */
function remote<T>(request: HttpClient, service: string): T {
  return new Proxy(
    {},
    {get: (_, method) => (...args: unknown[]) => request('POST', `/rpc/${service}.${String(method)}`, args)},
  ) as T;
}

export function createServices(onUnauthorized: () => void): Services {
  const request = createHttpClient({baseUrl: '/api', onUnauthorized});

  return {
    articles: remote(request, 'articles'),
    categories: remote(request, 'categories'),
    media: remote(request, 'media'),
    members: remote(request, 'members'),
    dashboard: remote(request, 'dashboard'),
    tasks: remote(request, 'tasks'),
    settings: remote(request, 'settings'),
    resources: Object.fromEntries(RESOURCES.map((def) => [def.id, remote(request, `resources.${def.id}`)])),
    // Klien tanpa onUnauthorized: 401 saat login harus tampil sebagai pesan.
    auth: createHttpAuthGateway(createHttpClient({baseUrl: '/api'}), request),
  };
}
