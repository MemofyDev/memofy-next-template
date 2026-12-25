import {describe, expect, it} from 'vitest';
import {createResourceService} from '@/application/resourceService';
import {createTaskService, EMPTY_FILTER, filterTasks} from '@/application/taskService';
import {RESOURCES} from '@/domain/resources';
import type {SavedView, Task} from '@/domain/task';
import {seedResources} from '@/infrastructure/seed';
import {collection} from './memory';

const task = (id: string, dueDate: string, status: Task['status'] = 'writing'): Task => ({
  id, number: 1001, title: id, channel: 'Blog', assignee: 'A', status, priority: 'normal', dueDate,
});

describe('filterTasks', () => {
  const tasks = [task('lama', '2026-01-01'), task('nanti', '2026-03-01'), task('beres', '2026-01-01', 'done')];
  const ids = (patch: Partial<typeof EMPTY_FILTER>) =>
    filterTasks(tasks, {...EMPTY_FILTER, ...patch}, '2026-02-01').map((t) => t.id);

  it('menurunkan status terlambat dari tenggat, kecuali yang selesai', () => {
    expect(ids({states: ['overdue']})).toEqual(['lama']);
    expect(ids({states: ['writing']})).toEqual(['nanti']);
    expect(ids({isUpcoming: true})).toEqual(['nanti']);
    expect(ids({})).toHaveLength(3);
  });

  it('memberi nomor urut dan hanya menyelesaikan yang dipilih', async () => {
    const service = createTaskService(
      collection<Task>(tasks),
      collection<SavedView>([]),
      () => 'baru',
    ).as({id: 'u1', name: 'A', email: 'a@example.com', role: 'admin'});
    await service.save({...task('x', '2026-05-01')});
    await service.complete(['lama']);
    const all = await service.list();
    expect(all.find((t) => t.id === 'baru')?.number).toBe(1002);
    expect(all.filter((t) => t.status === 'done').map((t) => t.id).sort()).toEqual(['beres', 'lama']);
  });
});

describe('resourceService', () => {
  it('memvalidasi wajib, unik, dan pilihan sesuai definisi', async () => {
    const def = RESOURCES.find((r) => r.id === 'subscribers')!;
    const service = createResourceService(def, collection(seedResources.subscribers));
    await expect(service.save({name: '', email: 'AYU@example.com', status: 'x'})).rejects.toMatchObject({
      errors: {name: expect.any(String), email: expect.any(String), status: expect.any(String)},
    });
    await service.save({name: 'Baru', email: 'baru@example.com', status: 'active'});
    expect(await service.list('baru')).toHaveLength(1);
  });
});
