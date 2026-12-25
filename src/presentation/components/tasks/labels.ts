import type {Priority, TaskState} from '@/domain/task';

export const STATE: Record<TaskState, {label: string; color: 'gray' | 'blue' | 'purple' | 'teal' | 'green' | 'red'}> = {
  todo: {label: 'Rencana', color: 'gray'},
  writing: {label: 'Ditulis', color: 'blue'},
  review: {label: 'Ditinjau', color: 'purple'},
  scheduled: {label: 'Terjadwal', color: 'teal'},
  done: {label: 'Selesai', color: 'green'},
  overdue: {label: 'Terlambat', color: 'red'},
};

export const PRIORITY: Record<Priority, {label: string; tone: 'error' | 'warning' | 'accent' | 'neutral'}> = {
  urgent: {label: 'Mendesak', tone: 'error'},
  high: {label: 'Tinggi', tone: 'warning'},
  normal: {label: 'Normal', tone: 'accent'},
  low: {label: 'Rendah', tone: 'neutral'},
};

export const toOptions = (map: Record<string, {label: string}>) =>
  Object.entries(map).map(([value, {label}]) => ({value, label}));
