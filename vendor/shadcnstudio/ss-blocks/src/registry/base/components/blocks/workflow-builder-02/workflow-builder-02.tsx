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
  useEdgesState,
  useNodesState,
  useReactFlow,
  useViewport
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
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
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'

type ObjectType = 'person' | 'contact' | 'company' | 'opportunity' | 'task'

const OBJECT_TYPE_ITEMS: { label: string; value: ObjectType }[] = [
  { label: 'Person', value: 'person' },
  { label: 'Contact', value: 'contact' },
  { label: 'Company', value: 'company' },
  { label: 'Opportunity', value: 'opportunity' },
  { label: 'Task', value: 'task' }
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

type ConditionOperator = 'equals' | 'not_equals' | 'contains' | 'is_empty' | 'is_not_empty'

const OPERATOR_ITEMS: { label: string; value: ConditionOperator }[] = [
  { label: 'Equals', value: 'equals' },
  { label: 'Not equals', value: 'not_equals' },
  { label: 'Contains', value: 'contains' },
  { label: 'Is empty', value: 'is_empty' },
  { label: 'Is not empty', value: 'is_not_empty' }
]

const LANGUAGE_ITEMS: { label: string; value: string }[] = [
  { label: 'JavaScript', value: 'javascript' },
  { label: 'Python', value: 'python' }
]

type FieldRow = { id: string; key: string; value: string }
type ConditionRow = { id: string; field: string; operator: ConditionOperator; value: string }

type TriggerSettings = { objectType: ObjectType; event: RecordEvent }
type SearchSettings = { objectType: ObjectType; sortDirection: 'asc' | 'desc'; limit: number }
type BranchSettings = { conditions: ConditionRow[] }
type CreateSettings = { objectType: ObjectType; fields: FieldRow[] }
type UpdateSettings = { objectType: ObjectType; record: string; fields: FieldRow[] }
type EmailSettings = { to: string; subject: string; body: string }
type CodeSettings = { language: string; source: string }

type WorkflowNodeType =
  | 'database_event'
  | 'search_records'
  | 'if_else'
  | 'create_record'
  | 'update_record'
  | 'send_email'
  | 'code'

type RunOutcome = 'success' | 'skipped'

type RunNodeData = {
  kind: 'trigger' | 'action' | 'branch'
  type: WorkflowNodeType
  kindLabel: string
  title: string
  icon: ReactNode
  outcome: RunOutcome
  settings:
    | TriggerSettings
    | SearchSettings
    | BranchSettings
    | CreateSettings
    | UpdateSettings
    | EmailSettings
    | CodeSettings
}

const RunNode = ({ data, selected }: NodeProps<Node<RunNodeData>>) => (
  <div
    className={cn(
      'bg-card relative flex w-72 items-center gap-3 rounded-xl border p-4 shadow-sm transition-colors',
      selected && 'border-primary ring-primary/20 ring-2'
    )}
  >
    {data.kind !== 'trigger' && <Handle type='target' position={Position.Top} className={handleClassName} />}

    <span className='bg-muted flex size-12 shrink-0 items-center justify-center rounded-lg'>{data.icon}</span>

    <div className='min-w-0 flex-1 leading-tight'>
      <p className='text-muted-foreground truncate text-sm'>{data.kindLabel}</p>
      <p className='truncate text-base font-medium'>{data.title}</p>
    </div>

    {data.outcome === 'success' ? (
      <span className='border-card absolute -top-2 -right-2 flex size-6 items-center justify-center rounded-full border-2 bg-emerald-500 text-white'>
        <IconPlaceholder
          lucide='CheckIcon'
          tabler='IconCheck'
          hugeicons='Tick02Icon'
          phosphor='CheckIcon'
          remixicon='RiCheckLine'
          className='size-3.5'
        />
      </span>
    ) : null}

    {data.kind === 'branch' ? (
      <>
        <Handle id='if' type='source' position={Position.Bottom} style={{ left: '30%' }} className={handleClassName} />
        <Handle
          id='else'
          type='source'
          position={Position.Bottom}
          style={{ left: '70%' }}
          className={handleClassName}
        />
      </>
    ) : (
      <Handle type='source' position={Position.Bottom} className={handleClassName} />
    )}
  </div>
)

const nodeTypes: NodeTypes = { runNode: RunNode }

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
const edgeLabelStyle = { fill: 'var(--muted-foreground)', fontSize: 14, fontWeight: 500 }
const edgeLabelBgStyle = { fill: 'var(--background)', stroke: 'var(--border)' }

const initialNodes: Node<RunNodeData>[] = [
  {
    id: 'trigger',
    type: 'runNode',
    position: { x: 0, y: 0 },
    data: {
      kind: 'trigger',
      type: 'database_event',
      kindLabel: 'Trigger',
      title: 'Person is created',
      outcome: 'success',
      settings: { objectType: 'person', event: 'created' },
      icon: (
        <IconPlaceholder
          lucide='DatabaseIcon'
          tabler='IconDatabase'
          hugeicons='DatabaseIcon'
          phosphor='DatabaseIcon'
          remixicon='RiDatabase2Line'
          className='text-primary size-6'
        />
      )
    }
  },
  {
    id: 'search',
    type: 'runNode',
    position: { x: 0, y: 170 },
    data: {
      kind: 'action',
      type: 'search_records',
      kindLabel: 'Action',
      title: 'Search Records',
      outcome: 'success',
      settings: { objectType: 'company', sortDirection: 'desc', limit: 25 },
      icon: (
        <IconPlaceholder
          lucide='SearchIcon'
          tabler='IconSearch'
          hugeicons='SearchIcon'
          phosphor='MagnifyingGlassIcon'
          remixicon='RiSearchLine'
          className='text-muted-foreground size-6'
        />
      )
    }
  },
  {
    id: 'branch',
    type: 'runNode',
    position: { x: 0, y: 340 },
    data: {
      kind: 'branch',
      type: 'if_else',
      kindLabel: 'Action',
      title: 'If/Else',
      outcome: 'success',
      settings: { conditions: [{ id: 'condition-1', field: 'company', operator: 'is_not_empty', value: '' }] },
      icon: (
        <IconPlaceholder
          lucide='GitBranchIcon'
          tabler='IconGitBranch'
          hugeicons='GitBranchIcon'
          phosphor='GitBranchIcon'
          remixicon='RiGitBranchLine'
          className='text-muted-foreground size-6'
        />
      )
    }
  },
  {
    id: 'create-record',
    type: 'runNode',
    position: { x: -190, y: 520 },
    data: {
      kind: 'action',
      type: 'create_record',
      kindLabel: 'Action',
      title: 'Create Record',
      outcome: 'success',
      settings: { objectType: 'company', fields: [{ id: 'field-1', key: 'Name', value: '{{person.company}}' }] },
      icon: (
        <IconPlaceholder
          lucide='PlusIcon'
          tabler='IconPlus'
          hugeicons='PlusSignIcon'
          phosphor='PlusIcon'
          remixicon='RiAddLine'
          className='text-muted-foreground size-6'
        />
      )
    }
  },
  {
    id: 'send-email',
    type: 'runNode',
    position: { x: -190, y: 690 },
    data: {
      kind: 'action',
      type: 'send_email',
      kindLabel: 'Action',
      title: 'Send Email',
      outcome: 'success',
      settings: {
        to: '',
        subject: 'New company created',
        body: 'A new company record was created from an incoming person.'
      },
      icon: (
        <IconPlaceholder
          lucide='SendIcon'
          tabler='IconSend'
          hugeicons='SentIcon'
          phosphor='PaperPlaneTiltIcon'
          remixicon='RiSendPlaneLine'
          className='text-muted-foreground size-6'
        />
      )
    }
  },
  {
    id: 'update-record',
    type: 'runNode',
    position: { x: 190, y: 520 },
    data: {
      kind: 'action',
      type: 'update_record',
      kindLabel: 'Action',
      title: 'Update Record',
      outcome: 'skipped',
      settings: {
        objectType: 'company',
        record: '{{search.result.id}}',
        fields: [{ id: 'field-1', key: 'Last Contacted', value: '{{now}}' }]
      },
      icon: (
        <IconPlaceholder
          lucide='PencilIcon'
          tabler='IconPencil'
          hugeicons='Edit03Icon'
          phosphor='PencilIcon'
          remixicon='RiPencilLine'
          className='text-muted-foreground size-6'
        />
      )
    }
  },
  {
    id: 'code',
    type: 'runNode',
    position: { x: 190, y: 690 },
    data: {
      kind: 'action',
      type: 'code',
      kindLabel: 'Action',
      title: 'Code',
      outcome: 'skipped',
      settings: {
        language: 'javascript',
        source: '// Runs when the company already exists\nconsole.log("Company matched, skipping creation")'
      },
      icon: (
        <IconPlaceholder
          lucide='CodeIcon'
          tabler='IconCode'
          hugeicons='CodeIcon'
          phosphor='CodeSimpleIcon'
          remixicon='RiCodeLine'
          className='text-muted-foreground size-6'
        />
      )
    }
  }
]

const initialEdges: Edge[] = [
  { id: 'trigger->search', source: 'trigger', target: 'search', markerEnd: edgeMarker },
  { id: 'search->branch', source: 'search', target: 'branch', markerEnd: edgeMarker },
  {
    id: 'branch->create-record',
    source: 'branch',
    target: 'create-record',
    sourceHandle: 'if',
    label: 'if',
    markerEnd: edgeMarker,
    labelStyle: edgeLabelStyle,
    labelBgStyle: edgeLabelBgStyle,
    labelBgPadding: [8, 4],
    labelBgBorderRadius: 4
  },
  { id: 'create-record->send-email', source: 'create-record', target: 'send-email', markerEnd: edgeMarker },
  {
    id: 'branch->update-record',
    source: 'branch',
    target: 'update-record',
    sourceHandle: 'else',
    label: 'else',
    markerEnd: edgeMarker,
    labelStyle: edgeLabelStyle,
    labelBgStyle: edgeLabelBgStyle,
    labelBgPadding: [8, 4],
    labelBgBorderRadius: 4
  },
  {
    id: 'update-record->code',
    source: 'update-record',
    target: 'code',
    markerEnd: edgeMarker
  }
]

type ActionType = 'search_records' | 'send_email' | 'create_record' | 'update_record' | 'code'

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
        remixicon='RiSendPlaneLine'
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
    type: 'code',
    label: 'Code',
    icon: (
      <IconPlaceholder
        lucide='CodeIcon'
        tabler='IconCode'
        hugeicons='CodeIcon'
        phosphor='CodeSimpleIcon'
        remixicon='RiCodeLine'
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

const BRANCH_ICON = (
  <IconPlaceholder
    lucide='GitBranchIcon'
    tabler='IconGitBranch'
    hugeicons='GitBranchIcon'
    phosphor='GitBranchIcon'
    remixicon='RiGitBranchLine'
    className='text-muted-foreground size-4'
  />
)

const defaultSettingsFor = (
  type: ActionType
): SearchSettings | EmailSettings | CreateSettings | UpdateSettings | CodeSettings => {
  switch (type) {
    case 'search_records':
      return { objectType: 'contact', sortDirection: 'desc', limit: 50 }
    case 'send_email':
      return { to: '', subject: '', body: '' }
    case 'create_record':
      return { objectType: 'contact', fields: [] }
    case 'update_record':
      return { objectType: 'contact', record: '', fields: [] }
    case 'code':
      return { language: 'javascript', source: '' }
  }
}

const DetailRow = ({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) => (
  <div className='flex items-start gap-2.5'>
    <span className='text-muted-foreground mt-0.5 flex size-4 shrink-0 items-center justify-center'>{icon}</span>
    <div className='min-w-0 flex-1'>
      <p className='text-muted-foreground text-sm'>{label}</p>
      <div className='mt-0.5 text-sm'>{children}</div>
    </div>
  </div>
)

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
  <Select items={items} value={value} onValueChange={next => next && onValueChange(next)}>
    <SelectTrigger id={id} className='w-full'>
      <SelectValue />
    </SelectTrigger>
    <SelectContent alignItemWithTrigger={false}>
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

const ConditionRows = ({
  conditions,
  onChange
}: {
  conditions: ConditionRow[]
  onChange: (conditions: ConditionRow[]) => void
}) => (
  <div className='grid gap-3'>
    {conditions.map((condition, index) => (
      <div key={condition.id} className='grid gap-2 rounded-md border p-2.5'>
        <div className='flex items-center justify-between'>
          <span className='text-xs font-medium'>{index === 0 ? 'Where' : 'And'}</span>
          <Button
            variant='ghost'
            size='icon-sm'
            aria-label={`Remove condition ${index + 1}`}
            className='text-muted-foreground hover:text-destructive -mr-1 size-6'
            onClick={() => onChange(conditions.filter(item => item.id !== condition.id))}
          >
            <IconPlaceholder
              lucide='Trash2Icon'
              tabler='IconTrash'
              hugeicons='Delete02Icon'
              phosphor='TrashIcon'
              remixicon='RiDeleteBinLine'
              className='size-3.5'
            />
          </Button>
        </div>

        <Input
          placeholder='Field name'
          value={condition.field}
          onChange={event =>
            onChange(conditions.map(item => (item.id === condition.id ? { ...item, field: event.target.value } : item)))
          }
        />

        <SettingsSelect
          id={`condition-operator-${condition.id}`}
          items={OPERATOR_ITEMS}
          value={condition.operator}
          onValueChange={value =>
            onChange(
              conditions.map(item =>
                item.id === condition.id ? { ...item, operator: value as ConditionOperator } : item
              )
            )
          }
        />

        {condition.operator !== 'is_empty' && condition.operator !== 'is_not_empty' ? (
          <Input
            placeholder='Enter value'
            value={condition.value}
            onChange={event =>
              onChange(
                conditions.map(item => (item.id === condition.id ? { ...item, value: event.target.value } : item))
              )
            }
          />
        ) : null}
      </div>
    ))}

    <Button
      variant='outline'
      size='sm'
      className='justify-start'
      onClick={() =>
        onChange([
          ...conditions,
          { id: `condition-${crypto.randomUUID().slice(0, 8)}`, field: '', operator: 'equals', value: '' }
        ])
      }
    >
      <IconPlaceholder
        lucide='PlusIcon'
        tabler='IconPlus'
        hugeicons='PlusSignIcon'
        phosphor='PlusIcon'
        remixicon='RiAddLine'
      />
      Add filter rule
    </Button>
  </div>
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

const BranchFields = ({
  settings,
  onChange
}: {
  settings: BranchSettings
  onChange: (settings: BranchSettings) => void
}) => (
  <div className='grid gap-2'>
    <p className='text-muted-foreground text-xs'>Conditions</p>
    <ConditionRows conditions={settings.conditions} onChange={conditions => onChange({ conditions })} />
    <p className='text-muted-foreground text-xs leading-relaxed'>
      Steps attached to the <span className='text-foreground font-medium'>if</span> handle run when these conditions
      match; those on <span className='text-foreground font-medium'>else</span> run when they do not.
    </p>
  </div>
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

const CodeFields = ({ settings, onChange }: { settings: CodeSettings; onChange: (settings: CodeSettings) => void }) => (
  <>
    <SettingsField label='Language' htmlFor='code-language'>
      <SettingsSelect
        id='code-language'
        items={LANGUAGE_ITEMS}
        value={settings.language}
        onValueChange={value => onChange({ ...settings, language: value })}
      />
    </SettingsField>

    <SettingsField label='Code' htmlFor='code-source'>
      <Textarea
        id='code-source'
        rows={8}
        className='font-mono text-xs'
        value={settings.source}
        onChange={event => onChange({ ...settings, source: event.target.value })}
      />
    </SettingsField>
  </>
)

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

function Workflow02() {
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

  const updateNodeData = (id: string, patch: Partial<RunNodeData>) =>
    setNodes(current => current.map(node => (node.id === id ? { ...node, data: { ...node.data, ...patch } } : node)))

  const isValidConnection = (connection: Connection | Edge) =>
    connection.source !== connection.target &&
    !edges.some(
      edge =>
        edge.source === connection.source &&
        edge.target === connection.target &&
        edge.sourceHandle === connection.sourceHandle
    )

  const onConnect = (connection: Connection) =>
    setEdges(current =>
      addEdge(
        {
          ...connection,
          markerEnd: edgeMarker,
          ...(connection.sourceHandle === 'if' || connection.sourceHandle === 'else'
            ? {
                label: connection.sourceHandle,
                labelStyle: edgeLabelStyle,
                labelBgStyle: edgeLabelBgStyle,
                labelBgPadding: [8, 4] as [number, number],
                labelBgBorderRadius: 4
              }
            : {})
        },
        current
      )
    )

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

  /**
   * A branch node still counts as an attach point until BOTH its `if` and `else` handles have an
   * outgoing edge - otherwise a single unlabeled edge off a branch node would silently claim
   * whichever handle the library defaults to, and the other branch could never be auto-attached to.
   *
   * Open branch handles are prioritized over plain leaves further down the tree: a leaf sitting
   * lower on the canvas has a bigger y than an unfilled `else` above it, so a pure "greatest y wins"
   * comparison would keep skipping the open branch and extend the other side of the tree instead.
   */
  const getChainTail = (): { node: Node<RunNodeData>; handle?: 'if' | 'else' } => {
    const candidates: { node: Node<RunNodeData>; handle?: 'if' | 'else' }[] = []

    nodes.forEach(node => {
      if (node.data.kind === 'branch') {
        const hasIf = edges.some(edge => edge.source === node.id && edge.sourceHandle === 'if')
        const hasElse = edges.some(edge => edge.source === node.id && edge.sourceHandle === 'else')

        if (!hasIf) candidates.push({ node, handle: 'if' })
        if (!hasElse) candidates.push({ node, handle: 'else' })

        return
      }

      if (!edges.some(edge => edge.source === node.id)) candidates.push({ node })
    })

    const openBranches = candidates.filter(candidate => candidate.handle)
    const pool = openBranches.length > 0 ? openBranches : candidates

    return pool.reduce(
      (last, candidate) => (candidate.node.position.y > last.node.position.y ? candidate : last),
      pool[0] ?? { node: nodes[0] }
    )
  }

  const changeActionType = (id: string, type: ActionType) => {
    const library = ACTION_LIBRARY.find(item => item.type === type)

    if (!library) return

    updateNodeData(id, { type, title: library.label, icon: library.icon, settings: defaultSettingsFor(type) })
  }

  const branchEdge = (source: string, target: string, handle?: 'if' | 'else') => ({
    id: `${source}->${target}`,
    source,
    target,
    markerEnd: edgeMarker,
    ...(handle
      ? {
          sourceHandle: handle,
          label: handle,
          labelStyle: edgeLabelStyle,
          labelBgStyle: edgeLabelBgStyle,
          labelBgPadding: [8, 4] as [number, number],
          labelBgBorderRadius: 4
        }
      : {})
  })

  const addNode = (type: ActionType, overrides?: { title: string; icon: ReactNode }) => {
    const library = ACTION_LIBRARY.find(item => item.type === type)

    if (!library) return

    const { node: lastNode, handle } = getChainTail()
    const id = `node-${crypto.randomUUID().slice(0, 8)}`
    const xOffset = handle === 'if' ? -190 : handle === 'else' ? 190 : 0

    const newNode: Node<RunNodeData> = {
      id,
      type: 'runNode',
      position: { x: lastNode.position.x + xOffset, y: lastNode.position.y + 170 },
      data: {
        kind: 'action',
        type,
        kindLabel: 'Action',
        title: overrides?.title ?? library.label,
        outcome: 'skipped',
        icon: overrides?.icon ?? library.icon,
        settings: defaultSettingsFor(type)
      }
    }

    setNodes(current => [...current, newNode])
    setEdges(current => [...current, branchEdge(lastNode.id, id, handle)])
    setOpenNodeId(id)
  }

  const addBranchNode = () => {
    const { node: lastNode, handle } = getChainTail()
    const id = `node-${crypto.randomUUID().slice(0, 8)}`
    const xOffset = handle === 'if' ? -190 : handle === 'else' ? 190 : 0

    const newNode: Node<RunNodeData> = {
      id,
      type: 'runNode',
      position: { x: lastNode.position.x + xOffset, y: lastNode.position.y + 170 },
      data: {
        kind: 'branch',
        type: 'if_else',
        kindLabel: 'Action',
        title: 'If/Else',
        outcome: 'skipped',
        icon: BRANCH_ICON,
        settings: {
          conditions: [{ id: `condition-${crypto.randomUUID().slice(0, 8)}`, field: '', operator: 'equals', value: '' }]
        }
      }
    }

    setNodes(current => [...current, newNode])
    setEdges(current => [...current, branchEdge(lastNode.id, id, handle)])
    setOpenNodeId(id)
  }

  return (
    <div className='bg-card flex h-full w-full flex-col overflow-hidden rounded-xl border'>
      <div className='flex shrink-0 flex-col gap-3 border-b px-4 py-3 lg:flex-row lg:items-center'>
        <div className='min-w-0 flex-1'>
          <div className='flex flex-wrap items-center gap-2'>
            <p className='truncate text-sm font-semibold'>Create company when adding a new person</p>
            <Badge className='bg-emerald-600/10 text-emerald-600 dark:text-emerald-400'>Completed</Badge>
            <TooltipProvider delay={0}>
              <Tooltip>
                <TooltipTrigger
                  render={
                    <Badge className='gap-1 bg-violet-600/10 text-violet-600 dark:text-violet-400'>
                      <IconPlaceholder
                        lucide='SparklesIcon'
                        tabler='IconSparkles'
                        hugeicons='TestTubeIcon'
                        phosphor='SparkleIcon'
                        remixicon='RiSparkling2Line'
                        className='size-3'
                      />
                      Simulated
                    </Badge>
                  }
                />
                <TooltipContent className='max-w-64'>
                  This run was recorded from seeded data - no record was created and no email was sent.
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        </div>

        <div className='flex shrink-0 flex-wrap items-center gap-2'>
          <DropdownMenu>
            <DropdownMenuTrigger render={<Button size='sm' />}>
              <IconPlaceholder
                lucide='PlusIcon'
                tabler='IconPlus'
                hugeicons='PlusSignIcon'
                phosphor='PlusIcon'
                remixicon='RiAddLine'
              />
              Add a Node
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
                <DropdownMenuItem onClick={addBranchNode}>
                  {BRANCH_ICON}
                  If/Else
                </DropdownMenuItem>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button variant='outline' size='sm'>
            <IconPlaceholder
              lucide='WorkflowIcon'
              tabler='IconSubtask'
              hugeicons='HierarchySquare01Icon'
              phosphor='TreeViewIcon'
              remixicon='RiNodeTree'
            />
            See Workflow
          </Button>
          <Button variant='outline' size='sm'>
            <IconPlaceholder
              lucide='HistoryIcon'
              tabler='IconHistory'
              hugeicons='Clock02Icon'
              phosphor='ClockCounterClockwiseIcon'
              remixicon='RiHistoryLine'
            />
            See Version
          </Button>
        </div>
      </div>

      <div className='flex min-h-0 flex-1 flex-col lg:flex-row'>
        <div className='shrink-0 overflow-y-auto border-b p-4 lg:w-80 lg:border-r lg:border-b-0'>
          <Accordion multiple defaultValue={['general', 'system']} className='space-y-4'>
            <AccordionItem value='general' className='border-0'>
              <AccordionTrigger className='py-0 text-sm font-semibold'>General</AccordionTrigger>
              <AccordionContent className='pt-3'>
                <div className='space-y-3'>
                  <DetailRow
                    label='Status'
                    icon={
                      <IconPlaceholder
                        lucide='CircleDotIcon'
                        tabler='IconCircleDot'
                        hugeicons='RadioButtonIcon'
                        phosphor='RadioButtonIcon'
                        remixicon='RiRecordCircleLine'
                        className='size-4'
                      />
                    }
                  >
                    <Badge className='bg-emerald-600/10 text-emerald-600 dark:text-emerald-400'>Completed</Badge>
                  </DetailRow>

                  <DetailRow
                    label='Workflow'
                    icon={
                      <IconPlaceholder
                        lucide='WorkflowIcon'
                        tabler='IconSubtask'
                        hugeicons='HierarchySquare01Icon'
                        phosphor='TreeViewIcon'
                        remixicon='RiNodeTree'
                        className='size-4'
                      />
                    }
                  >
                    Create company when adding a new person
                  </DetailRow>

                  <DetailRow
                    label='Version'
                    icon={
                      <IconPlaceholder
                        lucide='HistoryIcon'
                        tabler='IconHistory'
                        hugeicons='Clock02Icon'
                        phosphor='ClockCounterClockwiseIcon'
                        remixicon='RiHistoryLine'
                        className='size-4'
                      />
                    }
                  >
                    v3
                  </DetailRow>

                  <DetailRow
                    label='Started at'
                    icon={
                      <IconPlaceholder
                        lucide='PlayIcon'
                        tabler='IconPlayerPlay'
                        hugeicons='PlayIcon'
                        phosphor='PlayIcon'
                        remixicon='RiPlayLine'
                        className='size-4'
                      />
                    }
                  >
                    Sep 15, 2026
                  </DetailRow>

                  <DetailRow
                    label='Ended at'
                    icon={
                      <IconPlaceholder
                        lucide='CircleCheckIcon'
                        tabler='IconCircleCheck'
                        hugeicons='CheckmarkCircle02Icon'
                        phosphor='CheckCircleIcon'
                        remixicon='RiCheckboxCircleLine'
                        className='size-4'
                      />
                    }
                  >
                    Sep 15, 2026
                  </DetailRow>
                </div>
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value='system' className='border-0'>
              <AccordionTrigger className='py-0 text-sm font-semibold'>System</AccordionTrigger>
              <AccordionContent className='pt-3'>
                <div className='space-y-3'>
                  <DetailRow
                    label='Creation date'
                    icon={
                      <IconPlaceholder
                        lucide='CalendarIcon'
                        tabler='IconCalendar'
                        hugeicons='Calendar04Icon'
                        phosphor='CalendarBlankIcon'
                        remixicon='RiCalendarLine'
                        className='size-4'
                      />
                    }
                  >
                    Sep 15, 2026
                  </DetailRow>

                  <DetailRow
                    label='Executed by'
                    icon={
                      <IconPlaceholder
                        lucide='UserIcon'
                        tabler='IconUser'
                        hugeicons='User02Icon'
                        phosphor='UserIcon'
                        remixicon='RiUserLine'
                        className='size-4'
                      />
                    }
                  >
                    <span className='flex items-center gap-2'>
                      <span className='bg-muted flex size-6 shrink-0 items-center justify-center rounded-full text-[10px] font-medium'>
                        JC
                      </span>
                      Jamie Chen
                    </span>
                  </DetailRow>
                </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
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
            <Panel position='top-left'>
              <Badge className='bg-emerald-600/10 text-emerald-600 shadow-xs dark:text-emerald-400'>Completed</Badge>
            </Panel>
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

              <div className='bg-card absolute inset-y-0 right-0 z-20 flex w-[min(22rem,90vw)] flex-col border-l shadow-lg'>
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

                  {selectedNode.data.type === 'if_else' ? (
                    <BranchFields
                      settings={selectedNode.data.settings as BranchSettings}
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

                  {selectedNode.data.type === 'send_email' ? (
                    <EmailFields
                      settings={selectedNode.data.settings as EmailSettings}
                      onChange={settings => updateNodeData(selectedNode.id, { settings })}
                    />
                  ) : null}

                  {selectedNode.data.type === 'code' ? (
                    <CodeFields
                      settings={selectedNode.data.settings as CodeSettings}
                      onChange={settings => updateNodeData(selectedNode.id, { settings })}
                    />
                  ) : null}
                </div>

                <div className='flex shrink-0 items-center gap-2 border-t p-3'>
                  {selectedNode.data.kind !== 'trigger' ? (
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
                    className={selectedNode.data.kind !== 'trigger' ? 'flex-1' : 'w-full'}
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
    </div>
  )
}

export default Workflow02
