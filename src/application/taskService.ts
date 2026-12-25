import {canModify, type User} from '@/domain/auth';
import {
  canWorkOnTask,
  taskState,
  validateTask,
  type SavedViewRepository,
  type Task,
  type TaskDraft,
  type TaskFilter,
  type TaskRepository,
} from '@/domain/task';
import {assertValid, ForbiddenError} from '@/domain/validation';

export const EMPTY_FILTER: TaskFilter = {
  search: '',
  states: [],
  channels: [],
  assignees: [],
  priorities: [],
  isUpcoming: false,
};

/** Daftar pilihan kosong berarti "semua". */
export function filterTasks(tasks: Task[], filter: TaskFilter, today: string): Task[] {
  const term = filter.search.trim().toLowerCase();
  const matches = (selected: string[], value: string) => selected.length === 0 || selected.includes(value);
  return tasks.filter(
    (t) =>
      t.title.toLowerCase().includes(term) &&
      matches(filter.states, taskState(t, today)) &&
      matches(filter.channels, t.channel) &&
      matches(filter.assignees, t.assignee) &&
      matches(filter.priorities, t.priority) &&
      (!filter.isUpcoming || (t.status !== 'done' && t.dueDate >= today)),
  );
}

export function createTaskService(
  tasks: TaskRepository,
  views: SavedViewRepository,
  newId: () => string = () => crypto.randomUUID(),
) {
  const deny = () => new ForbiddenError('Anda tidak berhak mengubah data ini.');

  return {
    as: (actor: User) => ({
      list: () => tasks.findAll(),
      views: () => views.findAll(),
      saveView: (name: string, filter: TaskFilter) => views.save({id: newId(), name, filter, ownerId: actor.id}),

      async removeView(id: string) {
        const view = (await views.findAll()).find((v) => v.id === id);
        if (view && !canModify(actor, view.ownerId)) throw deny();
        await views.delete(id);
      },

      async save(draft: TaskDraft, id?: string) {
        assertValid(validateTask(draft));
        const all = await tasks.findAll();
        const existing = all.find((t) => t.id === id);
        if (existing && !canWorkOnTask(actor, existing)) throw deny();
        const number = existing?.number ?? Math.max(1000, ...all.map((t) => t.number)) + 1;
        const ownerId = existing ? existing.ownerId : actor.id;
        await tasks.save({...draft, id: id ?? newId(), number, ownerId});
      },

      // Diperiksa semua dulu agar aksi massal tidak setengah jalan.
      async complete(ids: string[]) {
        const targets = (await tasks.findAll()).filter((t) => ids.includes(t.id));
        if (!targets.every((t) => canWorkOnTask(actor, t))) throw deny();
        for (const task of targets) await tasks.save({...task, status: 'done'});
      },

      async remove(ids: string[]) {
        const targets = (await tasks.findAll()).filter((t) => ids.includes(t.id));
        if (!targets.every((t) => canModify(actor, t.ownerId))) throw deny();
        for (const id of ids) await tasks.delete(id);
      },
    }),
  };
}

export type TaskService = ReturnType<typeof createTaskService>;
export type TaskActions = ReturnType<TaskService['as']>;
