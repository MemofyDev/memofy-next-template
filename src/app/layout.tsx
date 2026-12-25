import '@astryxdesign/theme-neutral/fonts.css';
import '@astryxdesign/core/reset.css';
import '@astryxdesign/core/astryx.css';
import '@astryxdesign/theme-neutral/theme.css';

import type {Metadata} from 'next';
import type {ReactNode} from 'react';
import {Providers} from './providers';

export const metadata: Metadata = {title: 'CMS Dashboard'};

export default function RootLayout({children}: {children: ReactNode}) {
  return (
    <html lang="id">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
