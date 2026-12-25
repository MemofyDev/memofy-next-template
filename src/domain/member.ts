import {isEmail, type FieldErrors} from '@/domain/validation';

export const ROLES = ['admin', 'editor', 'author'] as const;
export type Role = (typeof ROLES)[number];

export interface MemberDraft {
  name: string;
  email: string;
  role: Role;
  isActive: boolean;
}

export interface Member extends MemberDraft {
  id: string;
}

export function validateMember(draft: MemberDraft): FieldErrors<MemberDraft> {
  const errors: FieldErrors<MemberDraft> = {};
  if (!draft.name.trim()) errors.name = 'Nama wajib diisi.';
  if (!isEmail(draft.email)) errors.email = 'Email tidak valid.';
  return errors;
}

export const hasActiveAdmin = (members: Member[]) => members.some((m) => m.role === 'admin' && m.isActive);

export interface MemberRepository {
  findAll(): Promise<Member[]>;
  save(member: Member): Promise<void>;
  delete(id: string): Promise<void>;
}
