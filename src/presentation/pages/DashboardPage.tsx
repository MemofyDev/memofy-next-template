'use client';

import {Button} from '@astryxdesign/core/Button';
import {Card} from '@astryxdesign/core/Card';
import {Collapsible} from '@astryxdesign/core/Collapsible';
import {Grid} from '@astryxdesign/core/Grid';
import {Icon} from '@astryxdesign/core/Icon';
import {Link} from '@astryxdesign/core/Link';
import {List, ListItem} from '@astryxdesign/core/List';
import {ProgressBar} from '@astryxdesign/core/ProgressBar';
import {SegmentedControl, SegmentedControlItem} from '@astryxdesign/core/SegmentedControl';
import {HStack, VStack} from '@astryxdesign/core/Stack';
import {pixel, proportional, Table, type TableColumn} from '@astryxdesign/core/Table';
import {Heading, Text} from '@astryxdesign/core/Text';
import {FileText, Image, PencilLine, RefreshCw, Send, Users} from 'lucide-react';
import {useCallback, useState} from 'react';
import {canAccess} from '@/domain/auth';
import type {DashboardOverview} from '@/application/dashboardService';
import {ArticleStatusLabel} from '@/presentation/components/ArticleStatusLabel';
import {AsyncStatus} from '@/presentation/components/AsyncStatus';
import {TrafficChart} from '@/presentation/components/charts/TrafficChart';
import {MetricCard} from '@/presentation/components/dashboard/MetricCard';
import {SectionCard} from '@/presentation/components/dashboard/SectionCard';
import {Page} from '@/presentation/components/Page';
import {formatDay, formatDuration, formatNumber, formatPercent} from '@/presentation/format';
import {useAsync} from '@/presentation/hooks/useAsync';
import {useServices} from '@/presentation/services';
import {useSession} from '@/presentation/session';

export function DashboardPage() {
  const {dashboard} = useServices();
  const {user} = useSession();
  const [days, setDays] = useState(30);
  const {data, error, reload} = useAsync(useCallback(() => dashboard.overview(days), [dashboard, days]));

  return (
    <Page
      title="Dasbor"
      actions={
        <HStack gap={2} vAlign="center" wrap="wrap">
          <SegmentedControl label="Periode" value={String(days)} onChange={(value) => setDays(Number(value))}>
            <SegmentedControlItem value="7" label="7 hari" />
            <SegmentedControlItem value="30" label="30 hari" />
            <SegmentedControlItem value="90" label="90 hari" />
          </SegmentedControl>
          <Button label="Muat ulang" icon={<Icon icon={RefreshCw} size="sm" />} onClick={reload} />
          <Button label="Tulis artikel" variant="primary" href="/articles/new" />
        </HStack>
      }>
      <Text color="secondary">{`Halo, ${user?.name}. Data pengunjung di halaman ini adalah simulasi.`}</Text>
      <AsyncStatus data={data} error={error} />
      {data && <Overview data={data} />}
    </Page>
  );
}

type Popular = DashboardOverview['popular'][number] & Record<string, unknown>;
type Traffic = DashboardOverview['traffic'][number] & Record<string, unknown>;

const popularColumns: TableColumn<Popular>[] = [
  {key: 'title', header: 'Judul', width: proportional(2), renderCell: (a) => <Link href={`/articles/${a.id}`}>{a.title}</Link>},
  {key: 'category', header: 'Kategori', width: proportional(1)},
  {key: 'views', header: 'Dilihat', width: pixel(100), align: 'end', renderCell: (a) => formatNumber(a.views)},
];

const trafficColumns: TableColumn<Traffic>[] = [
  {key: 'date', header: 'Tanggal', renderCell: (d) => formatDay(d.date)},
  {key: 'desktop', header: 'Desktop', align: 'end', renderCell: (d) => formatNumber(d.desktop)},
  {key: 'mobile', header: 'Mobile', align: 'end', renderCell: (d) => formatNumber(d.mobile)},
  {key: 'pageViews', header: 'Tampilan', align: 'end', renderCell: (d) => formatNumber(d.pageViews)},
];

function Overview({data}: {data: DashboardOverview}) {
  const {user} = useSession();
  const {metrics, content, traffic, sources, byCategory, popular, recent} = data;
  const counts = [
    {label: 'Total artikel', value: content.articles, icon: FileText, href: '/articles'},
    {label: 'Terbit', value: content.published, icon: Send, href: '/articles'},
    {label: 'Draf', value: content.drafts, icon: PencilLine, href: '/articles'},
    {label: 'Media', value: content.media, icon: Image, href: '/media'},
    {label: 'Pengguna aktif', value: content.activeMembers, icon: Users, href: '/users'},
  ];

  return (
    <VStack gap={5}>
      <SectionCard title="Pengunjung (simulasi)">
        <TrafficChart data={traffic} />
        <Collapsible trigger="Lihat data sebagai tabel" defaultIsOpen={false}>
          <Table<Traffic> data={[...traffic].reverse() as Traffic[]} columns={trafficColumns} idKey="date" density="compact" />
        </Collapsible>
      </SectionCard>

      <Grid columns={{minWidth: 220, max: 4}} gap={4}>
        <MetricCard label="Pengunjung" metric={metrics.visitors} format={formatNumber} />
        <MetricCard label="Tampilan halaman" metric={metrics.pageViews} format={formatNumber} />
        <MetricCard label="Rata-rata sesi" metric={metrics.sessionSeconds} format={formatDuration} />
        <MetricCard label="Rasio pentalan" metric={metrics.bounceRate} format={formatPercent} lowerIsBetter />
      </Grid>

      <Grid columns={{minWidth: 160, max: 5}} gap={4}>
        {counts.map((item) => (
          <Card key={item.label} padding={4}>
            <VStack gap={2}>
              <HStack gap={2} vAlign="center">
                <Icon icon={item.icon} size="sm" color="secondary" />
                {user && canAccess(user.role, item.href) ? (
                  <Link href={item.href} color="secondary">{item.label}</Link>
                ) : (
                  <Text color="secondary">{item.label}</Text>
                )}
              </HStack>
              <Heading level={2}>{item.value}</Heading>
            </VStack>
          </Card>
        ))}
      </Grid>

      <Grid columns={{minWidth: 320, max: 2}} gap={4}>
        <SectionCard title="Sumber trafik (simulasi)">
          {sources.map((source) => (
            <ProgressBar key={source.label} label={source.label} value={source.share} max={100} hasValueLabel />
          ))}
        </SectionCard>
        <SectionCard title="Artikel per kategori">
          {byCategory.map((category) => (
            <ProgressBar
              key={category.name}
              label={category.name}
              value={category.total}
              max={Math.max(1, content.articles)}
              hasValueLabel
              formatValueLabel={(value) => `${value} artikel`}
            />
          ))}
        </SectionCard>
      </Grid>

      <Grid columns={{minWidth: 360, max: 2}} gap={4}>
        <SectionCard title="Artikel terpopuler (simulasi)">
          <Table<Popular> data={popular as Popular[]} columns={popularColumns} idKey="id" density="compact" hasHover />
        </SectionCard>
        <SectionCard title="Terakhir diubah" action={<Link href="/articles">Semua artikel</Link>}>
          <List hasDividers>
            {recent.map((article) => (
              <ListItem
                key={article.id}
                label={article.title}
                description={article.category}
                href={`/articles/${article.id}`}
                endContent={<ArticleStatusLabel status={article.status} />}
              />
            ))}
          </List>
        </SectionCard>
      </Grid>
    </VStack>
  );
}
