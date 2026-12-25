import {describe, expect, it} from 'vitest';
import {createDashboardService} from '@/application/dashboardService';
import {seedArticles, seedCategories, seedMembers} from '@/infrastructure/seed';

const repo = <T>(items: T[]) => ({findAll: async () => items});
const day = (desktop: number) => ({date: '2026-12-01', desktop, mobile: 0, pageViews: 0, sessionSeconds: 60, bounceRate: 40});

describe('dashboardService', () => {
  it('membandingkan periode dan meringkas konten', async () => {
    const service = createDashboardService({
      analytics: {
        traffic: async () => [day(100), day(100), day(150), day(150)],
        sources: async () => [],
        articleViews: async (ids) => Object.fromEntries(ids.map((id, i) => [id, i])),
      },
      articles: repo(seedArticles),
      categories: repo(seedCategories),
      media: repo([]),
      members: repo(seedMembers),
    });
    const {metrics, content, popular} = await service.overview(2);
    expect(metrics.visitors).toMatchObject({value: 300, change: 50});
    expect(metrics.pageViews.change).toBeNull();
    expect(content).toMatchObject({articles: 12, published: 8, drafts: 4, activeMembers: 2});
    expect(popular).toHaveLength(5);
    expect(popular[0].views).toBeGreaterThan(popular[4].views);
  });
});
