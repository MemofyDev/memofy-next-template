export interface DailyTraffic {
  date: string; // YYYY-MM-DD
  desktop: number;
  mobile: number;
  pageViews: number;
  sessionSeconds: number;
  bounceRate: number; // 0-100
}

export interface TrafficSource {
  label: string;
  share: number; // 0-100
}

export interface AnalyticsRepository {
  /** `days` hari terakhir, urut dari yang terlama. */
  traffic(days: number): Promise<DailyTraffic[]>;
  sources(): Promise<TrafficSource[]>;
  articleViews(articleIds: string[]): Promise<Record<string, number>>;
}
