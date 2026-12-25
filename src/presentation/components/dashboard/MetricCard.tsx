'use client';

import {Card} from '@astryxdesign/core/Card';
import {Icon} from '@astryxdesign/core/Icon';
import {HStack, VStack} from '@astryxdesign/core/Stack';
import {Heading, Text} from '@astryxdesign/core/Text';
import {ArrowDown, ArrowUp} from 'lucide-react';
import type {Metric} from '@/application/dashboardService';
import {Sparkline} from '@/presentation/components/charts/Sparkline';
import {formatPercent} from '@/presentation/format';

interface Props {
  label: string;
  metric: Metric;
  format: (value: number) => string;
  /** true bila turun berarti membaik (mis. rasio pentalan). */
  lowerIsBetter?: boolean;
}

export function MetricCard({label, metric, format, lowerIsBetter = false}: Props) {
  const {value, change, trend} = metric;
  const isUp = (change ?? 0) >= 0;
  return (
    <Card padding={4}>
      <VStack gap={2}>
        <Text color="secondary">{label}</Text>
        <HStack gap={2} vAlign="center" wrap="wrap">
          <Heading level={2}>{format(value)}</Heading>
          {change !== null && (
            <HStack gap={1} vAlign="center">
              <Icon icon={isUp ? ArrowUp : ArrowDown} size="xsm" color={isUp !== lowerIsBetter ? 'success' : 'error'} />
              <Text type="supporting">{`${isUp ? '+' : ''}${formatPercent(change)}`}</Text>
            </HStack>
          )}
        </HStack>
        <Text type="supporting" color="secondary">Dibanding periode sebelumnya</Text>
        <Sparkline data={trend} />
      </VStack>
    </Card>
  );
}
