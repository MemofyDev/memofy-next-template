import {validateRecord, type ResourceDef, type ResourceDraft, type ResourceRepository} from '@/domain/resource';
import {assertValid} from '@/domain/validation';

export function createResourceService(
  def: ResourceDef,
  repository: ResourceRepository,
  newId: () => string = () => crypto.randomUUID(),
  now: () => Date = () => new Date(),
) {
  return {
    async list(search: string) {
      const term = search.trim().toLowerCase();
      return (await repository.findAll())
        .filter((r) => def.fields.some((f) => (r[f.key] ?? '').toLowerCase().includes(term)))
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    },

    async save(draft: ResourceDraft, id?: string) {
      const others = (await repository.findAll()).filter((r) => r.id !== id);
      assertValid(validateRecord(def, draft, others));
      const values = Object.fromEntries(def.fields.map((f) => [f.key, (draft[f.key] ?? '').trim()]));
      await repository.save({...values, id: id ?? newId(), updatedAt: now().toISOString()});
    },

    remove: (id: string) => repository.delete(id),
  };
}

export type ResourceService = ReturnType<typeof createResourceService>;
