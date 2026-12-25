'use client';

import {Avatar} from '@astryxdesign/core/Avatar';
import {Button} from '@astryxdesign/core/Button';
import {DropdownMenu} from '@astryxdesign/core/DropdownMenu';
import {EmptyState} from '@astryxdesign/core/EmptyState';
import {Link} from '@astryxdesign/core/Link';
import {MultiSelector} from '@astryxdesign/core/MultiSelector';
import {Selector} from '@astryxdesign/core/Selector';
import {HStack, VStack} from '@astryxdesign/core/Stack';
import {StatusDot} from '@astryxdesign/core/StatusDot';
import {
  pixel,
  proportional,
  Table,
  TableSelectionToolbar,
  useTableGroupedRows,
  useTableSelection,
  useTableSelectionState,
  useTableSortable,
  useTableSortableState,
  type TableColumn,
} from '@astryxdesign/core/Table';
import {Text} from '@astryxdesign/core/Text';
import {Token} from '@astryxdesign/core/Token';
import {useToast} from '@astryxdesign/core/Toast';
import {useCallback, useState} from 'react';
import {EMPTY_FILTER, filterTasks} from '@/application/taskService';
import {canModify} from '@/domain/auth';
import {toLocalDate} from '@/domain/date';
import {canWorkOnTask, PRIORITIES, taskState, type SavedView, type Task, type TaskDraft} from '@/domain/task';
import {AsyncStatus} from '@/presentation/components/AsyncStatus';
import {Page} from '@/presentation/components/Page';
import {PRIORITY, STATE} from '@/presentation/components/tasks/labels';
import {TaskFilterBar} from '@/presentation/components/tasks/TaskFilterBar';
import {TaskForm} from '@/presentation/components/tasks/TaskForm';
import {formatDay} from '@/presentation/format';
import {useAsync} from '@/presentation/hooks/useAsync';
import {useConfirmDelete} from '@/presentation/hooks/useConfirmDelete';
import {useServices} from '@/presentation/services';
import {useSession} from '@/presentation/session';

type Row = Task & Record<string, unknown>;

const GROUPS = [
  {value: 'channel', label: 'Kelompok: kanal'},
  {value: 'assignee', label: 'Kelompok: penanggung jawab'},
  {value: 'none', label: 'Tanpa kelompok'},
];
const OPTIONAL_COLUMNS = [
  {value: 'assignee', label: 'Penanggung jawab'},
  {value: 'status', label: 'Status'},
  {value: 'priority', label: 'Prioritas'},
  {value: 'dueDate', label: 'Tenggat'},
];
const EMPTY_TASK: TaskDraft = {title: '', channel: '', assignee: '', status: 'todo', priority: 'normal', dueDate: ''};

export function TasksPage() {
  const {tasks, members} = useServices();
  const {data, error, reload} = useAsync(
    useCallback(async () => {
      const [list, views, people] = await Promise.all([tasks.list(), tasks.views(), members.list('')]);
      return {list, views, assignees: people.filter((p) => p.isActive || list.some((t) => t.assignee === p.name)).map((p) => p.name)};
    }, [tasks, members]),
  );

  return (
    <AsyncBoundary data={data} error={error}>
      {data && <TaskBoard {...data} reload={reload} />}
    </AsyncBoundary>
  );
}

function AsyncBoundary({data, error, children}: {data: unknown; error?: Error; children: React.ReactNode}) {
  if (data !== undefined) return children;
  return (
    <Page title="Tugas editorial">
      <AsyncStatus data={data} error={error} />
    </Page>
  );
}

function TaskBoard({list, views, assignees, reload}: {list: Task[]; views: SavedView[]; assignees: string[]; reload: () => void}) {
  const {tasks} = useServices();
  const {user} = useSession();
  const [filter, setFilter] = useState(EMPTY_FILTER);
  const [groupBy, setGroupBy] = useState('channel');
  const [shownColumns, setShownColumns] = useState(OPTIONAL_COLUMNS.map((c) => c.value));
  const [collapsed, setCollapsed] = useState(new Set<string>());
  const [selectedKeys, setSelectedKeys] = useState(new Set<string>());
  const [editing, setEditing] = useState<TaskDraft & {id?: string}>();
  const showToast = useToast();
  const confirm = useConfirmDelete(() => {
    setSelectedKeys(new Set());
    reload();
  });

  const today = toLocalDate(new Date());
  const visible = filterTasks(list, filter, today) as Row[];
  // Aksi massal tidak boleh mengenai baris yang tersembunyi oleh filter.
  const selected = new Set(visible.filter((t) => selectedKeys.has(t.id)).map((t) => t.id));

  const chosen = visible.filter((t) => selected.has(t.id));
  const canComplete = !!user && chosen.every((t) => canWorkOnTask(user, t));
  const canDelete = !!user && chosen.every((t) => canModify(user, t.ownerId));

  const {sortedData, sortConfig} = useTableSortableState<Row>({
    data: visible,
    defaultSort: [{sortKey: 'priority', direction: 'ascending'}],
    comparators: {
      priority: (a, b) => PRIORITIES.indexOf(a.priority) - PRIORITIES.indexOf(b.priority),
      dueDate: (a, b) => a.dueDate.localeCompare(b.dueDate),
      title: (a, b) => a.title.localeCompare(b.title),
      assignee: (a, b) => a.assignee.localeCompare(b.assignee),
      status: (a, b) => STATE[taskState(a, today)].label.localeCompare(STATE[taskState(b, today)].label),
    },
  });
  const sortPlugin = useTableSortable<Row>(sortConfig);
  const selection = useTableSelectionState<Row>({data: visible, idKey: 'id', selectedKeys: selected, setSelectedKeys});
  const selectionPlugin = useTableSelection<Row>({...selection.selectionConfig, getRowLabel: (t) => t.title});
  const grouped = useTableGroupedRows<Row>({
    data: sortedData,
    groupBy: (t) => String(t[groupBy]),
    collapsedGroups: collapsed,
    onToggleGroup: (key) =>
      setCollapsed((previous) => {
        const next = new Set(previous);
        if (!next.delete(key)) next.add(key);
        return next;
      }),
    getRowKey: (t) => t.id,
  });
  const isGrouped = groupBy !== 'none';

  const columns: TableColumn<Row>[] = [
    {
      key: 'title',
      header: 'Tugas',
      sortable: true,
      width: proportional(2, {minWidth: 260}),
      renderCell: (t) => (
        <VStack gap={0}>
          {user && canWorkOnTask(user, t) ? (
            <Link color="primary" onClick={() => setEditing(t)}>{t.title}</Link>
          ) : (
            <Text>{t.title}</Text>
          )}
          <Text type="supporting" color="secondary">{`TE-${t.number} · ${t.channel}`}</Text>
        </VStack>
      ),
    },
    {
      key: 'assignee',
      header: 'Penanggung jawab',
      sortable: true,
      width: pixel(210),
      renderCell: (t) => (
        <HStack gap={2} vAlign="center">
          <Avatar name={t.assignee} size="sm" tooltip={false} />
          <Text>{t.assignee}</Text>
        </HStack>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      width: pixel(140),
      renderCell: (t) => <Token {...STATE[taskState(t, today)]} size="sm" />,
    },
    {
      key: 'priority',
      header: 'Prioritas',
      sortable: true,
      width: pixel(140),
      renderCell: (t) => (
        <HStack gap={2} vAlign="center">
          <StatusDot variant={PRIORITY[t.priority].tone} label={PRIORITY[t.priority].label} />
          <Text>{PRIORITY[t.priority].label}</Text>
        </HStack>
      ),
    },
    {key: 'dueDate', header: 'Tenggat', sortable: true, width: pixel(120), renderCell: (t) => formatDay(t.dueDate)},
  ];

  const complete = async () => {
    try {
      await tasks.complete([...selected]);
      setSelectedKeys(new Set());
      showToast({body: 'Tugas ditandai selesai.'});
      reload();
    } catch (e) {
      showToast({body: (e as Error).message, type: 'error'});
    }
  };

  const saveView = async () => {
    // ponytail: nama otomatis; tambah dialog nama bila pengguna memintanya.
    await tasks.saveView(`Tampilan ${views.length + 1}`, filter);
    showToast({body: 'Tampilan disimpan.'});
    reload();
  };

  return (
    <Page title="Tugas editorial" actions={<Button label="Tugas baru" variant="primary" onClick={() => setEditing(EMPTY_TASK)} />}>
      <TaskFilterBar filter={filter} onChange={setFilter} assignees={assignees} total={visible.length} />
      <HStack gap={2} vAlign="center" hAlign="end" wrap="wrap">
        <Selector label="Kelompokkan" isLabelHidden options={GROUPS} value={groupBy} onChange={(value: string) => setGroupBy(value)} width={260} />
        <MultiSelector
          label="Kolom"
          isLabelHidden
          options={OPTIONAL_COLUMNS}
          value={shownColumns}
          onChange={(value: string[]) => setShownColumns(value)}
          triggerDisplay="labels"
          formatValue={() => 'Kolom'}
          placeholder="Kolom"
          width={130}
        />
        <DropdownMenu
          button={{label: 'Tampilan tersimpan'}}
          items={[
            ...views.map((view) => ({label: view.name, onClick: () => setFilter(view.filter)})),
            {label: 'Simpan filter saat ini', onClick: saveView},
          ]}
        />
      </HStack>
      {selected.size > 0 && (
        <TableSelectionToolbar
          selection={selection.selectionState}
          renderSelectionLabel={(count) => `${count} dipilih`}
          clearLabel="Batalkan pilihan"
          startContent={
            <>
              {canComplete && <Button label="Tandai selesai" onClick={complete} />}
              {canDelete && (
                <Button label="Hapus" variant="destructive" onClick={() => confirm.ask(`${selected.size} tugas`, () => tasks.remove([...selected]))} />
              )}
            </>
          }
        />
      )}
      <Table<Row>
        data={isGrouped ? grouped.data : sortedData}
        columns={columns.filter((c) => c.key === 'title' || shownColumns.includes(c.key))}
        idKey={isGrouped ? grouped.idKey : 'id'}
        hasHover
        plugins={{selection: selectionPlugin, sort: sortPlugin, ...(isGrouped && {grouped: grouped.plugin})}}
        emptyState={<EmptyState title="Tidak ada tugas" description="Ubah atau hapus filter." />}
      />
      {editing && (
        <TaskForm
          initial={editing}
          assignees={assignees}
          onClose={() => setEditing(undefined)}
          onSaved={() => {
            setEditing(undefined);
            reload();
          }}
        />
      )}
      {confirm.element}
    </Page>
  );
}
