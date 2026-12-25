import type {AnalyticsRepository} from '@/domain/analytics';
import {toLocalDate} from '@/domain/date';

const DAY = 86_400_000;

/** Angka semu 0..1 yang tetap untuk benih yang sama, agar grafik tidak berubah tiap muat ulang. */
const noise = (seed: number) => {
  const x = Math.sin(seed * 12.9898) * 43758.5453;
  return x - Math.floor(x);
};
const hash = (text: string) => [...text].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 100_000, 7);

/** DATA SIMULASI. Ganti dengan adapter ke layanan analitik Anda. */
export function createDemoAnalytics(now: () => Date = () => new Date()): AnalyticsRepository {
  return {
    async traffic(days) {
      // Nomor hari dari tanggal lokal; di bawah ini ia hanya dipakai sebagai tanggal kalender.
      const today = Date.parse(toLocalDate(now())) / DAY;
      return Array.from({length: days}, (_, i) => {
        const day = today - days + 1 + i;
        const weekday = new Date(day * DAY).getUTCDay();
        const weekend = weekday === 0 || weekday === 6;
        const growth = 1 + (day % 365) / 900;
        const desktop = Math.round((weekend ? 420 : 760) * growth * (0.85 + noise(day) * 0.3));
        const mobile = Math.round((weekend ? 560 : 430) * growth * (0.85 + noise(day + 1) * 0.3));
        return {
          date: new Date(day * DAY).toISOString().slice(0, 10),
          desktop,
          mobile,
          pageViews: Math.round((desktop + mobile) * (1.7 + noise(day + 2) * 0.5)),
          sessionSeconds: Math.round(230 + noise(day + 3) * 90),
          bounceRate: 38 + noise(day + 4) * 10,
        };
      });
    },
    sources: async () => [
      {label: 'Pencarian', share: 46},
      {label: 'Langsung', share: 27},
      {label: 'Media sosial', share: 18},
      {label: 'Rujukan', share: 9},
    ],
    articleViews: async (ids) => Object.fromEntries(ids.map((id) => [id, Math.round(400 + noise(hash(id)) * 4600)])),
  };
}
