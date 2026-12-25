'use client';

import {AppShell} from '@astryxdesign/core/AppShell';
import {Icon} from '@astryxdesign/core/Icon';
import {NavIcon} from '@astryxdesign/core/NavIcon';
import {SideNav, SideNavHeading, SideNavItem, SideNavSection} from '@astryxdesign/core/SideNav';
import {KeyRound, LogOut, Moon, Newspaper, Sun} from 'lucide-react';
import {usePathname, useRouter} from 'next/navigation';
import {useCallback, useEffect, type ReactNode} from 'react';
import {canAccess} from '@/domain/auth';
import {NoAccess} from '@/presentation/components/NoAccess';
import {useAsync} from '@/presentation/hooks/useAsync';
import {NAVIGATION} from '@/presentation/layout/navigation';
import {useServices} from '@/presentation/services';
import {useSession} from '@/presentation/session';
import {ReloadShellContext} from '@/presentation/shell';

export function DashboardLayout({children}: {children: ReactNode}) {
  const pathname = usePathname();
  const router = useRouter();
  const {auth, settings} = useServices();
  const {data: site, reload} = useAsync(useCallback(() => settings.get(), [settings]));
  const {user, setUser, isDark, toggleMode} = useSession();

  useEffect(() => {
    if (!user) router.replace('/login');
  }, [user, router]);

  if (!user) return null;

  const signOut = () => {
    void auth.signOut().finally(() => setUser(null));
  };

  return (
    <AppShell
      sideNav={
        <SideNav
          collapsible
          header={<SideNavHeading heading={site?.siteName ?? 'CMS'} subheading={user.email} icon={<NavIcon icon={<Icon icon={Newspaper} size="sm" />} />} headingHref="/" />}
          footer={
            <SideNavSection title="Akun" isHeaderHidden>
              <SideNavItem label={isDark ? 'Mode terang' : 'Mode gelap'} icon={isDark ? Sun : Moon} onClick={toggleMode} />
              <SideNavItem label="Ganti kata sandi" icon={KeyRound} href="/account" isSelected={pathname === '/account'} />
              <SideNavItem label="Keluar" icon={LogOut} onClick={signOut} />
            </SideNavSection>
          }>
          {NAVIGATION.map((group) => ({...group, items: group.items.filter((item) => canAccess(user.role, item.href))}))
            .filter((group) => group.items.length > 0)
            .map((group) => (
            <SideNavSection key={group.title} title={group.title}>
              {group.items.map((item) => (
                <SideNavItem
                  key={item.href}
                  {...item}
                  isSelected={pathname === item.href || pathname.startsWith(`${item.href}/`)}
                />
              ))}
            </SideNavSection>
          ))}
        </SideNav>
      }>
      <ReloadShellContext value={reload}>{canAccess(user.role, pathname) ? children : <NoAccess />}</ReloadShellContext>
    </AppShell>
  );
}
