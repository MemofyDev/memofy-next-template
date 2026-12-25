import {hasActiveAdmin, validateMember, type Member, type MemberDraft, type MemberRepository} from '@/domain/member';
import {assertValid, BusinessRuleError} from '@/domain/validation';

const LAST_ADMIN = 'Harus ada minimal satu admin aktif.';

export function createMemberService(repository: MemberRepository, newId: () => string = () => crypto.randomUUID()) {
  return {
    async list(search: string) {
      const term = search.trim().toLowerCase();
      return (await repository.findAll())
        .filter((m) => `${m.name} ${m.email}`.toLowerCase().includes(term))
        .sort((a, b) => a.name.localeCompare(b.name));
    },

    async save(draft: MemberDraft, id?: string): Promise<Member> {
      const member = {...draft, email: draft.email.trim().toLowerCase(), id: id ?? newId()};
      const others = (await repository.findAll()).filter((m) => m.id !== member.id);
      const errors = validateMember(member);
      if (others.some((m) => m.email === member.email)) errors.email = 'Email sudah terdaftar.';
      if (!hasActiveAdmin([...others, member])) errors.role = LAST_ADMIN;
      assertValid(errors);
      await repository.save(member);
      return member;
    },

    async remove(id: string) {
      if (!hasActiveAdmin((await repository.findAll()).filter((m) => m.id !== id))) throw new BusinessRuleError(LAST_ADMIN);
      await repository.delete(id);
    },
  };
}

export type MemberService = ReturnType<typeof createMemberService>;
