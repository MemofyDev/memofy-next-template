import {isEmail, type FieldErrors} from '@/domain/validation';

export interface SiteSettings {
  siteName: string;
  tagline: string;
  contactEmail: string;
  postsPerPage: number;
  isCommentsEnabled: boolean;
}

export const DEFAULT_SETTINGS: SiteSettings = {
  siteName: 'CMS',
  tagline: 'Kelola konten dengan rapi',
  contactEmail: 'halo@example.com',
  postsPerPage: 10,
  isCommentsEnabled: true,
};

export function validateSettings(draft: SiteSettings): FieldErrors<SiteSettings> {
  const errors: FieldErrors<SiteSettings> = {};
  if (!draft.siteName.trim()) errors.siteName = 'Nama situs wajib diisi.';
  if (!isEmail(draft.contactEmail)) errors.contactEmail = 'Email tidak valid.';
  if (!Number.isInteger(draft.postsPerPage) || draft.postsPerPage < 1 || draft.postsPerPage > 100) {
    errors.postsPerPage = 'Isi angka 1 sampai 100.';
  }
  return errors;
}

export interface SettingsRepository {
  findById(id: string): Promise<(SiteSettings & {id: string}) | null>;
  save(settings: SiteSettings & {id: string}): Promise<void>;
}
