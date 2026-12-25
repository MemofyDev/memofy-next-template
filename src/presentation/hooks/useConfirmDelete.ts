'use client';

import {useImperativeAlertDialog} from '@astryxdesign/core/AlertDialog';
import {useToast} from '@astryxdesign/core/Toast';

export function useConfirmDelete(onDeleted: () => void) {
  const dialog = useImperativeAlertDialog();
  const showToast = useToast();

  const ask = (name: string, remove: () => Promise<unknown>) =>
    dialog.show({
      title: `Hapus "${name}"?`,
      description: 'Data yang dihapus tidak bisa dikembalikan.',
      cancelLabel: 'Batal',
      actionLabel: 'Hapus',
      onAction: async () => {
        dialog.hide();
        try {
          await remove();
          showToast({body: 'Terhapus.'});
          onDeleted();
        } catch (e) {
          showToast({body: (e as Error).message, type: 'error'});
        }
      },
    });

  return {ask, element: dialog.element};
}
