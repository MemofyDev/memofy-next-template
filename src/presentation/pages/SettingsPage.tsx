'use client';

import {Button} from '@astryxdesign/core/Button';
import {NumberInput} from '@astryxdesign/core/NumberInput';
import {HStack, VStack} from '@astryxdesign/core/Stack';
import {Switch} from '@astryxdesign/core/Switch';
import {TextInput} from '@astryxdesign/core/TextInput';
import {useCallback} from 'react';
import type {SiteSettings} from '@/domain/settings';
import {AsyncStatus} from '@/presentation/components/AsyncStatus';
import {Page} from '@/presentation/components/Page';
import {useAsync} from '@/presentation/hooks/useAsync';
import {useEntityForm} from '@/presentation/hooks/useEntityForm';
import {useServices} from '@/presentation/services';
import {useReloadShell} from '@/presentation/shell';

export function SettingsPage() {
  const {settings} = useServices();
  const {data, error} = useAsync(useCallback(() => settings.get(), [settings]));
  return (
    <Page title="Pengaturan" contentWidth={640}>
      <AsyncStatus data={data} error={error} />
      {data && <SettingsForm initial={data} />}
    </Page>
  );
}

function SettingsForm({initial}: {initial: SiteSettings}) {
  const {settings} = useServices();
  const reloadShell = useReloadShell();
  const {draft, set, status, submit, isSaving} = useEntityForm(initial, (value) => settings.save(value), reloadShell);

  return (
    <VStack as="form" gap={4} onSubmit={submit}>
      <TextInput label="Nama situs" isRequired value={draft.siteName} onChange={(siteName) => set({siteName})} status={status('siteName')} />
      <TextInput label="Slogan" value={draft.tagline} onChange={(tagline) => set({tagline})} />
      <TextInput label="Email kontak" type="email" value={draft.contactEmail} onChange={(contactEmail) => set({contactEmail})} status={status('contactEmail')} />
      <NumberInput label="Artikel per halaman" value={draft.postsPerPage} onChange={(postsPerPage) => set({postsPerPage: postsPerPage ?? 0})} status={status('postsPerPage')} />
      <Switch label="Izinkan komentar" value={draft.isCommentsEnabled} onChange={(isCommentsEnabled) => set({isCommentsEnabled})} />
      <HStack hAlign="end">
        <Button type="submit" label="Simpan" variant="primary" isLoading={isSaving} />
      </HStack>
    </VStack>
  );
}
