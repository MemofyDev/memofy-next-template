'use client';

import {Banner} from '@astryxdesign/core/Banner';
import {Button} from '@astryxdesign/core/Button';
import {EmptyState} from '@astryxdesign/core/EmptyState';
import {Link} from '@astryxdesign/core/Link';
import {Pagination} from '@astryxdesign/core/Pagination';
import {SegmentedControl, SegmentedControlItem} from '@astryxdesign/core/SegmentedControl';
import {Spinner} from '@astryxdesign/core/Spinner';
import {HStack} from '@astryxdesign/core/Stack';
import {pixel, proportional, Table, type TableColumn} from '@astryxdesign/core/Table';
import {TextInput} from '@astryxdesign/core/TextInput';
import {useCallback, useState} from 'react';
import type {ArticleQuery} from '@/application/articleService';
import {canEditArticle, type Article} from '@/domain/article';
import {ArticleStatusLabel} from '@/presentation/components/ArticleStatusLabel';
import {Page} from '@/presentation/components/Page';
import {STATUS_LABEL} from '@/presentation/components/statusLabel';
import {useAsync} from '@/presentation/hooks/useAsync';
import {useConfirmDelete} from '@/presentation/hooks/useConfirmDelete';
import {useServices} from '@/presentation/services';
import {useSession} from '@/presentation/session';

const PAGE_SIZE = 8;
type Row = Article & Record<string, unknown>;

export function ArticlesPage() {
  const {articles} = useServices();
  const {user} = useSession();
  const [query, setQuery] = useState<ArticleQuery>({search: '', status: 'all', page: 1, pageSize: PAGE_SIZE});
  const {data, error, reload} = useAsync(useCallback(() => articles.list(query), [articles, query]));
  const confirm = useConfirmDelete(reload);

  const filter = (patch: Partial<ArticleQuery>) => setQuery((q) => ({...q, page: 1, ...patch}));

  const columns: TableColumn<Row>[] = [
    {key: 'title', header: 'Judul', width: proportional(3), renderCell: (a) => <Link href={`/articles/${a.id}`}>{a.title}</Link>},
    {key: 'category', header: 'Kategori', width: proportional(1)},
    {key: 'status', header: 'Status', width: pixel(120), renderCell: (a) => <ArticleStatusLabel status={a.status} />},
    {key: 'updatedAt', header: 'Diubah', width: pixel(120), renderCell: (a) => new Date(a.updatedAt).toLocaleDateString('id-ID')},
    {
      key: 'actions',
      header: 'Aksi',
      width: pixel(130),
      // Server tetap memeriksa; di sini hanya agar tombol yang pasti ditolak tidak ditampilkan.
      renderCell: (a) =>
        user && canEditArticle(user, a) ? (
          <Button label="Hapus" variant="ghost" size="sm" onClick={() => confirm.ask(a.title, () => articles.remove(a.id))} />
        ) : null,
    },
  ];

  return (
    <Page title="Artikel" actions={<Button label="Tulis artikel" variant="primary" href="/articles/new" />}>
      <HStack gap={3} vAlign="end" wrap="wrap">
        <TextInput label="Cari judul" isLabelHidden placeholder="Cari judul" value={query.search} onChange={(search) => filter({search})} hasClear />
        <SegmentedControl label="Status" value={query.status} onChange={(status) => filter({status: status as ArticleQuery['status']})}>
          <SegmentedControlItem value="all" label="Semua" />
          <SegmentedControlItem value="published" label={STATUS_LABEL.published} />
          <SegmentedControlItem value="draft" label={STATUS_LABEL.draft} />
        </SegmentedControl>
      </HStack>
      {error && <Banner status="error" title="Gagal memuat artikel." description={error.message} />}
      {!data && !error && <Spinner label="Memuat" />}
      {data && (
        <>
          <Table<Row>
            data={data.items as Row[]}
            columns={columns}
            idKey="id"
            hasHover
            emptyState={<EmptyState title="Tidak ada artikel" description="Ubah pencarian atau filter, atau tulis artikel baru." />}
          />
          {data.total > PAGE_SIZE && (
            <Pagination page={data.page} totalItems={data.total} pageSize={PAGE_SIZE} onChange={(page) => filter({page})} />
          )}
        </>
      )}
      {confirm.element}
    </Page>
  );
}
