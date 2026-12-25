'use client';

import {DateInput, type DateInputProps} from '@astryxdesign/core/DateInput';
import {Selector} from '@astryxdesign/core/Selector';
import {TextInput} from '@astryxdesign/core/TextInput';
import {CHANNELS, TASK_STATUSES, type Priority, type TaskDraft, type TaskStatus} from '@/domain/task';
import {FormDialog} from '@/presentation/components/FormDialog';
import {PRIORITY, STATE, toOptions} from '@/presentation/components/tasks/labels';
import {useEntityForm} from '@/presentation/hooks/useEntityForm';
import {useServices} from '@/presentation/services';

interface Props {
  initial: TaskDraft & {id?: string};
  assignees: string[];
  onClose: () => void;
  onSaved: () => void;
}

export function TaskForm({initial, assignees, onClose, onSaved}: Props) {
  const {tasks} = useServices();
  const {title, channel, assignee, status: state, priority, dueDate} = initial;
  const form = useEntityForm<TaskDraft>(
    {title, channel, assignee, status: state, priority, dueDate},
    (draft) => tasks.save(draft, initial.id),
    onSaved,
  );
  const {draft, set, status} = form;

  return (
    <FormDialog title={initial.id ? 'Ubah tugas' : 'Tugas baru'} isSaving={form.isSaving} onSubmit={form.submit} onClose={onClose}>
      <TextInput label="Judul" isRequired value={draft.title} onChange={(value) => set({title: value})} status={status('title')} />
      <Selector label="Kanal" isRequired options={[...CHANNELS]} value={draft.channel} onChange={(value: string) => set({channel: value})} status={status('channel')} />
      <Selector label="Penanggung jawab" isRequired options={assignees} value={draft.assignee} onChange={(value: string) => set({assignee: value})} status={status('assignee')} />
      <Selector
        label="Status"
        options={TASK_STATUSES.map((value) => ({value, label: STATE[value].label}))}
        value={draft.status}
        onChange={(value: string) => set({status: value as TaskStatus})}
      />
      <Selector label="Prioritas" options={toOptions(PRIORITY)} value={draft.priority} onChange={(value: string) => set({priority: value as Priority})} />
      <DateInput
        label="Tenggat"
        isRequired
        value={(draft.dueDate || undefined) as DateInputProps['value']}
        onChange={(value) => set({dueDate: value ?? ''})}
        status={status('dueDate')}
      />
    </FormDialog>
  );
}
