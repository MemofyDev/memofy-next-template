import type {AnalyticsRepository, DailyTraffic} from '@/domain/analytics';
import type {ArticleRepository} from '@/domain/article';
import type {CategoryRepository} from '@/domain/category';
import type {MediaRepository} from '@/domain/media';
import type {MemberRepository} from '@/domain/member';

export interface Metric {
  value: number;
  /** Persen perubahan terhadap periode sebelumnya; null bila pembandingnya nol. */
  change: number | null;
  trend: number[];
}

const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);
const average = (values: number[]) => (values.length ? sum(values) / values.length : 0);

function metric(
  current: DailyTraffic[],
  previous: DailyTraffic[],
  pick: (day: DailyTraffic) => number,
  aggregate: (values: number[]) => number,
): Metric {
  const trend = current.map(pick);
  const value = aggregate(trend);
  const before = aggregate(previous.map(pick));
  return {value, trend, change: before ? ((value - before) / before) * 100 : null};
}

export function createDashboardService(deps: {
  analytics: AnalyticsRepository;
  articles: Pick<ArticleRepository, 'findAll'>;
  categories: Pick<CategoryRepository, 'findAll'>;
  media: Pick<MediaRepository, 'findAll'>;
  members: Pick<MemberRepository, 'findAll'>;
}) {
  return {
    async overview(days: number) {
      const [traffic, sources, articles, categories, media, members] = await Promise.all([
        deps.analytics.traffic(days * 2),
        deps.analytics.sources(),
        deps.articles.findAll(),
        deps.categories.findAll(),
        deps.media.findAll(),
        deps.members.findAll(),
      ]);
      const previous = traffic.slice(0, -days);
      const current = traffic.slice(-days);
      const published = articles.filter((a) => a.status === 'published');
      const views = await deps.analytics.articleViews(published.map((a) => a.id));

      return {
        traffic: current,
        sources,
        metrics: {
          visitors: metric(current, previous, (d) => d.desktop + d.mobile, sum),
          pageViews: metric(current, previous, (d) => d.pageViews, sum),
          sessionSeconds: metric(current, previous, (d) => d.sessionSeconds, average),
          bounceRate: metric(current, previous, (d) => d.bounceRate, average),
        },
        content: {
          articles: articles.length,
          published: published.length,
          drafts: articles.length - published.length,
          media: media.length,
          activeMembers: members.filter((m) => m.isActive).length,
        },
        byCategory: categories
          .map((c) => ({name: c.name, total: articles.filter((a) => a.category === c.name).length}))
          .sort((a, b) => b.total - a.total),
        popular: published
          .map((a) => ({...a, views: views[a.id] ?? 0}))
          .sort((a, b) => b.views - a.views)
          .slice(0, 5),
        recent: [...articles].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 5),
      };
    },
  };
}

export type DashboardService = ReturnType<typeof createDashboardService>;
export type DashboardOverview = Awaited<ReturnType<DashboardService['overview']>>;
