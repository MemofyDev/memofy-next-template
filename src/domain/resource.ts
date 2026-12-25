import {isEmail, SLUG_PATTERN} from '@/domain/validation';

export type Tone = 'success' | 'warning' | 'error' | 'neutral';

export interface FieldDef {
  key: string;
  label: string;
  type: 'text' | 'textarea' | 'email' | 'slug' | 'select';
  isRequired?: boolean;
  isUnique?: boolean;
  isColumn?: boolean;
  options?: {value: string; label: string; tone: Tone}[];
}

/** Modul CRUD sederhana yang cukup dijelaskan lewat datanya. */
export interface ResourceDef {
  id: string;
  title: string;
  singular: string;
  /** Field pertama dipakai sebagai nama record. */
  fields: FieldDef[];
}

export type ResourceDraft = Record<string, string>;
export type ResourceRecord = ResourceDraft & {id: string; updatedAt: string};

export function validateRecord(def: ResourceDef, draft: ResourceDraft, others: ResourceRecord[]) {
  const errors: Record<string, string> = {};
  for (const field of def.fields) {
    const value = (draft[field.key] ?? '').trim();
    if (!value) {
      if (field.isRequired) errors[field.key] = `${field.label} wajib diisi.`;
      continue;
    }
    if (field.type === 'email' && !isEmail(value)) errors[field.key] = 'Email tidak valid.';
    if (field.type === 'slug' && !SLUG_PATTERN.test(value)) errors[field.key] = 'Hanya huruf kecil, angka, dan tanda hubung.';
    if (field.type === 'select' && !field.options?.some((o) => o.value === value)) errors[field.key] = 'Pilihan tidak dikenal.';
    if (field.isUnique && others.some((o) => o[field.key]?.toLowerCase() === value.toLowerCase())) {
      errors[field.key] = `${field.label} sudah dipakai.`;
    }
  }
  return errors;
}

export interface ResourceRepository {
  findAll(): Promise<ResourceRecord[]>;
  save(record: ResourceRecord): Promise<void>;
  delete(id: string): Promise<void>;
}
