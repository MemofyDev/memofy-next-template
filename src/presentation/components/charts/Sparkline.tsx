'use client';

import {Line, LineChart, ResponsiveContainer, YAxis} from 'recharts';
import {SERIES} from '@/presentation/components/charts/theme';

/** Hanya bentuk tren; angkanya sudah tertulis di kartu. */
export function Sparkline({data}: {data: number[]}) {
  return (
    <ResponsiveContainer width="100%" height={40}>
      <LineChart data={data.map((value) => ({value}))}>
        <YAxis hide domain={['dataMin', 'dataMax']} />
        <Line dataKey="value" stroke={SERIES.total} strokeWidth={2} dot={false} />
      </LineChart>
    </ResponsiveContainer>
  );
}
