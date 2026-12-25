// SVG sengaja tidak diizinkan: bisa membawa skrip.
export const MEDIA_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'];
export const MEDIA_MAX_BYTES = 500 * 1024;

export interface MediaUpload {
  name: string;
  type: string;
  size: number;
  url: string;
}

export interface Media extends MediaUpload {
  id: string;
  createdAt: string;
  /** Pengunggah; kosong pada data lama. */
  ownerId?: string;
}

export function validateMedia({type, size}: MediaUpload): string | null {
  if (!MEDIA_TYPES.includes(type)) return 'Hanya gambar PNG, JPEG, WebP, atau GIF.';
  if (size > MEDIA_MAX_BYTES) return 'Ukuran gambar maksimal 500 KB.';
  return null;
}

export interface MediaRepository {
  findAll(): Promise<Media[]>;
  save(media: Media): Promise<void>;
  delete(id: string): Promise<void>;
}
