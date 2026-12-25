'use client';

import {Button} from '@astryxdesign/core/Button';
import {Center} from '@astryxdesign/core/Center';
import {EmptyState} from '@astryxdesign/core/EmptyState';

export function NoAccess() {
  return (
    <Center axis="both" padding={6} minHeight="100%">
      <EmptyState title="Tidak punya akses" description="Peranmu tidak bisa membuka halaman ini." actions={<Button label="Ke dasbor" href="/" />} />
    </Center>
  );
}
