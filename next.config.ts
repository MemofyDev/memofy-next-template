import type {NextConfig} from 'next';

// CSP tanpa nonce (lihat docs Next "content-security-policy"): inline masih diizinkan untuk Next dan Astryx.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${process.env.NODE_ENV === 'development' ? " 'unsafe-eval'" : ''}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' blob: data:",
  "font-src 'self' data:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join('; ');

const nextConfig: NextConfig = {
  // Dipakai Dockerfile; `next start` biasa tidak mendukung keluaran standalone.
  output: process.env.STANDALONE ? 'standalone' : undefined,
  poweredByHeader: false,
  headers: async () => [
    {
      source: '/:path*',
      headers: [
        {key: 'Content-Security-Policy', value: csp},
        {key: 'X-Frame-Options', value: 'DENY'},
        {key: 'X-Content-Type-Options', value: 'nosniff'},
        {key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin'},
      ],
    },
  ],
};

export default nextConfig;
