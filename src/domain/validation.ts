export type FieldErrors<T> = Partial<Record<keyof T, string>>;

export class ValidationError<T> extends Error {
  readonly errors: FieldErrors<T>;
  constructor(errors: FieldErrors<T>) {
    super('Data tidak valid.');
    this.errors = errors;
  }
}

export function assertValid<T>(errors: FieldErrors<T>) {
  if (Object.keys(errors).length > 0) throw new ValidationError<T>(errors);
}

export const SLUG_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;
export const isEmail = (value: string) => /^\S+@\S+\.\S+$/.test(value);

export const slugify = (title: string) =>
  title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

/** Pelanggaran aturan bisnis; pesannya aman ditampilkan ke pengguna. */
export class BusinessRuleError extends Error {}

/** Pengguna tidak berhak atas aksi ini. */
export class ForbiddenError extends Error {}
