import {ROLES, type Role} from '@/domain/member';

export interface User {
  /** Sama dengan id di data pengguna. */
  id: string;
  name: string;
  email: string;
  role: Role;
}

/** Port: diimplementasikan di infrastructure. */
export interface AuthGateway {
  currentUser(): Promise<User | null>;
  signIn(email: string, password: string): Promise<User>;
  signOut(): Promise<void>;
  /** Hanya untuk pengelola pengguna. */
  setPassword(memberId: string, password: string): Promise<void>;
  /** Untuk akun sendiri; semua sesinya berakhir setelahnya. */
  changePassword(current: string, password: string): Promise<void>;
}

/** Memeriksa data dari luar (mis. respons API) sebelum dipercaya sebagai User. */
export function isUser(value: unknown): value is User {
  const user = value as User | null;
  return typeof user?.id === 'string' && typeof user.name === 'string' && typeof user.email === 'string' && ROLES.includes(user.role);
}

// Hanya mengatur tampilan. Otorisasi sebenarnya wajib ditegakkan di server.
const EDITOR_DENIED = ['/users', '/settings'];
const AUTHOR_ALLOWED = ['/', '/account', '/articles', '/media', '/tasks'];

export function canAccess(role: Role, path: string): boolean {
  // Huruf kecil: React Router mencocokkan route tanpa membedakan kapital.
  const section = `/${path.toLowerCase().split('/')[1] ?? ''}`;
  if (role === 'admin') return true;
  if (role === 'editor') return !EDITOR_DENIED.includes(section);
  return AUTHOR_ALLOWED.includes(section);
}

/** Author hanya boleh mengubah miliknya sendiri; admin dan editor boleh semua. */
export const canModify = (user: Pick<User, 'id' | 'role'>, ownerId: string | undefined) =>
  user.role !== 'author' || ownerId === user.id;

/** Lama sesi login. */
export const SESSION_SECONDS = 60 * 60 * 8;
