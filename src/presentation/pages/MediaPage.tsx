'use client';

import {Button} from '@astryxdesign/core/Button';
import {Card} from '@astryxdesign/core/Card';
import {EmptyState} from '@astryxdesign/core/EmptyState';
import {FileInput} from '@astryxdesign/core/FileInput';
import {Grid} from '@astryxdesign/core/Grid';
import {VStack} from '@astryxdesign/core/Stack';
import {Text} from '@astryxdesign/core/Text';
import {Thumbnail} from '@astryxdesign/core/Thumbnail';
import {useToast} from '@astryxdesign/core/Toast';
import {useCallback} from 'react';
import {canModify} from '@/domain/auth';
import {MEDIA_MAX_BYTES, MEDIA_TYPES} from '@/domain/media';
import {AsyncStatus} from '@/presentation/components/AsyncStatus';
import {Page} from '@/presentation/components/Page';
import {useAsync} from '@/presentation/hooks/useAsync';
import {useConfirmDelete} from '@/presentation/hooks/useConfirmDelete';
import {useServices} from '@/presentation/services';
import {useSession} from '@/presentation/session';

const readAsDataUrl = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });

export function MediaPage() {
  const {media} = useServices();
  const {user} = useSession();
  const {data, error, reload} = useAsync(useCallback(() => media.list(), [media]));
  const confirm = useConfirmDelete(reload);
  const showToast = useToast();

  const upload = async (files: File | File[] | null) => {
    const file = Array.isArray(files) ? files[0] : files;
    if (!file) return;
    try {
      await media.add({name: file.name, type: file.type, size: file.size, url: await readAsDataUrl(file)});
      showToast({body: 'Media diunggah.'});
      reload();
    } catch (e) {
      showToast({body: (e as Error).message, type: 'error'});
    }
  };

  return (
    <Page title="Media">
      <FileInput
        label="Unggah gambar"
        description="PNG, JPEG, WebP, atau GIF. Maksimal 500 KB."
        mode="dropzone"
        accept={MEDIA_TYPES.join(',')}
        maxSize={MEDIA_MAX_BYTES}
        value={null}
        onChange={upload}
      />
      <AsyncStatus data={data} error={error} />
      {data?.length === 0 && <EmptyState title="Belum ada media" description="Unggah gambar pertama lewat area di atas." />}
      <Grid columns={{minWidth: 180}} gap={4}>
        {data?.map((item) => (
          <Card key={item.id} padding={3}>
            <VStack gap={2} hAlign="center">
              <Thumbnail src={item.url} alt={item.name} label={item.name} />
              <Text maxLines={1}>{item.name}</Text>
              <Text color="secondary">{Math.ceil(item.size / 1024)} KB</Text>
              {user && canModify(user, item.ownerId) && (
                <Button label="Hapus" variant="ghost" size="sm" onClick={() => confirm.ask(item.name, () => media.remove(item.id))} />
              )}
            </VStack>
          </Card>
        ))}
      </Grid>
      {confirm.element}
    </Page>
  );
}
