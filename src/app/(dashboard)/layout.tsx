import type {ReactNode} from 'react';
import {DashboardLayout} from '@/presentation/layout/DashboardLayout';

export default function Layout({children}: {children: ReactNode}) {
  return <DashboardLayout>{children}</DashboardLayout>;
}
