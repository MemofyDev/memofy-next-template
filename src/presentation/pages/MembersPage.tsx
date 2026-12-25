'use client';

import {Button} from '@astryxdesign/core/Button';
import {EmptyState} from '@astryxdesign/core/EmptyState';
import {Selector} from '@astryxdesign/core/Selector';
import {HStack} from '@astryxdesign/core/Stack';
import {StatusDot} from '@astryxdesign/core/StatusDot';
import {Switch} from '@astryxdesign/core/Switch';
import {pixel, proportional, Table, type TableColumn} from '@astryxdesign/core/Table';
import {Text} from '@astryxdesign/core/Text';
import {TextInput} from '@astryxdesign/core/TextInput';
import {useCallback, useState} from 'react';
import {ROLES, type Member, type MemberDraft, type Role} from '@/domain/member';
import {ValidationError} from '@/domain/validation';
import {AsyncStatus} from '@/presentation/components/AsyncStatus';
import {FormDialog} from '@/presentation/components/FormDialog';
import {Page} from '@/presentation/components/Page';
import {useAsync} from '@/presentation/hooks/useAsync';
import {useConfirmDelete} from '@/presentation/hooks/useConfirmDelete';
import {useEntityForm} from '@/presentation/hooks/useEntityForm';
import {useServices} from '@/presentation/services';

type Row = Member & Record<string, unknown>;
const ROLE_LABEL: Record<Role, string> = {admin: 'Admin', editor: 'Editor', author: 'Penulis'};
const EMPTY: MemberDraft = {name: '', email: '', role: 'author', isActive: true};

export function MembersPage() {
  const {members} = useServices();
  const [search, setSearch] = useState('');
  const {data, error, reload} = useAsync(useCallback(() => members.list(search), [members, search]));
  const [editing, setEditing] = useState<MemberDraft & {id?: string}>();
  const confirm = useConfirmDelete(reload);

  const columns: TableColumn<Row>[] = [
    {key: 'name', header: 'Nama', width: proportional(1)},
    {key: 'email', header: 'Email', width: proportional(2)},
    {key: 'role', header: 'Peran', width: pixel(120), renderCell: (m) => ROLE_LABEL[m.role]},
    {
      key: 'isActive',
      header: 'Status',
      width: pixel(130),
      renderCell: (m) => (
        <HStack gap={2} vAlign="center">
          <StatusDot variant={m.isActive ? 'success' : 'neutral'} label={m.isActive ? 'Aktif' : 'Nonaktif'} />
          <Text>{m.isActive ? 'Aktif' : 'Nonaktif'}</Text>
        </HStack>
      ),
    },
    {
      key: 'actions',
      header: 'Aksi',
      width: pixel(200),
      renderCell: (m) => (
        <HStack gap={1}>
          <Button label="Ubah" variant="ghost" size="sm" onClick={() => setEditing(m)} />
          <Button label="Hapus" variant="ghost" size="sm" onClick={() => confirm.ask(m.name, () => members.remove(m.id))} />
        </HStack>
      ),
    },
  ];

  return (
    <Page title="Pengguna" actions={<Button label="Tambah pengguna" variant="primary" onClick={() => setEditing(EMPTY)} />}>
      <HStack>
        <TextInput label="Cari pengguna" isLabelHidden placeholder="Cari nama atau email" value={search} onChange={setSearch} hasClear />
      </HStack>
      <AsyncStatus data={data} error={error} />
      {data && (
        <Table<Row> data={data as Row[]} columns={columns} idKey="id" hasHover emptyState={<EmptyState title="Pengguna tidak ditemukan" />} />
      )}
      {editing && (
        <MemberForm
          initial={editing}
          onClose={() => setEditing(undefined)}
          onSaved={() => {
            setEditing(undefined);
            reload();
          }}
        />
      )}
      {confirm.element}
    </Page>
  );
}

function MemberForm({initial, onClose, onSaved}: {initial: MemberDraft & {id?: string}; onClose: () => void; onSaved: () => void}) {
  const {members, auth} = useServices();
  const {name, email, role, isActive} = initial;
  const form = useEntityForm<MemberDraft & {password: string}>(
    {name, email, role, isActive, password: ''},
    async ({password, ...member}) => {
      // Diperiksa sebelum menyimpan agar tidak ada pengguna setengah jadi.
      if (password && password.length < 8) throw new ValidationError({password: 'Minimal 8 karakter.'});
      const saved = await members.save(member, initial.id);
      if (password) await auth.setPassword(saved.id, password);
    },
    onSaved,
  );
  const {draft, set, status} = form;

  return (
    <FormDialog title={initial.id ? 'Ubah pengguna' : 'Tambah pengguna'} isSaving={form.isSaving} onSubmit={form.submit} onClose={onClose}>
      <TextInput label="Nama" isRequired value={draft.name} onChange={(value) => set({name: value})} status={status('name')} />
      <TextInput label="Email" type="email" isRequired value={draft.email} onChange={(value) => set({email: value})} status={status('email')} />
      <Selector
        label="Peran"
        options={ROLES.map((value) => ({value, label: ROLE_LABEL[value]}))}
        value={draft.role}
        onChange={(value: string) => set({role: value as Role})}
        status={status('role')}
      />
      <TextInput
        label="Kata sandi"
        type="password"
        autoComplete="new-password"
        description={initial.id ? 'Kosongkan bila tidak diubah.' : 'Tanpa kata sandi, pengguna belum bisa masuk.'}
        value={draft.password}
        onChange={(value) => set({password: value})}
        status={status('password')}
      />
      <Switch label="Aktif" value={draft.isActive} onChange={(value) => set({isActive: value})} />
    </FormDialog>
  );
}
