'use client';

import {Button} from '@astryxdesign/core/Button';
import {Center} from '@astryxdesign/core/Center';
import {EmptyState} from '@astryxdesign/core/EmptyState';
import {useEffect} from 'react';

export function ErrorState({error}: {error: Error}) {
  useEffect(() => {
    // Sambungkan ke layanan pelaporan error di sini.
    console.error(error);
  }, [error]);

  return (
    <Center axis="both" padding={6} minHeight="100%">
      <EmptyState
        title="Terjadi kesalahan"
        description="Halaman ini gagal ditampilkan. Muat ulang untuk mencoba lagi."
        actions={<Button label="Muat ulang" variant="primary" onClick={() => location.reload()} />}
      />
    </Center>
  );
}
