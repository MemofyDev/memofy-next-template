import {SLUG_PATTERN, type FieldErrors} from '@/domain/validation';

export interface CategoryDraft {
  name: string;
  slug: string;
  description: string;
}

export interface Category extends CategoryDraft {
  id: string;
}

export function validateCategory(draft: CategoryDraft): FieldErrors<CategoryDraft> {
  const errors: FieldErrors<CategoryDraft> = {};
  if (!draft.name.trim()) errors.name = 'Nama wajib diisi.';
  if (!SLUG_PATTERN.test(draft.slug)) errors.slug = 'Slug hanya huruf kecil, angka, dan tanda hubung.';
  return errors;
}

export interface CategoryRepository {
  findAll(): Promise<Category[]>;
  save(category: Category): Promise<void>;
  delete(id: string): Promise<void>;
}
