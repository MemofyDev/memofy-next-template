'use client';

import {useEffect, useState, type ReactNode} from 'react';
import {createServices} from '@/composition';
import type {User} from '@/domain/auth';
import {AppProviders} from '@/presentation/AppProviders';

export function Providers({children}: {children: ReactNode}) {
  const [services] = useState(() => createServices(() => location.replace('/login')));
  // undefined = sesi masih diperiksa.
  const [user, setUser] = useState<User | null>();
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    services.auth
      .currentUser()
      .catch(() => null)
      .then((current) => {
        setIsDark(matchMedia('(prefers-color-scheme: dark)').matches);
        setUser(current);
      });
  }, [services]);

  if (user === undefined) return null;
  const session = {user, setUser, isDark, toggleMode: () => setIsDark((dark) => !dark)};

  return (
    <AppProviders services={services} session={session}>
      {children}
    </AppProviders>
  );
}
