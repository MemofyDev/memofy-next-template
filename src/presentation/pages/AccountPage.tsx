'use client';

import {Button} from '@astryxdesign/core/Button';
import {HStack, VStack} from '@astryxdesign/core/Stack';
import {Text} from '@astryxdesign/core/Text';
import {TextInput} from '@astryxdesign/core/TextInput';
import {ValidationError} from '@/domain/validation';
import {Page} from '@/presentation/components/Page';
import {useEntityForm} from '@/presentation/hooks/useEntityForm';
import {useServices} from '@/presentation/services';
import {useSession} from '@/presentation/session';

export function AccountPage() {
  const {auth} = useServices();
  const {setUser} = useSession();
  const {draft, set, status, submit, isSaving} = useEntityForm(
    {current: '', password: '', repeat: ''},
    async ({current, password, repeat}) => {
      if (password !== repeat) throw new ValidationError({repeat: 'Tidak sama dengan kata sandi baru.'});
      await auth.changePassword(current, password);
    },
    // Server mengakhiri semua sesi, jadi kembali ke halaman masuk.
    () => setUser(null),
  );

  return (
    <Page title="Ganti kata sandi" contentWidth={640}>
      <VStack as="form" gap={4} onSubmit={submit}>
        <Text color="secondary">Setelah diganti, Anda perlu masuk lagi di semua perangkat.</Text>
        <TextInput label="Kata sandi saat ini" type="password" autoComplete="current-password" isRequired value={draft.current} onChange={(current) => set({current})} status={status('current')} />
        <TextInput label="Kata sandi baru" type="password" autoComplete="new-password" description="Minimal 8 karakter." isRequired value={draft.password} onChange={(password) => set({password})} status={status('password')} />
        <TextInput label="Ulangi kata sandi baru" type="password" autoComplete="new-password" isRequired value={draft.repeat} onChange={(repeat) => set({repeat})} status={status('repeat')} />
        <HStack hAlign="end">
          <Button type="submit" label="Ganti kata sandi" variant="primary" isLoading={isSaving} />
        </HStack>
      </VStack>
    </Page>
  );
}
