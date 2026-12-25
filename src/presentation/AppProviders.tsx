'use client';

import {InternationalizationProvider} from '@astryxdesign/core/i18n';
import {LinkProvider} from '@astryxdesign/core/Link';
import {Theme} from '@astryxdesign/core/theme';
import {neutralTheme} from '@astryxdesign/theme-neutral/built';
import Link from 'next/link';
import type {ReactNode} from 'react';
import {ServicesContext, type Services} from '@/presentation/services';
import {SessionContext, type Session} from '@/presentation/session';

// Astryx belum menyediakan locale id-ID; tambahkan string bawaan yang terlihat di sini.
const ID_STRINGS = {
  'id-ID': {
    '@astryx.field.required': 'Wajib',
    '@astryx.field.optional': 'Opsional',
    '@astryx.fileInput.placeholder': 'Pilih file',
    '@astryx.fileInput.dropHint': 'Letakkan file di sini',
    '@astryx.selector.placeholder': 'Pilih…',
    '@astryx.selector.empty': 'Tidak ada pilihan',
    '@astryx.multiSelector.selectPlaceholder': 'Pilih…',
    '@astryx.multiSelector.empty': 'Tidak ada pilihan',
    '@astryx.dateInput.placeholder': 'Pilih tanggal',
  },
};

interface Props {
  services: Services;
  session: Session;
  children: ReactNode;
}

export function AppProviders({services, session, children}: Props) {
  return (
    <ServicesContext value={services}>
      <SessionContext value={session}>
        <InternationalizationProvider locale="id-ID" overrides={ID_STRINGS}>
          <Theme theme={neutralTheme} mode={session.isDark ? 'dark' : 'light'}>
            <LinkProvider component={Link}>{children}</LinkProvider>
          </Theme>
        </InternationalizationProvider>
      </SessionContext>
    </ServicesContext>
  );
}
