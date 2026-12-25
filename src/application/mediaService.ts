import type {ArticleRepository} from '@/domain/article';
import {canModify, type User} from '@/domain/auth';
import {BusinessRuleError, ForbiddenError} from '@/domain/validation';
import {validateMedia, type Media, type MediaRepository, type MediaUpload} from '@/domain/media';

export function createMediaService(
  repository: MediaRepository,
  articles: Pick<ArticleRepository, 'findAll'>,
  newId: () => string = () => crypto.randomUUID(),
  now: () => Date = () => new Date(),
) {
  const list = async () => (await repository.findAll()).sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return {
    as: (actor: User) => ({
      list,

      async add(upload: MediaUpload): Promise<Media> {
        const error = validateMedia(upload);
        if (error) throw new BusinessRuleError(error);
        const media = {...upload, id: newId(), createdAt: now().toISOString(), ownerId: actor.id};
        await repository.save(media);
        return media;
      },

      async remove(id: string) {
        const media = (await repository.findAll()).find((m) => m.id === id);
        if (media && !canModify(actor, media.ownerId)) throw new ForbiddenError('Anda hanya bisa menghapus media sendiri.');
        if ((await articles.findAll()).some((a) => a.imageId === id)) throw new BusinessRuleError('Gambar masih dipakai artikel.');
        await repository.delete(id);
      },
    }),
  };
}

export type MediaService = ReturnType<typeof createMediaService>;
export type MediaActions = ReturnType<MediaService['as']>;
