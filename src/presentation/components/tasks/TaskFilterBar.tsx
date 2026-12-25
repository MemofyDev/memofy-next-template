'use client';

import {Button} from '@astryxdesign/core/Button';
import {MultiSelector} from '@astryxdesign/core/MultiSelector';
import {HStack} from '@astryxdesign/core/Stack';
import {Text} from '@astryxdesign/core/Text';
import {TextInput} from '@astryxdesign/core/TextInput';
import {ToggleButton} from '@astryxdesign/core/ToggleButton';
import {EMPTY_FILTER} from '@/application/taskService';
import {CHANNELS, type TaskFilter} from '@/domain/task';
import {PRIORITY, STATE, toOptions} from '@/presentation/components/tasks/labels';

interface Props {
  filter: TaskFilter;
  onChange: (filter: TaskFilter) => void;
  assignees: string[];
  total: number;
}

export function TaskFilterBar({filter, onChange, assignees, total}: Props) {
  const set = (patch: Partial<TaskFilter>) => onChange({...filter, ...patch});
  const selectors = [
    {key: 'states', label: 'Status', options: toOptions(STATE)},
    {key: 'channels', label: 'Kanal', options: [...CHANNELS]},
    {key: 'assignees', label: 'Petugas', options: assignees},
    {key: 'priorities', label: 'Prioritas', options: toOptions(PRIORITY)},
  ] as const;

  return (
    <HStack gap={2} vAlign="center" wrap="wrap">
      <TextInput label="Cari tugas" isLabelHidden placeholder="Cari tugas" value={filter.search} onChange={(search) => set({search})} hasClear width={170} />
      <ToggleButton label="Mendatang" isPressed={filter.isUpcoming} onPressedChange={(isUpcoming) => set({isUpcoming})} />
      {selectors.map(({key, label, options}) => (
        <MultiSelector
          key={key}
          label={label}
          isLabelHidden
          placeholder={label}
          options={[...options]}
          value={filter[key]}
          onChange={(value: string[]) => set({[key]: value})}
          formatValue={(items) => (items.length === 1 ? items[0].label : `${label}: ${items.length}`)}
          triggerDisplay="labels"
          width={150}
        />
      ))}
      <Text color="secondary">{`${total} hasil`}</Text>
      {JSON.stringify(filter) !== JSON.stringify(EMPTY_FILTER) && (
        <Button label="Hapus filter" variant="ghost" size="sm" onClick={() => onChange(EMPTY_FILTER)} />
      )}
    </HStack>
  );
}
