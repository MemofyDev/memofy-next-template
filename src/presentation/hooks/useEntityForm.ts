'use client';

import {useToast} from '@astryxdesign/core/Toast';
import {useState, type FormEvent} from 'react';
import {ValidationError, type FieldErrors} from '@/domain/validation';

/** State form bersama: draft, error per field dari domain, dan submit. */
export function useEntityForm<T>(initial: T, save: (draft: T) => Promise<unknown>, onSaved: () => void) {
  const [draft, setDraft] = useState(initial);
  const [errors, setErrors] = useState<FieldErrors<T>>({});
  const [isSaving, setIsSaving] = useState(false);
  const showToast = useToast();

  const set = (patch: Partial<T>) => setDraft((d) => ({...d, ...patch}));
  const status = (field: keyof T) =>
    errors[field] ? {type: 'error' as const, message: errors[field]} : undefined;

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setIsSaving(true);
    try {
      await save(draft);
      showToast({body: 'Tersimpan.'});
      onSaved();
    } catch (e) {
      setIsSaving(false);
      if (e instanceof ValidationError) setErrors(e.errors as FieldErrors<T>);
      else showToast({body: (e as Error).message || 'Gagal menyimpan.', type: 'error'});
    }
  };

  return {draft, set, status, submit, isSaving};
}
