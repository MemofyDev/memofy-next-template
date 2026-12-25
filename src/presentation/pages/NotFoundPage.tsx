'use client';

import {Button} from '@astryxdesign/core/Button';
import {EmptyState} from '@astryxdesign/core/EmptyState';
import {Page} from '@/presentation/components/Page';

export function NotFoundPage() {
  return (
    <Page title="404">
      <EmptyState title="Halaman tidak ditemukan" actions={<Button label="Ke dasbor" href="/" />} />
    </Page>
  );
}
