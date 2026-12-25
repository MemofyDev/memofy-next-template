'use client';

import {Button} from '@astryxdesign/core/Button';
import {Dialog, DialogHeader} from '@astryxdesign/core/Dialog';
import {Layout, LayoutContent} from '@astryxdesign/core/Layout';
import {HStack, VStack} from '@astryxdesign/core/Stack';
import type {FormEvent, ReactNode} from 'react';

interface Props {
  title: string;
  isSaving: boolean;
  onSubmit: (event: FormEvent) => void;
  onClose: () => void;
  children: ReactNode;
}

export function FormDialog({title, isSaving, onSubmit, onClose, children}: Props) {
  return (
    <Dialog isOpen purpose="form" width={480} onOpenChange={onClose}>
      <Layout
        height="auto"
        header={<DialogHeader title={title} onOpenChange={onClose} />}
        content={
          <LayoutContent>
            <VStack as="form" gap={4} onSubmit={onSubmit}>
              {children}
              <HStack gap={2} hAlign="end">
                <Button label="Batal" variant="ghost" onClick={onClose} />
                <Button type="submit" label="Simpan" variant="primary" isLoading={isSaving} />
              </HStack>
            </VStack>
          </LayoutContent>
        }
      />
    </Dialog>
  );
}
