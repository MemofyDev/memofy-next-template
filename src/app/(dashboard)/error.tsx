'use client';

import {ErrorState} from '@/presentation/components/ErrorState';

export default function Error({error}: {error: globalThis.Error}) {
  return <ErrorState error={error} />;
}
