'use client';

import {Banner} from '@astryxdesign/core/Banner';
import {Spinner} from '@astryxdesign/core/Spinner';

/** Keadaan memuat/gagal yang sama di semua halaman daftar. */
export function AsyncStatus({data, error}: {data: unknown; error?: Error}) {
  if (error) return <Banner status="error" title="Gagal memuat data." description={error.message} />;
  return data === undefined ? <Spinner label="Memuat" /> : null;
}
