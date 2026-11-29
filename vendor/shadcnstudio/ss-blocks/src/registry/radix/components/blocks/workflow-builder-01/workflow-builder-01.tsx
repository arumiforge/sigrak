'use client'

import { useState } from 'react'
import type { ReactNode } from 'react'

import type { Connection, Edge, EdgeProps, EdgeTypes, Node, NodeProps, NodeTypes } from '@xyflow/react'
import {
  addEdge,
  Background,
  BackgroundVariant,
  BaseEdge,
  EdgeLabelRenderer,
  getSmoothStepPath,
  Handle,
  MarkerType,
  Panel,
  Position,
  ReactFlow,
  ReactFlowProvider,
  useEdgesState,
  useNodesState,
  useReactFlow,
  useViewport
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'

type ObjectType = 'contact' | 'company' | 'opportunity' | 'task' | 'lead'

const OBJECT_TYPE_ITEMS: { label: string; value: ObjectType }[] = [
  { label: 'Contact', value: 'contact' },
  { label: 'Company', value: 'company' },
  { label: 'Opportunity', value: 'opportunity' },
  { label: 'Task', value: 'task' },
  { label: 'Lead', value: 'lead' }
]

type RecordEvent = 'created' | 'updated' | 'deleted'

const EVENT_ITEMS: { label: string; value: RecordEvent }[] = [
  { label: 'Record is created', value: 'created' },
  { label: 'Record is updated', value: 'updated' },
  { label: 'Record is deleted', value: 'deleted' }
]

const SORT_DIRECTION_ITEMS: { label: string; value: 'asc' | 'desc' }[] = [
  { label: 'Descending', value: 'desc' },
  { label: 'Ascending', value: 'asc' }
]

type FieldRow = { id: string; key: string; value: string }
type WaitUnit = 'minutes' | 'hours' | 'days'
type WebhookMethod = 'GET' | 'POST' | 'PUT' | 'DELETE'

const WAIT_UNIT_ITEMS: { label: string; value: WaitUnit }[] = [
  { label: 'Minutes', value: 'minutes' },
  { label: 'Hours', value: 'hours' },
  { label: 'Days', value: 'days' }
]

const WEBHOOK_METHOD_ITEMS: { label: string; value: WebhookMethod }[] = [
  { label: 'GET', value: 'GET' },
  { label: 'POST', value: 'POST' },
  { label: 'PUT', value: 'PUT' },
  { label: 'DELETE', value: 'DELETE' }
]

type TriggerSettings = { objectType: ObjectType; event: RecordEvent }
type SearchSettings = { objectType: ObjectType; sortDirection: 'asc' | 'desc'; limit: number }
type EmailSettings = { to: string; subject: string; body: string }
type CreateSettings = { objectType: ObjectType; fields: FieldRow[] }
type UpdateSettings = { objectType: ObjectType; record: string; fields: FieldRow[] }
type WaitSettings = { duration: number; unit: WaitUnit }
type WebhookSettings = { url: string; method: WebhookMethod }

type WorkflowNodeType =
  | 'database_event'
  | 'search_records'
  | 'send_email'
  | 'create_record'
  | 'update_record'
  | 'wait'
  | 'webhook'

type WorkflowNodeData = {
  kind: 'trigger' | 'action'
  type: WorkflowNodeType
  title: string
  icon: ReactNode
  settings:
    | TriggerSettings
    | SearchSettings
    | EmailSettings
    | CreateSettings
    | UpdateSettings
    | WaitSettings
    | WebhookSettings
}

const WorkflowNode = ({ data, selected }: NodeProps<Node<WorkflowNodeData>>) => (
  <div
    className={cn(
      'bg-card flex w-64 items-center gap-3 rounded-xl border p-3 shadow-sm transition-colors',
      selected && 'border-primary ring-primary/20 ring-2'
    )}
  >
    {data.kind !== 'trigger' && <Handle type='target' position={Position.Top} className={handleClassName} />}

    <span className='bg-muted flex size-10 shrink-0 items-center justify-center rounded-lg'>{data.icon}</span>

    <div className='min-w-0 flex-1 leading-tight'>
      <p className='text-muted-foreground truncate text-xs'>{data.kind === 'trigger' ? 'Trigger' : 'Action'}</p>
      <p className='truncate text-sm font-medium'>{data.title}</p>
    </div>

    <Handle type='source' position={Position.Bottom} className={handleClassName} />
  </div>
)

const nodeTypes: NodeTypes = { workflowNode: WorkflowNode }

type WorkflowEdgeData = { onDelete?: () => void; showDeleteButton?: boolean }

const WorkflowEdge = ({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  style,
  markerEnd,
  selected,
  label,
  labelStyle,
  labelBgStyle,
  labelBgPadding,
  labelBgBorderRadius,
  data
}: EdgeProps<Edge<WorkflowEdgeData>>) => {
  const [edgePath, labelX, labelY] = getSmoothStepPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition
  })

  return (
    <>
      <BaseEdge
        id={id}
        path={edgePath}
        style={style}
        markerEnd={markerEnd}
        label={label}
        labelStyle={labelStyle}
        labelBgStyle={labelBgStyle}
        labelBgPadding={labelBgPadding}
        labelBgBorderRadius={labelBgBorderRadius}
      />

      {selected || data?.showDeleteButton ? (
        <EdgeLabelRenderer>
          <Button
            variant='outline'
            size='icon-sm'
            aria-label='Delete connection'
            className='nodrag nopan hover:border-destructive/50 hover:text-destructive absolute rounded-full shadow-xs'
            style={{
              transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px)`,
              pointerEvents: 'all'
            }}
            onClick={event => {
              event.stopPropagation()
              data?.onDelete?.()
            }}
          >
            <IconPlaceholder
              lucide='XIcon'
              tabler='IconX'
              hugeicons='Cancel01Icon'
              phosphor='XIcon'
              remixicon='RiCloseLine'
            />
          </Button>
        </EdgeLabelRenderer>
      ) : null}
    </>
  )
}

const edgeTypes: EdgeTypes = { workflowEdge: WorkflowEdge }

const handleClassName = '!size-1 !rounded-full !border-2 !border-foreground/50 !bg-foreground/50 transition-colors'

const edgeMarker = { type: MarkerType.ArrowClosed, width: 16, height: 16, color: 'var(--muted-foreground)' }

const FIT_VIEW_OPTIONS = { padding: 0.3 }

const initialNodes: Node<WorkflowNodeData>[] = [
  {
    id: 'trigger',
    type: 'workflowNode',
    position: { x: 0, y: 0 },
    data: {
      kind: 'trigger',
      type: 'database_event',
      title: 'Opportunity is upda...',
      icon: (
        <IconPlaceholder
          lucide='DatabaseIcon'
          tabler='IconDatabase'
          hugeicons='DatabaseIcon'
          phosphor='DatabaseIcon'
          remixicon='RiDatabase2Line'
          className='text-primary size-5'
        />
      ),
      settings: { objectType: 'opportunity', event: 'updated' }
    }
  },
  {
    id: 'search-records',
    type: 'workflowNode',
    position: { x: 0, y: 160 },
    data: {
      kind: 'action',
      type: 'search_records',
      title: 'Search Records',
      icon: (
        <IconPlaceholder
          lucide='SearchIcon'
          tabler='IconSearch'
          hugeicons='SearchIcon'
          phosphor='MagnifyingGlassIcon'
          remixicon='RiSearchLine'
          className='text-muted-foreground size-5'
        />
      ),
      settings: { objectType: 'opportunity', sortDirection: 'desc', limit: 50 }
    }
  },
  {
    id: 'send-email',
    type: 'workflowNode',
    position: { x: 0, y: 320 },
    data: {
      kind: 'action',
      type: 'send_email',
      title: 'Send Email',
      icon: (
        <IconPlaceholder
          lucide='SendIcon'
          tabler='IconSend'
          hugeicons='SentIcon'
          phosphor='PaperPlaneTiltIcon'
          remixicon='RiSendPlane2Line'
          className='text-muted-foreground size-5'
        />
      ),
      settings: {
        to: '',
        subject: 'An opportunity reached Proposal',
        body: 'Hi team,\n\nAn opportunity just moved to Proposal. Take a look and follow up with the client.'
      }
    }
  },
  {
    id: 'create-record',
    type: 'workflowNode',
    position: { x: 0, y: 480 },
    data: {
      kind: 'action',
      type: 'create_record',
      title: 'Create Record',
      icon: (
        <IconPlaceholder
          lucide='PlusIcon'
          tabler='IconPlus'
          hugeicons='PlusSignIcon'
          phosphor='PlusIcon'
          remixicon='RiAddLine'
          className='text-muted-foreground size-5'
        />
      ),
      settings: { objectType: 'task', fields: [{ id: 'field-1', key: 'Title', value: 'Follow up with client' }] }
    }
  }
]

const initialEdges: Edge[] = [
  { id: 'trigger->search-records', source: 'trigger', target: 'search-records', markerEnd: edgeMarker },
  { id: 'search-records->send-email', source: 'search-records', target: 'send-email', markerEnd: edgeMarker },
  { id: 'send-email->create-record', source: 'send-email', target: 'create-record', markerEnd: edgeMarker }
]

type ActionType = 'search_records' | 'send_email' | 'create_record' | 'update_record' | 'wait' | 'webhook'

const QUICK_ACTION_TYPES = new Set<ActionType>(['search_records', 'send_email', 'create_record'])

const ACTION_LIBRARY: { type: ActionType; label: string; icon: ReactNode }[] = [
  {
    type: 'search_records',
    label: 'Search Records',
    icon: (
      <IconPlaceholder
        lucide='SearchIcon'
        tabler='IconSearch'
        hugeicons='SearchIcon'
        phosphor='MagnifyingGlassIcon'
        remixicon='RiSearchLine'
        className='text-muted-foreground size-4'
      />
    )
  },
  {
    type: 'send_email',
    label: 'Send Email',
    icon: (
      <IconPlaceholder
        lucide='SendIcon'
        tabler='IconSend'
        hugeicons='SentIcon'
        phosphor='PaperPlaneTiltIcon'
        remixicon='RiSendPlane2Line'
        className='text-muted-foreground size-4'
      />
    )
  },
  {
    type: 'create_record',
    label: 'Create Record',
    icon: (
      <IconPlaceholder
        lucide='PlusIcon'
        tabler='IconPlus'
        hugeicons='PlusSignIcon'
        phosphor='PlusIcon'
        remixicon='RiAddLine'
        className='text-muted-foreground size-4'
      />
    )
  },
  {
    type: 'update_record',
    label: 'Update Record',
    icon: (
      <IconPlaceholder
        lucide='PencilIcon'
        tabler='IconPencil'
        hugeicons='Edit03Icon'
        phosphor='PencilIcon'
        remixicon='RiPencilLine'
        className='text-muted-foreground size-4'
      />
    )
  },
  {
    type: 'wait',
    label: 'Wait / Delay',
    icon: (
      <IconPlaceholder
        lucide='ClockIcon'
        tabler='IconClock'
        hugeicons='Clock02Icon'
        phosphor='ClockIcon'
        remixicon='RiTimeLine'
        className='text-muted-foreground size-4'
      />
    )
  },
  {
    type: 'webhook',
    label: 'Webhook',
    icon: (
      <IconPlaceholder
        lucide='PlugIcon'
        tabler='IconPlug'
        hugeicons='Plug01Icon'
        phosphor='PlugIcon'
        remixicon='RiPlug3Line'
        className='text-muted-foreground size-4'
      />
    )
  }
]

const GENERIC_ACTION_ICON = (
  <IconPlaceholder
    lucide='Settings2Icon'
    tabler='IconAdjustments'
    hugeicons='SettingsIcon'
    phosphor='SlidersHorizontalIcon'
    remixicon='RiSettings3Line'
    className='text-muted-foreground size-4'
  />
)

const defaultSettingsFor = (
  type: ActionType
): SearchSettings | EmailSettings | CreateSettings | UpdateSettings | WaitSettings | WebhookSettings => {
  switch (type) {
    case 'search_records':
      return { objectType: 'contact', sortDirection: 'desc', limit: 50 }
    case 'send_email':
      return { to: '', subject: '', body: '' }
    case 'create_record':
      return { objectType: 'contact', fields: [] }
    case 'update_record':
      return { objectType: 'contact', record: '', fields: [] }
    case 'wait':
      return { duration: 5, unit: 'minutes' }
    case 'webhook':
      return { url: '', method: 'POST' }
  }
}

const SettingsField = ({ label, htmlFor, children }: { label: string; htmlFor: string; children: ReactNode }) => (
  <div className='grid gap-1.5'>
    <Label htmlFor={htmlFor} className='text-muted-foreground text-xs font-normal'>
      {label}
    </Label>
    {children}
  </div>
)

const SettingsSelect = ({
  id,
  items,
  value,
  onValueChange
}: {
  id: string
  items: { label: string; value: string }[]
  value: string
  onValueChange: (value: string) => void
}) => (
  <Select value={value} onValueChange={onValueChange}>
    <SelectTrigger id={id} className='w-full'>
      <SelectValue />
    </SelectTrigger>
    <SelectContent position='popper'>
      <SelectGroup>
        {items.map(item => (
          <SelectItem key={item.value} value={item.value}>
            {item.label}
          </SelectItem>
        ))}
      </SelectGroup>
    </SelectContent>
  </Select>
)

const TriggerFields = ({
  settings,
  onChange
}: {
  settings: TriggerSettings
  onChange: (settings: TriggerSettings) => void
}) => (
  <>
    <SettingsField label='Watched object' htmlFor='trigger-object'>
      <SettingsSelect
        id='trigger-object'
        items={OBJECT_TYPE_ITEMS}
        value={settings.objectType}
        onValueChange={value => onChange({ ...settings, objectType: value as ObjectType })}
      />
    </SettingsField>

    <SettingsField label='Event' htmlFor='trigger-event'>
      <SettingsSelect
        id='trigger-event'
        items={EVENT_ITEMS}
        value={settings.event}
        onValueChange={value => onChange({ ...settings, event: value as RecordEvent })}
      />
    </SettingsField>
  </>
)

const SearchFields = ({
  settings,
  onChange
}: {
  settings: SearchSettings
  onChange: (settings: SearchSettings) => void
}) => (
  <>
    <SettingsField label='Object' htmlFor='search-object'>
      <SettingsSelect
        id='search-object'
        items={OBJECT_TYPE_ITEMS}
        value={settings.objectType}
        onValueChange={value => onChange({ ...settings, objectType: value as ObjectType })}
      />
    </SettingsField>

    <SettingsField label='Sort direction' htmlFor='search-sort'>
      <SettingsSelect
        id='search-sort'
        items={SORT_DIRECTION_ITEMS}
        value={settings.sortDirection}
        onValueChange={value => onChange({ ...settings, sortDirection: value as 'asc' | 'desc' })}
      />
    </SettingsField>

    <SettingsField label='Limit' htmlFor='search-limit'>
      <Input
        id='search-limit'
        type='number'
        min={1}
        max={200}
        value={settings.limit}
        onChange={event =>
          onChange({ ...settings, limit: Math.min(200, Math.max(1, Number(event.target.value) || 1)) })
        }
      />
    </SettingsField>
  </>
)

const EmailFields = ({
  settings,
  onChange
}: {
  settings: EmailSettings
  onChange: (settings: EmailSettings) => void
}) => (
  <>
    <SettingsField label='To' htmlFor='email-to'>
      <Input
        id='email-to'
        placeholder='Enter emails, comma-separated'
        value={settings.to}
        onChange={event => onChange({ ...settings, to: event.target.value })}
      />
    </SettingsField>

    <SettingsField label='Subject' htmlFor='email-subject'>
      <Input
        id='email-subject'
        value={settings.subject}
        onChange={event => onChange({ ...settings, subject: event.target.value })}
      />
    </SettingsField>

    <SettingsField label='Body' htmlFor='email-body'>
      <Textarea
        id='email-body'
        rows={6}
        value={settings.body}
        onChange={event => onChange({ ...settings, body: event.target.value })}
      />
    </SettingsField>
  </>
)

const FieldRows = ({ fields, onChange }: { fields: FieldRow[]; onChange: (fields: FieldRow[]) => void }) => (
  <>
    {fields.map(field => (
      <div key={field.id} className='flex items-start gap-2'>
        <Input
          aria-label='Field name'
          placeholder='Field'
          value={field.key}
          onChange={event =>
            onChange(fields.map(item => (item.id === field.id ? { ...item, key: event.target.value } : item)))
          }
        />
        <Input
          aria-label='Field value'
          placeholder='Value'
          value={field.value}
          onChange={event =>
            onChange(fields.map(item => (item.id === field.id ? { ...item, value: event.target.value } : item)))
          }
        />
        <Button
          variant='ghost'
          size='icon'
          aria-label='Remove field'
          className='text-muted-foreground hover:text-destructive shrink-0'
          onClick={() => onChange(fields.filter(item => item.id !== field.id))}
        >
          <IconPlaceholder
            lucide='Trash2Icon'
            tabler='IconTrash'
            hugeicons='Delete02Icon'
            phosphor='TrashIcon'
            remixicon='RiDeleteBinLine'
          />
        </Button>
      </div>
    ))}

    <Button
      variant='outline'
      size='sm'
      className='justify-start'
      onClick={() => onChange([...fields, { id: `field-${crypto.randomUUID().slice(0, 8)}`, key: '', value: '' }])}
    >
      <IconPlaceholder
        lucide='PlusIcon'
        tabler='IconPlus'
        hugeicons='PlusSignIcon'
        phosphor='PlusIcon'
        remixicon='RiAddLine'
      />
      Add field
    </Button>
  </>
)

const CreateRecordFields = ({
  settings,
  onChange
}: {
  settings: CreateSettings
  onChange: (settings: CreateSettings) => void
}) => (
  <>
    <SettingsField label='Object' htmlFor='create-object'>
      <SettingsSelect
        id='create-object'
        items={OBJECT_TYPE_ITEMS}
        value={settings.objectType}
        onValueChange={value => onChange({ ...settings, objectType: value as ObjectType })}
      />
    </SettingsField>

    <div className='grid gap-2'>
      <p className='text-muted-foreground text-xs'>Fields</p>
      <FieldRows fields={settings.fields} onChange={fields => onChange({ ...settings, fields })} />
    </div>
  </>
)

const UpdateRecordFields = ({
  settings,
  onChange
}: {
  settings: UpdateSettings
  onChange: (settings: UpdateSettings) => void
}) => (
  <>
    <SettingsField label='Object' htmlFor='update-object'>
      <SettingsSelect
        id='update-object'
        items={OBJECT_TYPE_ITEMS}
        value={settings.objectType}
        onValueChange={value => onChange({ ...settings, objectType: value as ObjectType })}
      />
    </SettingsField>

    <SettingsField label='Record' htmlFor='update-record-id'>
      <Input
        id='update-record-id'
        placeholder='Record id or reference'
        value={settings.record}
        onChange={event => onChange({ ...settings, record: event.target.value })}
      />
    </SettingsField>

    <div className='grid gap-2'>
      <p className='text-muted-foreground text-xs'>Fields to update</p>
      <FieldRows fields={settings.fields} onChange={fields => onChange({ ...settings, fields })} />
    </div>
  </>
)

const WaitFields = ({ settings, onChange }: { settings: WaitSettings; onChange: (settings: WaitSettings) => void }) => (
  <>
    <SettingsField label='Duration' htmlFor='wait-duration'>
      <Input
        id='wait-duration'
        type='number'
        min={1}
        value={settings.duration}
        onChange={event => onChange({ ...settings, duration: Math.max(1, Number(event.target.value) || 1) })}
      />
    </SettingsField>

    <SettingsField label='Unit' htmlFor='wait-unit'>
      <SettingsSelect
        id='wait-unit'
        items={WAIT_UNIT_ITEMS}
        value={settings.unit}
        onValueChange={value => onChange({ ...settings, unit: value as WaitUnit })}
      />
    </SettingsField>
  </>
)

const WebhookFields = ({
  settings,
  onChange
}: {
  settings: WebhookSettings
  onChange: (settings: WebhookSettings) => void
}) => (
  <>
    <SettingsField label='URL' htmlFor='webhook-url'>
      <Input
        id='webhook-url'
        placeholder='https://example.com/webhook'
        value={settings.url}
        onChange={event => onChange({ ...settings, url: event.target.value })}
      />
    </SettingsField>

    <SettingsField label='Method' htmlFor='webhook-method'>
      <SettingsSelect
        id='webhook-method'
        items={WEBHOOK_METHOD_ITEMS}
        value={settings.method}
        onValueChange={value => onChange({ ...settings, method: value as WebhookMethod })}
      />
    </SettingsField>
  </>
)

function WorkflowBuilder() {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes)
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges)
  const [openNodeId, setOpenNodeId] = useState<string>()
  const [mode, setMode] = useState<'select' | 'pan'>('select')

  const selectedNode = nodes.find(node => node.id === openNodeId)
  const displayNodes = nodes.map(node => ({ ...node, selected: node.id === openNodeId }))

  const displayEdges = edges.map(edge => ({
    ...edge,
    type: 'workflowEdge',
    data: {
      ...edge.data,
      onDelete: () => deleteEdge(edge.id),
      showDeleteButton: edge.source === openNodeId || edge.target === openNodeId
    }
  }))

  const updateNodeData = (id: string, patch: Partial<WorkflowNodeData>) =>
    setNodes(current => current.map(node => (node.id === id ? { ...node, data: { ...node.data, ...patch } } : node)))

  const isValidConnection = (connection: Connection | Edge) =>
    connection.source !== connection.target &&
    !edges.some(edge => edge.source === connection.source && edge.target === connection.target)

  const onConnect = (connection: Connection) =>
    setEdges(current => addEdge({ ...connection, markerEnd: edgeMarker }, current))

  const deleteNode = (id: string) => {
    setEdges(current => {
      const incoming = current.filter(edge => edge.target === id)
      const outgoing = current.filter(edge => edge.source === id)
      const remaining = current.filter(edge => edge.source !== id && edge.target !== id)

      const bridged = incoming.flatMap(inEdge =>
        outgoing.map(outEdge => ({
          id: `${inEdge.source}->${outEdge.target}`,
          source: inEdge.source,
          target: outEdge.target,
          markerEnd: edgeMarker
        }))
      )

      return [...remaining, ...bridged]
    })

    setNodes(current => current.filter(node => node.id !== id))
    setOpenNodeId(current => (current === id ? undefined : current))
  }

  const deleteEdge = (id: string) => {
    setEdges(current => current.filter(edge => edge.id !== id))
  }

  const changeActionType = (id: string, type: ActionType) => {
    const library = ACTION_LIBRARY.find(item => item.type === type)

    if (!library) return

    updateNodeData(id, { type, title: library.label, icon: library.icon, settings: defaultSettingsFor(type) })
  }

  const getChainTail = () => {
    let tail = nodes.find(node => node.data.kind === 'trigger') ?? nodes[0]
    let outgoing = edges.find(edge => edge.source === tail.id)

    while (outgoing) {
      const nextNode = nodes.find(node => node.id === outgoing!.target)

      if (!nextNode) break

      tail = nextNode
      outgoing = edges.find(edge => edge.source === tail.id)
    }

    return tail
  }

  const addNode = (type: ActionType, overrides?: { title: string; icon: ReactNode }) => {
    const library = ACTION_LIBRARY.find(item => item.type === type)

    if (!library) return

    const lastNode = getChainTail()
    const id = `node-${crypto.randomUUID().slice(0, 8)}`

    const newNode: Node<WorkflowNodeData> = {
      id,
      type: 'workflowNode',
      position: { x: lastNode.position.x, y: lastNode.position.y + 160 },
      data: {
        kind: 'action',
        type,
        title: overrides?.title ?? library.label,
        icon: overrides?.icon ?? library.icon,
        settings: defaultSettingsFor(type)
      }
    }

    setNodes(current => [...current, newNode])
    setEdges(current => [
      ...current,
      { id: `${lastNode.id}->${id}`, source: lastNode.id, target: id, markerEnd: edgeMarker }
    ])
    setOpenNodeId(id)
  }

  return (
    <div className='bg-card flex h-full w-full flex-col overflow-hidden rounded-xl border'>
      <div className='flex shrink-0 flex-col gap-3 border-b px-4 py-3 lg:flex-row lg:items-center'>
        <div className='min-w-0 flex-1'>
          <p className='truncate text-sm font-semibold'>Notify owner when an opportunity reaches Proposal</p>
          <div className='mt-1 flex items-center gap-2'>
            <Badge className='bg-emerald-600/15 text-emerald-600 dark:text-emerald-400'>Active</Badge>
            <span className='text-muted-foreground text-xs'>v2</span>
          </div>
        </div>

        <div className='flex shrink-0 flex-wrap items-center gap-2'>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button size='sm'>
                <IconPlaceholder
                  lucide='PlusIcon'
                  tabler='IconPlus'
                  hugeicons='PlusSignIcon'
                  phosphor='PlusIcon'
                  remixicon='RiAddLine'
                />
                Add a Node
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align='start' className='w-48'>
              <DropdownMenuGroup>
                {ACTION_LIBRARY.filter(item => QUICK_ACTION_TYPES.has(item.type)).map(item =>
                  item.type === 'send_email' ? (
                    <DropdownMenuItem
                      key={item.type}
                      onClick={() => addNode(item.type, { title: 'New Action', icon: GENERIC_ACTION_ICON })}
                    >
                      {GENERIC_ACTION_ICON}
                      Add Action
                    </DropdownMenuItem>
                  ) : (
                    <DropdownMenuItem key={item.type} onClick={() => addNode(item.type)}>
                      {item.icon}
                      {item.label}
                    </DropdownMenuItem>
                  )
                )}
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button variant='outline' size='sm'>
            <IconPlaceholder
              lucide='PlayIcon'
              tabler='IconPlayerPlay'
              hugeicons='PlayIcon'
              phosphor='PlayIcon'
              remixicon='RiPlayLine'
            />
            See Runs
          </Button>
          <Button variant='outline' size='sm'>
            <IconPlaceholder
              lucide='CircleStopIcon'
              tabler='IconPlayerPause'
              hugeicons='StopCircleIcon'
              phosphor='StopCircleIcon'
              remixicon='RiStopCircleLine'
            />
            Deactivate
          </Button>
        </div>
      </div>

      <div className='relative min-h-0 w-full flex-1 [--xy-attribution-background-color:transparent] [--xy-controls-button-background-color-hover:var(--accent)] [--xy-controls-button-background-color:var(--card)] [--xy-controls-button-border-color:var(--border)] [--xy-controls-button-color-hover:var(--foreground)] [--xy-controls-button-color:var(--muted-foreground)]'>
        <ReactFlow
          nodes={displayNodes}
          edges={displayEdges}
          nodeTypes={nodeTypes}
          edgeTypes={edgeTypes}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          isValidConnection={isValidConnection}
          connectionLineStyle={{ stroke: 'var(--primary)', strokeWidth: 2 }}
          defaultEdgeOptions={{ type: 'workflowEdge' }}
          onNodeClick={(_, node) => setOpenNodeId(node.id)}
          onPaneClick={() => setOpenNodeId(undefined)}
          nodesDraggable={mode === 'select'}
          nodesConnectable={mode === 'select'}
          panOnDrag={mode === 'pan'}
          selectionOnDrag={mode === 'select'}
          selectNodesOnDrag={false}
          fitView
          fitViewOptions={FIT_VIEW_OPTIONS}
          onInit={instance => instance.zoomTo(1, { duration: 0 })}
          proOptions={{ hideAttribution: true }}
        >
          <Background variant={BackgroundVariant.Dots} gap={16} size={1} />

          <Panel
            position='bottom-left'
            className='max-sm:left-1/2! max-sm:[transform:translateX(-15px)_translateX(-50%)]!'
          >
            <FlowToolbar mode={mode} setMode={setMode} />
          </Panel>
        </ReactFlow>

        {selectedNode ? (
          <>
            <div
              className='absolute inset-0 z-10 bg-black/50 lg:hidden'
              onClick={() => setOpenNodeId(undefined)}
              aria-hidden='true'
            />

            <div className='bg-card absolute inset-y-0 right-0 z-20 flex w-full flex-col border-l shadow-lg sm:w-[min(22rem,90vw)]'>
              <div className='flex shrink-0 items-center gap-2 border-b px-4 py-3'>
                <span className='bg-muted flex size-8 shrink-0 items-center justify-center rounded-lg'>
                  {selectedNode.data.icon}
                </span>
                <p className='min-w-0 flex-1 text-sm font-medium'>
                  {selectedNode.data.kind === 'trigger' ? 'Trigger settings' : 'Action settings'}
                </p>
                <Button
                  variant='ghost'
                  size='icon-sm'
                  aria-label='Close panel'
                  onClick={() => setOpenNodeId(undefined)}
                >
                  <IconPlaceholder
                    lucide='XIcon'
                    tabler='IconX'
                    hugeicons='Cancel01Icon'
                    phosphor='XIcon'
                    remixicon='RiCloseLine'
                  />
                </Button>
              </div>

              <div className='min-h-0 flex-1 space-y-4 overflow-y-auto p-4'>
                <SettingsField label='Node name' htmlFor='node-name'>
                  <Input
                    id='node-name'
                    value={selectedNode.data.title}
                    onChange={event => updateNodeData(selectedNode.id, { title: event.target.value })}
                  />
                </SettingsField>

                {selectedNode.data.kind === 'action' ? (
                  <SettingsField label='Action type' htmlFor='action-type'>
                    <SettingsSelect
                      id='action-type'
                      items={ACTION_LIBRARY.map(item => ({ label: item.label, value: item.type }))}
                      value={selectedNode.data.type}
                      onValueChange={value => changeActionType(selectedNode.id, value as ActionType)}
                    />
                  </SettingsField>
                ) : null}

                {selectedNode.data.type === 'database_event' ? (
                  <TriggerFields
                    settings={selectedNode.data.settings as TriggerSettings}
                    onChange={settings => updateNodeData(selectedNode.id, { settings })}
                  />
                ) : null}

                {selectedNode.data.type === 'search_records' ? (
                  <SearchFields
                    settings={selectedNode.data.settings as SearchSettings}
                    onChange={settings => updateNodeData(selectedNode.id, { settings })}
                  />
                ) : null}

                {selectedNode.data.type === 'send_email' ? (
                  <EmailFields
                    settings={selectedNode.data.settings as EmailSettings}
                    onChange={settings => updateNodeData(selectedNode.id, { settings })}
                  />
                ) : null}

                {selectedNode.data.type === 'create_record' ? (
                  <CreateRecordFields
                    settings={selectedNode.data.settings as CreateSettings}
                    onChange={settings => updateNodeData(selectedNode.id, { settings })}
                  />
                ) : null}

                {selectedNode.data.type === 'update_record' ? (
                  <UpdateRecordFields
                    settings={selectedNode.data.settings as UpdateSettings}
                    onChange={settings => updateNodeData(selectedNode.id, { settings })}
                  />
                ) : null}

                {selectedNode.data.type === 'wait' ? (
                  <WaitFields
                    settings={selectedNode.data.settings as WaitSettings}
                    onChange={settings => updateNodeData(selectedNode.id, { settings })}
                  />
                ) : null}

                {selectedNode.data.type === 'webhook' ? (
                  <WebhookFields
                    settings={selectedNode.data.settings as WebhookSettings}
                    onChange={settings => updateNodeData(selectedNode.id, { settings })}
                  />
                ) : null}
              </div>

              <div className='flex shrink-0 items-center gap-2 border-t p-3'>
                {selectedNode.data.kind === 'action' ? (
                  <Button
                    variant='outline'
                    size='sm'
                    className='text-destructive hover:text-destructive flex-1'
                    onClick={() => deleteNode(selectedNode.id)}
                  >
                    <IconPlaceholder
                      lucide='Trash2Icon'
                      tabler='IconTrash'
                      hugeicons='Delete02Icon'
                      phosphor='TrashIcon'
                      remixicon='RiDeleteBinLine'
                    />
                    Delete step
                  </Button>
                ) : null}

                <Button
                  size='sm'
                  className={selectedNode.data.kind === 'action' ? 'flex-1' : 'w-full'}
                  onClick={() => setOpenNodeId(undefined)}
                >
                  Save
                </Button>
              </div>
            </div>
          </>
        ) : null}
      </div>
    </div>
  )
}

const FlowToolbar = ({ mode, setMode }: { mode: 'select' | 'pan'; setMode: (mode: 'select' | 'pan') => void }) => {
  const { zoomIn, zoomOut, fitView } = useReactFlow()
  const { zoom } = useViewport()

  return (
    <div className='bg-card flex items-center gap-0.5 rounded-lg border p-1 shadow-xs'>
      <Button
        variant={mode === 'select' ? 'secondary' : 'ghost'}
        size='icon-sm'
        aria-label='Select tool'
        onClick={() => setMode('select')}
      >
        <IconPlaceholder
          lucide='MousePointerIcon'
          tabler='IconPointer'
          hugeicons='Cursor01Icon'
          phosphor='CursorIcon'
          remixicon='RiCursorLine'
        />
      </Button>
      <Button
        variant={mode === 'pan' ? 'secondary' : 'ghost'}
        size='icon-sm'
        aria-label='Hand tool'
        onClick={() => setMode('pan')}
      >
        <IconPlaceholder
          lucide='HandIcon'
          tabler='IconHandStop'
          hugeicons='HandGrabIcon'
          phosphor='HandIcon'
          remixicon='RiHand'
        />
      </Button>

      <div className='bg-border mx-1 h-5 w-px' />

      <Button variant='ghost' size='icon-sm' aria-label='Zoom out' disabled={zoom <= 0.5} onClick={() => zoomOut()}>
        <IconPlaceholder
          lucide='MinusIcon'
          tabler='IconMinus'
          hugeicons='MinusSignIcon'
          phosphor='MinusIcon'
          remixicon='RiSubtractLine'
        />
      </Button>
      <span className='text-muted-foreground w-10 text-center text-xs tabular-nums'>{Math.round(zoom * 100)}%</span>
      <Button variant='ghost' size='icon-sm' aria-label='Zoom in' disabled={zoom >= 2} onClick={() => zoomIn()}>
        <IconPlaceholder
          lucide='PlusIcon'
          tabler='IconPlus'
          hugeicons='PlusSignIcon'
          phosphor='PlusIcon'
          remixicon='RiAddLine'
        />
      </Button>

      <div className='bg-border mx-1 h-5 w-px' />

      <Button variant='ghost' size='icon-sm' aria-label='Fit view' onClick={() => fitView(FIT_VIEW_OPTIONS)}>
        <IconPlaceholder
          lucide='Maximize2Icon'
          tabler='IconMaximize'
          hugeicons='ArrowExpandIcon'
          phosphor='FrameCornersIcon'
          remixicon='RiFullscreenLine'
        />
      </Button>
    </div>
  )
}

function Workflow01() {
  return (
    <ReactFlowProvider>
      <WorkflowBuilder />
    </ReactFlowProvider>
  )
}

export default Workflow01
