'use client';

import {Button} from '@astryxdesign/core/Button';
import {EmptyState} from '@astryxdesign/core/EmptyState';
import {Selector} from '@astryxdesign/core/Selector';
import {HStack} from '@astryxdesign/core/Stack';
import {StatusDot} from '@astryxdesign/core/StatusDot';
import {pixel, proportional, Table, type TableColumn} from '@astryxdesign/core/Table';
import {Text} from '@astryxdesign/core/Text';
import {TextArea} from '@astryxdesign/core/TextArea';
import {TextInput} from '@astryxdesign/core/TextInput';
import {useCallback, useState} from 'react';
import type {FieldDef, ResourceDef, ResourceDraft, ResourceRecord} from '@/domain/resource';
import {RESOURCES} from '@/domain/resources';
import {slugify} from '@/domain/validation';
import {AsyncStatus} from '@/presentation/components/AsyncStatus';
import {FormDialog} from '@/presentation/components/FormDialog';
import {Page} from '@/presentation/components/Page';
import {useAsync} from '@/presentation/hooks/useAsync';
import {useConfirmDelete} from '@/presentation/hooks/useConfirmDelete';
import {useEntityForm} from '@/presentation/hooks/useEntityForm';
import {useServices} from '@/presentation/services';

type Editing = {id?: string; values: ResourceDraft};

function renderValue(field: FieldDef, value: string) {
  const option = field.options?.find((o) => o.value === value);
  if (!option) return <Text maxLines={1}>{value}</Text>;
  return (
    <HStack gap={2} vAlign="center">
      <StatusDot variant={option.tone} label={option.label} />
      <Text>{option.label}</Text>
    </HStack>
  );
}

export function ResourcePage({id}: {id: string}) {
  // Route sudah memastikan id terdaftar (app/(dashboard)/[resource]/page.tsx).
  const def = RESOURCES.find((resource) => resource.id === id)!;
  const service = useServices().resources[def.id];
  const [search, setSearch] = useState('');
  const {data, error, reload} = useAsync(useCallback(() => service.list(search), [service, search]));
  const [editing, setEditing] = useState<Editing>();
  const confirm = useConfirmDelete(reload);
  const nameKey = def.fields[0].key;

  const columns: TableColumn<ResourceRecord>[] = [
    ...def.fields
      .filter((f) => f.isColumn)
      .map((f) => ({
        key: f.key,
        header: f.label,
        width: f.options ? pixel(140) : proportional(f.type === 'textarea' ? 2 : 1),
        renderCell: (record: ResourceRecord) => renderValue(f, record[f.key]),
      })),
    {
      key: 'actions',
      header: 'Aksi',
      width: pixel(200),
      renderCell: (record) => (
        <HStack gap={1}>
          <Button label="Ubah" variant="ghost" size="sm" onClick={() => setEditing({id: record.id, values: record})} />
          <Button label="Hapus" variant="ghost" size="sm" onClick={() => confirm.ask(record[nameKey], () => service.remove(record.id))} />
        </HStack>
      ),
    },
  ];
  const blank = Object.fromEntries(def.fields.map((f) => [f.key, f.options?.[0].value ?? '']));

  return (
    <Page title={def.title} actions={<Button label={`Tambah ${def.singular}`} variant="primary" onClick={() => setEditing({values: blank})} />}>
      <HStack>
        <TextInput label={`Cari ${def.singular}`} isLabelHidden placeholder={`Cari ${def.singular}`} value={search} onChange={setSearch} hasClear />
      </HStack>
      <AsyncStatus data={data} error={error} />
      {data && (
        <Table<ResourceRecord> data={data} columns={columns} idKey="id" hasHover emptyState={<EmptyState title={`Tidak ada ${def.singular}`} />} />
      )}
      {editing && (
        <ResourceForm
          def={def}
          editing={editing}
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

function ResourceForm({def, editing, onClose, onSaved}: {def: ResourceDef; editing: Editing; onClose: () => void; onSaved: () => void}) {
  const service = useServices().resources[def.id];
  const form = useEntityForm<ResourceDraft>(editing.values, (draft) => service.save(draft, editing.id), onSaved);
  const {draft, set, status} = form;
  const nameKey = def.fields[0].key;
  const slugField = def.fields.find((f) => f.type === 'slug');

  const change = (key: string, value: string) =>
    set({
      [key]: value,
      // Slug mengikuti nama selama belum diubah manual.
      ...(key === nameKey && slugField && draft[slugField.key] === slugify(draft[nameKey]) && {[slugField.key]: slugify(value)}),
    });

  return (
    <FormDialog title={`${editing.id ? 'Ubah' : 'Tambah'} ${def.singular}`} isSaving={form.isSaving} onSubmit={form.submit} onClose={onClose}>
      {def.fields.map((field) => {
        const props = {label: field.label, isRequired: field.isRequired, value: draft[field.key], status: status(field.key)};
        const onChange = (value: string) => change(field.key, value);
        if (field.type === 'select') return <Selector key={field.key} {...props} options={field.options ?? []} onChange={onChange} />;
        if (field.type === 'textarea') return <TextArea key={field.key} {...props} rows={4} onChange={onChange} />;
        return <TextInput key={field.key} {...props} type={field.type === 'email' ? 'email' : 'text'} onChange={onChange} />;
      })}
    </FormDialog>
  );
}
