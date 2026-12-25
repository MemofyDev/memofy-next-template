import {createContext, useContext} from 'react';
import type {User} from '@/domain/auth';

export interface Session {
  user: User | null;
  setUser: (user: User | null) => void;
  isDark: boolean;
  toggleMode: () => void;
}

export const SessionContext = createContext<Session | null>(null);

export function useSession(): Session {
  const session = useContext(SessionContext);
  if (!session) throw new Error('SessionContext belum disediakan.');
  return session;
}
