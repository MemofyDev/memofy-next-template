'use client';

import {Card} from '@astryxdesign/core/Card';
import {Icon} from '@astryxdesign/core/Icon';
import {HStack, VStack} from '@astryxdesign/core/Stack';
import {Text} from '@astryxdesign/core/Text';
import {Square} from 'lucide-react';
import type {ComponentProps} from 'react';
import {Area, CartesianGrid, ComposedChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis} from 'recharts';
import type {DailyTraffic} from '@/domain/analytics';
import {GRID, SERIES, TICK} from '@/presentation/components/charts/theme';
import {formatDay, formatNumber} from '@/presentation/format';

const LABEL = {total: 'Semua', desktop: 'Desktop', mobile: 'Mobile'};
const KEYS = ['total', 'desktop', 'mobile'] as const;

const Swatch = (props: ComponentProps<typeof Square>) => <Square {...props} fill="currentColor" />;

function SeriesKey({series, text}: {series: keyof typeof SERIES; text: string}) {
  return (
    <HStack gap={2} vAlign="center">
      <Icon icon={Swatch} size="xsm" style={{color: SERIES[series]}} />
      <Text type="supporting" color="secondary">{text}</Text>
    </HStack>
  );
}

type Point = DailyTraffic & {total: number};

function ChartTooltip({active, payload}: {active?: boolean; payload?: {payload: Point}[]}) {
  const point = payload?.[0]?.payload;
  if (!active || !point) return null;
  return (
    <Card padding={3}>
      <VStack gap={1}>
        <Text type="supporting">{formatDay(point.date)}</Text>
        {KEYS.map((key) => (
          <SeriesKey key={key} series={key} text={`${LABEL[key]}: ${formatNumber(point[key])}`} />
        ))}
      </VStack>
    </Card>
  );
}

export function TrafficChart({data}: {data: DailyTraffic[]}) {
  const points: Point[] = data.map((d) => ({...d, total: d.desktop + d.mobile}));
  return (
    <VStack gap={3}>
      <ResponsiveContainer width="100%" height={300}>
        <ComposedChart data={points} margin={{top: 8, right: 8, bottom: 0, left: 0}}>
          <CartesianGrid vertical={false} stroke={GRID} />
          <XAxis dataKey="date" tickFormatter={formatDay} tick={TICK} axisLine={false} tickLine={false} minTickGap={32} />
          <YAxis tick={TICK} axisLine={false} tickLine={false} width={48} tickFormatter={formatNumber} />
          <Tooltip content={<ChartTooltip />} cursor={{stroke: GRID}} />
          <Area dataKey="total" stroke={SERIES.total} strokeWidth={2} fill={SERIES.total} fillOpacity={0.1} />
          <Line dataKey="desktop" stroke={SERIES.desktop} strokeWidth={2} dot={false} />
          <Line dataKey="mobile" stroke={SERIES.mobile} strokeWidth={2} dot={false} />
        </ComposedChart>
      </ResponsiveContainer>
      <HStack gap={6} wrap="wrap">
        {KEYS.map((key) => (
          <SeriesKey key={key} series={key} text={LABEL[key]} />
        ))}
      </HStack>
    </VStack>
  );
}
