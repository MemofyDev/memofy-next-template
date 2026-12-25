import {canModify, type User} from '@/domain/auth';
import type {FieldErrors} from '@/domain/validation';

export const TASK_STATUSES = ['todo', 'writing', 'review', 'scheduled', 'done'] as const;
export type TaskStatus = (typeof TASK_STATUSES)[number];
/** "overdue" tidak disimpan; diturunkan dari tenggat. */
export type TaskState = TaskStatus | 'overdue';
export const PRIORITIES = ['urgent', 'high', 'normal', 'low'] as const; // urut dari terpenting
export type Priority = (typeof PRIORITIES)[number];
export const CHANNELS = ['Blog', 'Newsletter', 'Media sosial', 'Video'] as const;

export interface TaskDraft {
  title: string;
  channel: string;
  assignee: string; // ponytail: nama anggota; ganti ke id bila nama bisa berubah
  status: TaskStatus;
  priority: Priority;
  dueDate: string; // YYYY-MM-DD
}

export interface Task extends TaskDraft {
  id: string;
  number: number;
  /** Pembuat; kosong pada data lama dan data contoh. */
  ownerId?: string;
}

/** Mengubah atau menyelesaikan: pembuat, penanggung jawab, editor, atau admin. Menghapus: tanpa penanggung jawab. */
// ponytail: penanggung jawab dicocokkan lewat nama; ganti ke id bila nama bisa kembar.
export const canWorkOnTask = (user: Pick<User, 'id' | 'role' | 'name'>, task: Pick<Task, 'ownerId' | 'assignee'>) =>
  canModify(user, task.ownerId) || task.assignee === user.name;

export const taskState = (task: Task, today: string): TaskState =>
  task.status !== 'done' && task.dueDate < today ? 'overdue' : task.status;

export function validateTask(draft: TaskDraft): FieldErrors<TaskDraft> {
  const errors: FieldErrors<TaskDraft> = {};
  if (!draft.title.trim()) errors.title = 'Judul wajib diisi.';
  if (!draft.channel) errors.channel = 'Kanal wajib dipilih.';
  if (!draft.assignee) errors.assignee = 'Penanggung jawab wajib dipilih.';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(draft.dueDate)) errors.dueDate = 'Tenggat wajib diisi.';
  return errors;
}

export interface TaskFilter {
  search: string;
  states: string[];
  channels: string[];
  assignees: string[];
  priorities: string[];
  isUpcoming: boolean;
}

export interface SavedView {
  id: string;
  name: string;
  filter: TaskFilter;
  ownerId?: string;
}

export interface TaskRepository {
  findAll(): Promise<Task[]>;
  save(task: Task): Promise<void>;
  delete(id: string): Promise<void>;
}

export interface SavedViewRepository {
  findAll(): Promise<SavedView[]>;
  save(view: SavedView): Promise<void>;
  delete(id: string): Promise<void>;
}
