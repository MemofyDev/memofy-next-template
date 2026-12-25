import {describe, expect, it} from 'vitest';
import {toLocalDate} from '@/domain/date';
import {createDemoAnalytics} from '@/infrastructure/demoAnalytics';

process.env.TZ = 'Asia/Jakarta';

describe('tanggal lokal', () => {
  // 01.00 WIB masih tanggal 1 Januari menurut UTC.
  const earlyMorning = new Date('2026-01-02T01:00:00+07:00');

  it('memakai tanggal pengguna, bukan UTC', () => {
    expect(toLocalDate(earlyMorning)).toBe('2026-01-02');
  });

  it('trafik simulasi berakhir pada hari ini', async () => {
    const days = await createDemoAnalytics(() => earlyMorning).traffic(2);
    expect(days.map((d) => d.date)).toEqual(['2026-01-01', '2026-01-02']);
  });
});
