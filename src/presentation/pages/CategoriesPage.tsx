'use client';

import {Button} from '@astryxdesign/core/Button';
import {EmptyState} from '@astryxdesign/core/EmptyState';
import {HStack} from '@astryxdesign/core/Stack';
import {pixel, proportional, Table, type TableColumn} from '@astryxdesign/core/Table';
import {TextArea} from '@astryxdesign/core/TextArea';
import {TextInput} from '@astryxdesign/core/TextInput';
import {useCallback, useState} from 'react';
import type {Category, CategoryDraft} from '@/domain/category';
import {slugify} from '@/domain/validation';
import {AsyncStatus} from '@/presentation/components/AsyncStatus';
import {FormDialog} from '@/presentation/components/FormDialog';
import {Page} from '@/presentation/components/Page';
import {useAsync} from '@/presentation/hooks/useAsync';
import {useConfirmDelete} from '@/presentation/hooks/useConfirmDelete';
import {useEntityForm} from '@/presentation/hooks/useEntityForm';
import {useServices} from '@/presentation/services';

type Row = Category & {articleCount: number} & Record<string, unknown>;
const EMPTY: CategoryDraft = {name: '', slug: '', description: ''};

export function CategoriesPage() {
  const {categories} = useServices();
  const {data, error, reload} = useAsync(useCallback(() => categories.list(), [categories]));
  const [editing, setEditing] = useState<CategoryDraft & {id?: string}>();
  const confirm = useConfirmDelete(reload);

  const columns: TableColumn<Row>[] = [
    {key: 'name', header: 'Nama', width: proportional(1)},
    {key: 'description', header: 'Deskripsi', width: proportional(2)},
    {key: 'articleCount', header: 'Artikel', width: pixel(100)},
    {
      key: 'actions',
      header: 'Aksi',
      width: pixel(200),
      renderCell: (c) => (
        <HStack gap={1}>
          <Button label="Ubah" variant="ghost" size="sm" onClick={() => setEditing(c)} />
          <Button label="Hapus" variant="ghost" size="sm" onClick={() => confirm.ask(c.name, () => categories.remove(c.id))} />
        </HStack>
      ),
    },
  ];

  return (
    <Page title="Kategori" actions={<Button label="Tambah kategori" variant="primary" onClick={() => setEditing(EMPTY)} />}>
      <AsyncStatus data={data} error={error} />
      {data && (
        <Table<Row> data={data as Row[]} columns={columns} idKey="id" hasHover emptyState={<EmptyState title="Belum ada kategori" />} />
      )}
      {editing && (
        <CategoryForm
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

function CategoryForm({initial, onClose, onSaved}: {initial: CategoryDraft & {id?: string}; onClose: () => void; onSaved: () => void}) {
  const {categories} = useServices();
  const {name, slug, description} = initial;
  const form = useEntityForm<CategoryDraft>({name, slug, description}, (draft) => categories.save(draft, initial.id), onSaved);
  const {draft, set, status} = form;

  return (
    <FormDialog title={initial.id ? 'Ubah kategori' : 'Tambah kategori'} isSaving={form.isSaving} onSubmit={form.submit} onClose={onClose}>
      <TextInput
        label="Nama"
        isRequired
        value={draft.name}
        // Slug mengikuti nama selama belum diubah manual.
        onChange={(value) => set({name: value, ...(draft.slug === slugify(draft.name) && {slug: slugify(value)})})}
        status={status('name')}
      />
      <TextInput label="Slug" isRequired value={draft.slug} onChange={(value) => set({slug: value})} status={status('slug')} />
      <TextArea label="Deskripsi" rows={3} value={draft.description} onChange={(value) => set({description: value})} />
    </FormDialog>
  );
}
