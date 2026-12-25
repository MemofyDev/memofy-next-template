'use client';

import {Banner} from '@astryxdesign/core/Banner';
import {Button} from '@astryxdesign/core/Button';
import {Selector} from '@astryxdesign/core/Selector';
import {Spinner} from '@astryxdesign/core/Spinner';
import {HStack, VStack} from '@astryxdesign/core/Stack';
import {TextArea} from '@astryxdesign/core/TextArea';
import {TextInput} from '@astryxdesign/core/TextInput';
import {Thumbnail} from '@astryxdesign/core/Thumbnail';
import {useCallback} from 'react';
import {useRouter} from 'next/navigation';
import {
  ARTICLE_STATUSES,
  canEditArticle,
  type Article,
  type ArticleDraft,
  type ArticleStatus,
} from '@/domain/article';
import type {Media} from '@/domain/media';
import {slugify} from '@/domain/validation';
import {Page} from '@/presentation/components/Page';
import {STATUS_LABEL} from '@/presentation/components/statusLabel';
import {useAsync} from '@/presentation/hooks/useAsync';
import {useEntityForm} from '@/presentation/hooks/useEntityForm';
import {useServices} from '@/presentation/services';
import {useSession} from '@/presentation/session';

const EMPTY: ArticleDraft = {title: '', slug: '', category: '', body: '', status: 'draft', imageId: ''};
/** Selector butuh nilai tak kosong untuk pilihan "tanpa gambar". */
const NO_IMAGE = 'none';

export function ArticleFormPage({id}: {id?: string}) {
  const {articles, categories, media} = useServices();
  const {user} = useSession();
  const load = useCallback(async () => (id ? articles.get(id) : EMPTY), [articles, id]);
  const {data, error, isLoading} = useAsync(load);
  const {data: options} = useAsync(useCallback(() => categories.list(), [categories]));

  const {data: images} = useAsync(useCallback(() => media.list(), [media]));

  const isReadOnly = !!id && !!user && !!data && !canEditArticle(user, data as Article);

  return (
    <Page title={isReadOnly ? 'Lihat artikel' : id ? 'Ubah artikel' : 'Tulis artikel'} contentWidth={640}>
      {error && <Banner status="error" title="Gagal memuat artikel." description={error.message} />}
      {isLoading && <Spinner label="Memuat" />}
      {!isLoading && data === null && <Banner status="warning" title="Artikel tidak ditemukan." />}
      {!isLoading && data && options && images && (
        <>
          {isReadOnly && <Banner status="info" title="Hanya pembuat artikel, editor, atau admin yang bisa mengubahnya." />}
          <ArticleForm key={id ?? 'new'} id={id} initial={data} categoryNames={options.map((c) => c.name)} images={images} isReadOnly={isReadOnly} />
        </>
      )}
    </Page>
  );
}

interface FormProps {
  id?: string;
  initial: ArticleDraft;
  categoryNames: string[];
  images: Media[];
  isReadOnly: boolean;
}

function ArticleForm({id, initial, categoryNames, images, isReadOnly}: FormProps) {
  const {articles} = useServices();
  const router = useRouter();
  const {title, slug, category, body} = initial;
  const form = useEntityForm<ArticleDraft>(
    {title, slug, category, body, status: initial.status, imageId: initial.imageId ?? ''},
    (value) => articles.save(value, id),
    () => router.push('/articles'),
  );
  const {draft, set, status, submit, isSaving} = form;

  const image = images.find((item) => item.id === draft.imageId);

  // Slug mengikuti judul selama belum diubah manual.
  const setTitle = (title: string) =>
    set({title, ...(draft.slug === slugify(draft.title) && {slug: slugify(title)})});

  return (
    <VStack as="form" gap={4} onSubmit={submit}>
      <TextInput label="Judul" isDisabled={isReadOnly} isRequired value={draft.title} onChange={setTitle} status={status('title')} />
      <TextInput label="Slug" isDisabled={isReadOnly} isRequired value={draft.slug} onChange={(slug) => set({slug})} status={status('slug')} />
      <Selector
        isDisabled={isReadOnly}
        label="Kategori"
        isRequired
        options={categoryNames}
        value={draft.category}
        onChange={(value: string) => set({category: value})}
        status={status('category')}
      />
      <Selector
        isDisabled={isReadOnly}
        label="Status"
        options={ARTICLE_STATUSES.map((value) => ({value, label: STATUS_LABEL[value]}))}
        value={draft.status}
        onChange={(value: string) => set({status: value as ArticleStatus})}
      />
      <Selector
        isDisabled={isReadOnly}
        label="Gambar utama"
        description="Unggah gambar lewat menu Media."
        options={[{value: NO_IMAGE, label: 'Tanpa gambar'}, ...images.map((item) => ({value: item.id, label: item.name}))]}
        value={draft.imageId || NO_IMAGE}
        onChange={(value: string) => set({imageId: value === NO_IMAGE ? '' : value})}
        status={status('imageId')}
      />
      {image && <Thumbnail src={image.url} alt={image.name} label={image.name} />}
      <TextArea label="Isi" isDisabled={isReadOnly} rows={10} value={draft.body} onChange={(body) => set({body})} status={status('body')} />
      <HStack gap={2} hAlign="end">
        <Button label={isReadOnly ? 'Kembali' : 'Batal'} variant="ghost" href="/articles" />
        {!isReadOnly && <Button type="submit" label="Simpan" variant="primary" isLoading={isSaving} />}
      </HStack>
    </VStack>
  );
}
