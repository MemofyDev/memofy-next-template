export const formatNumber = (value: number) =>
  new Intl.NumberFormat('id-ID', {notation: value >= 10_000 ? 'compact' : 'standard', maximumFractionDigits: 1}).format(value);

export const formatDay = (isoDate: string) =>
  new Date(isoDate).toLocaleDateString('id-ID', {day: 'numeric', month: 'short', timeZone: 'UTC'});

export const formatDuration = (seconds: number) => {
  const total = Math.round(seconds);
  return `${Math.floor(total / 60)}m ${String(total % 60).padStart(2, '0')}d`;
};

export const formatPercent = (value: number) =>
  `${value.toLocaleString('id-ID', {maximumFractionDigits: 1})}%`;
