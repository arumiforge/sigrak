'use client'

import { useRef, useState } from 'react'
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
  MiniMap,
  NodeToolbar,
  Panel,
  Position,
  ReactFlow,
  ReactFlowProvider,
  useEdgesState,
  useNodesState,
  useReactFlow,
  useUpdateNodeInternals,
  useViewport
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator
} from '@/components/ui/breadcrumb'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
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

type ConditionOperator = 'equals' | 'not_equals' | 'contains' | 'is_empty' | 'is_not_empty'

const OPERATOR_ITEMS: { label: string; value: ConditionOperator }[] = [
  { label: 'Equals', value: 'equals' },
  { label: 'Not equals', value: 'not_equals' },
  { label: 'Contains', value: 'contains' },
  { label: 'Is empty', value: 'is_empty' },
  { label: 'Is not empty', value: 'is_not_empty' }
]

type FieldRow = { id: string; key: string; value: string }
type ConditionRow = { id: string; field: string; operator: ConditionOperator; value: string }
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
type BranchSettings = { conditions: ConditionRow[] }

type WorkflowNodeType =
  | 'database_event'
  | 'search_records'
  | 'send_email'
  | 'create_record'
  | 'update_record'
  | 'wait'
  | 'webhook'
  | 'if_else'

type NodeStatus = 'idle' | 'success' | 'failed' | 'skipped'
type BranchHandle = 'yes' | 'no'

type NodeMeta = {
  id: string
  category: 'Trigger' | 'Action' | 'Branch'
  detail: string
  ownerId: string
  status: NodeStatus
  lastRun?: { duration: string; runId: string }
}

type NodeActions = {
  onAddConnected: (handle?: BranchHandle) => void
  onView: () => void
  onEdit: () => void
  onDuplicate: () => void
  onDelete: () => void
}

type WorkflowNodeData = {
  kind: 'trigger' | 'action' | 'branch'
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
    | BranchSettings
  meta: NodeMeta

  // Injected per-render by the parent - not persisted, mirrors how `icon` is already stored as a live ReactNode.
  actions?: NodeActions
}

const AVATAR_CDN = 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar'

const OWNERS = [
  { id: 'owner-ines', name: 'Ines Marchetti', avatar: `${AVATAR_CDN}-84.png` },
  { id: 'owner-jamie', name: 'Jamie Chen', avatar: `${AVATAR_CDN}-89.png` },
  { id: 'owner-luca', name: 'Luca Rossi', avatar: `${AVATAR_CDN}-87.png` },
  { id: 'owner-priya', name: 'Priya Nair', avatar: `${AVATAR_CDN}-88.png` }
]

const CURRENT_USER_AVATAR = `${AVATAR_CDN}-85.png`

const OWNER_ITEMS = OWNERS.map(owner => ({ label: owner.name, value: owner.id }))

const CATEGORY_ITEMS: { label: string; value: 'Action' | 'Branch' }[] = [
  { label: 'Action', value: 'Action' },
  { label: 'Branch', value: 'Branch' }
]

const ownerInitials = (name: string) => name.split(/\s/).reduce((response, word) => (response += word.slice(0, 1)), '')

const STATUS_META: Record<NodeStatus, { label: string; className: string; icon: ReactNode }> = {
  idle: {
    label: 'Idle',
    className: 'bg-muted text-muted-foreground',
    icon: (
      <IconPlaceholder
        lucide='ClockIcon'
        tabler='IconClock'
        hugeicons='Clock02Icon'
        phosphor='ClockIcon'
        remixicon='RiTimeLine'
        className='size-3'
      />
    )
  },
  success: {
    label: 'Success',
    className: 'bg-emerald-600/15 text-emerald-600 dark:text-emerald-400',
    icon: (
      <IconPlaceholder
        lucide='CircleCheckIcon'
        tabler='IconCircleCheck'
        hugeicons='CheckmarkCircle02Icon'
        phosphor='CheckCircleIcon'
        remixicon='RiCheckboxCircleLine'
        className='size-3'
      />
    )
  },
  failed: {
    label: 'Failed',
    className: 'bg-destructive/15 text-destructive',
    icon: (
      <IconPlaceholder
        lucide='CircleXIcon'
        tabler='IconCircleX'
        hugeicons='Cancel01Icon'
        phosphor='XCircleIcon'
        remixicon='RiCloseCircleLine'
        className='size-3'
      />
    )
  },
  skipped: {
    label: 'Skipped',
    className: 'bg-muted text-muted-foreground',
    icon: (
      <IconPlaceholder
        lucide='CircleMinusIcon'
        tabler='IconCircleMinus'
        hugeicons='MinusSignCircleIcon'
        phosphor='MinusCircleIcon'
        remixicon='RiIndeterminateCircleLine'
        className='size-3'
      />
    )
  }
}

const StatusBadge = ({ status }: { status: NodeStatus }) => (
  <Badge className={cn('gap-1 pl-1.5', STATUS_META[status].className)}>
    {STATUS_META[status].icon}
    {STATUS_META[status].label}
  </Badge>
)

const handleClassName = '!size-1 !rounded-full !border-2 !border-foreground/50 !bg-foreground/50 transition-colors'

const edgeMarker = { type: MarkerType.ArrowClosed, width: 16, height: 16, color: 'var(--muted-foreground)' }
const branchLabelStyle = { fill: 'var(--muted-foreground)', fontSize: 12, fontWeight: 500 }
const branchLabelBgStyle = { fill: 'var(--background)', stroke: 'var(--border)' }

type ToolbarAction = {
  id: string
  label: string

  // IconPlaceholder's icon-name props must be string literals at their JSX call site - the
  // registry install step statically scans for them, and a dynamic reference (e.g. spreading
  // strings from this object into IconPlaceholder props elsewhere) breaks that scan with
  // "Expected the module specifier to be a string literal". Store a pre-built element instead.
  icon: ReactNode
  isDestructive?: boolean
  handler: (actions: NodeActions | undefined) => void
}

const TOOLBAR_ACTIONS: ToolbarAction[] = [
  {
    id: 'add',
    label: 'Add connected step',
    icon: (
      <IconPlaceholder
        lucide='PlusIcon'
        tabler='IconPlus'
        hugeicons='PlusSignIcon'
        phosphor='PlusIcon'
        remixicon='RiAddLine'
      />
    ),
    handler: actions => actions?.onAddConnected()
  },
  {
    id: 'view',
    label: 'View step',
    icon: (
      <IconPlaceholder
        lucide='EyeIcon'
        tabler='IconEye'
        hugeicons='ViewIcon'
        phosphor='EyeIcon'
        remixicon='RiEyeLine'
      />
    ),
    handler: actions => actions?.onView()
  },
  {
    id: 'edit',
    label: 'Edit step',
    icon: (
      <IconPlaceholder
        lucide='PencilIcon'
        tabler='IconPencil'
        hugeicons='Edit03Icon'
        phosphor='PencilIcon'
        remixicon='RiPencilLine'
      />
    ),
    handler: actions => actions?.onEdit()
  },
  {
    id: 'duplicate',
    label: 'Duplicate step',
    icon: (
      <IconPlaceholder
        lucide='CopyIcon'
        tabler='IconCopy'
        hugeicons='CopyIcon'
        phosphor='CopyIcon'
        remixicon='RiFileCopyLine'
      />
    ),
    handler: actions => actions?.onDuplicate()
  },
  {
    id: 'delete',
    label: 'Delete step',
    icon: (
      <IconPlaceholder
        lucide='Trash2Icon'
        tabler='IconTrash'
        hugeicons='Delete02Icon'
        phosphor='TrashIcon'
        remixicon='RiDeleteBinLine'
      />
    ),
    isDestructive: true,
    handler: actions => actions?.onDelete()
  }
]

const ToolbarButton = ({ action, nodeActions }: { action: ToolbarAction; nodeActions: NodeActions | undefined }) => (
  <Button
    variant='ghost'
    size='icon-sm'
    aria-label={action.label}
    className={action.isDestructive ? 'hover:text-destructive' : undefined}
    onClick={event => {
      event.stopPropagation()
      action.handler(nodeActions)
    }}
  >
    {action.icon}
  </Button>
)

const KIND_TILE_CLASSNAME: Record<WorkflowNodeData['kind'], string> = {
  trigger: 'bg-primary/10',
  branch: 'bg-violet-600/10 dark:bg-violet-400/10',
  action: 'bg-muted'
}

const WorkflowNode = ({ data, selected }: NodeProps<Node<WorkflowNodeData>>) => {
  const [isHovered, setIsHovered] = useState(false)
  const hideTimeoutRef = useRef<ReturnType<typeof setTimeout>>(undefined)
  const owner = OWNERS.find(item => item.id === data.meta.ownerId)

  const showToolbar = () => {
    clearTimeout(hideTimeoutRef.current)
    setIsHovered(true)
  }

  const hideToolbarWithDelay = () => {
    hideTimeoutRef.current = setTimeout(() => setIsHovered(false), 300)
  }

  return (
    <div className='relative flex w-72 flex-col' onMouseEnter={showToolbar} onMouseLeave={hideToolbarWithDelay}>
      <NodeToolbar
        isVisible={selected || isHovered}
        position={Position.Top}
        className='mb-1'
        onMouseEnter={showToolbar}
        onMouseLeave={hideToolbarWithDelay}
      >
        <div className='bg-card flex items-center gap-0.5 rounded-lg border p-1 shadow-xs'>
          {TOOLBAR_ACTIONS.map(action => (
            <ToolbarButton key={action.id} action={action} nodeActions={data.actions} />
          ))}
        </div>
      </NodeToolbar>

      {data.kind !== 'trigger' && <Handle type='target' position={Position.Top} className={handleClassName} />}

      <div
        className={cn(
          'bg-card flex flex-col overflow-hidden rounded-xl border shadow-sm transition-colors',
          selected && 'border-primary ring-primary/20 ring-2'
        )}
      >
        <div className='flex items-center gap-3 p-3'>
          <span
            className={cn(
              'flex size-10 shrink-0 items-center justify-center rounded-lg',
              KIND_TILE_CLASSNAME[data.kind]
            )}
          >
            {data.icon}
          </span>
          <div className='min-w-0 flex-1 leading-tight'>
            <p className='truncate text-sm font-medium'>{data.title}</p>
            <p className='text-muted-foreground truncate text-xs'>{data.meta.detail || data.meta.category}</p>
          </div>
        </div>

        <div className='bg-muted/40 flex items-center justify-between gap-2 border-t px-3 py-2'>
          <div className='flex items-center gap-1.5'>
            <Avatar size='sm'>
              {owner ? <AvatarImage src={owner.avatar} alt={owner.name} /> : null}
              <AvatarFallback>{owner ? ownerInitials(owner.name) : '—'}</AvatarFallback>
            </Avatar>
            <span className='text-muted-foreground text-xs'>{data.meta.lastRun?.duration ?? 'Not run'}</span>
          </div>
          <StatusBadge status={data.meta.status} />
        </div>
      </div>

      {data.kind === 'branch' ? (
        <>
          <Handle
            id='yes'
            type='source'
            position={Position.Bottom}
            style={{ left: '30%' }}
            className={handleClassName}
          />
          <Handle
            id='no'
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
}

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

const defaultMeta = (category: NodeMeta['category'], overrides?: Partial<NodeMeta>): NodeMeta => ({
  id: 'step_0',
  category,
  detail: '',
  ownerId: OWNERS[0].id,
  status: 'idle',
  ...overrides
})

const initialNodes: Node<WorkflowNodeData>[] = [
  {
    id: 'trigger',
    type: 'workflowNode',
    position: { x: 0, y: 0 },
    data: {
      kind: 'trigger',
      type: 'database_event',
      title: 'Ticket created',
      icon: (
        <IconPlaceholder
          lucide='HeadsetIcon'
          tabler='IconHeadset'
          hugeicons='HeadsetIcon'
          phosphor='HeadsetIcon'
          remixicon='RiHeadphoneLine'
          className='text-primary size-5'
        />
      ),
      settings: { objectType: 'task', event: 'created' },
      meta: defaultMeta('Trigger', {
        id: 'step_1',
        detail: 'Webhook: ticket.created',
        status: 'success',
        lastRun: { duration: '0.2s', runId: 'run_1a2b3c' }
      })
    }
  },
  {
    id: 'branch',
    type: 'workflowNode',
    position: { x: 0, y: 190 },
    data: {
      kind: 'branch',
      type: 'if_else',
      title: 'Priority is Urgent',
      icon: (
        <IconPlaceholder
          lucide='GitBranchIcon'
          tabler='IconGitBranch'
          hugeicons='GitBranchIcon'
          phosphor='GitBranchIcon'
          remixicon='RiGitBranchLine'
          className='size-5 text-violet-600 dark:text-violet-400'
        />
      ),
      settings: { conditions: [{ id: 'condition-1', field: 'priority', operator: 'equals', value: 'urgent' }] },
      meta: defaultMeta('Branch', {
        id: 'step_2',
        detail: 'priority = urgent',
        status: 'success',
        lastRun: { duration: '0.1s', runId: 'run_4d5e6f' }
      })
    }
  },
  {
    id: 'lookup-customer',
    type: 'workflowNode',
    position: { x: -190, y: 380 },
    data: {
      kind: 'action',
      type: 'search_records',
      title: 'Look up customer',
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
      settings: { objectType: 'task', sortDirection: 'desc', limit: 1 },
      meta: defaultMeta('Action', {
        id: 'step_3',
        detail: 'Zendesk lookup',
        ownerId: OWNERS[1].id,
        status: 'failed',
        lastRun: { duration: '8.0s', runId: 'run_7g8h9i' }
      })
    }
  },
  {
    id: 'create-incident',
    type: 'workflowNode',
    position: { x: -190, y: 570 },
    data: {
      kind: 'action',
      type: 'create_record',
      title: 'Create incident',
      icon: (
        <IconPlaceholder
          lucide='TriangleAlertIcon'
          tabler='IconAlertTriangle'
          hugeicons='Alert02Icon'
          phosphor='WarningIcon'
          remixicon='RiAlertLine'
          className='text-muted-foreground size-5'
        />
      ),
      settings: { objectType: 'task', fields: [{ id: 'field-1', key: 'Team', value: 'ENG on-call' }] },
      meta: defaultMeta('Action', { id: 'step_4', detail: 'PagerDuty: ENG on-call', ownerId: OWNERS[1].id })
    }
  },
  {
    id: 'auto-reply',
    type: 'workflowNode',
    position: { x: 190, y: 380 },
    data: {
      kind: 'action',
      type: 'send_email',
      title: 'Auto-reply to customer',
      icon: (
        <IconPlaceholder
          lucide='MailIcon'
          tabler='IconMail'
          hugeicons='MailIcon'
          phosphor='EnvelopeIcon'
          remixicon='RiMailLine'
          className='text-muted-foreground size-5'
        />
      ),
      settings: {
        to: 'customer',
        subject: 'We received your ticket',
        body: 'Thanks for reaching out - our team will respond within 24 hours.'
      },
      meta: defaultMeta('Action', {
        id: 'step_5',
        detail: 'Zendesk: canned response',
        ownerId: OWNERS[2].id,
        status: 'skipped'
      })
    }
  }
]

const initialEdges: Edge[] = [
  { id: 'trigger->branch', source: 'trigger', target: 'branch', markerEnd: edgeMarker },
  {
    id: 'branch->lookup-customer',
    source: 'branch',
    target: 'lookup-customer',
    sourceHandle: 'yes',
    label: 'Yes',
    markerEnd: edgeMarker,
    labelStyle: branchLabelStyle,
    labelBgStyle: branchLabelBgStyle,
    labelBgPadding: [6, 3],
    labelBgBorderRadius: 4
  },
  {
    id: 'lookup-customer->create-incident',
    source: 'lookup-customer',
    target: 'create-incident',
    markerEnd: edgeMarker
  },
  {
    id: 'branch->auto-reply',
    source: 'branch',
    target: 'auto-reply',
    sourceHandle: 'no',
    label: 'No',
    markerEnd: edgeMarker,
    labelStyle: branchLabelStyle,
    labelBgStyle: branchLabelBgStyle,
    labelBgPadding: [6, 3],
    labelBgBorderRadius: 4
  }
]

type ActionType = 'search_records' | 'send_email' | 'create_record' | 'update_record' | 'wait' | 'webhook' | 'if_else'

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
  },
  {
    type: 'if_else',
    label: 'If/Else',
    icon: (
      <IconPlaceholder
        lucide='GitBranchIcon'
        tabler='IconGitBranch'
        hugeicons='GitBranchIcon'
        phosphor='GitBranchIcon'
        remixicon='RiGitBranchLine'
        className='text-muted-foreground size-4'
      />
    )
  }
]

const GENERIC_ACTION_ICON = (
  <IconPlaceholder
    lucide='ZapIcon'
    tabler='IconBolt'
    hugeicons='FlashIcon'
    phosphor='LightningIcon'
    remixicon='RiFlashlightLine'
    className='text-muted-foreground size-5'
  />
)

const defaultSettingsFor = (
  type: ActionType
):
  | SearchSettings
  | EmailSettings
  | CreateSettings
  | UpdateSettings
  | WaitSettings
  | WebhookSettings
  | BranchSettings => {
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
    case 'if_else':
      return { conditions: [] }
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
  onValueChange,
  disabled
}: {
  id: string
  items: { label: string; value: string }[]
  value: string
  onValueChange: (value: string) => void
  disabled?: boolean
}) => (
  <Select items={items} value={value} onValueChange={next => next && onValueChange(next)} disabled={disabled}>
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

const OwnerField = ({ ownerId, onChange }: { ownerId: string; onChange: (ownerId: string) => void }) => {
  const owner = OWNERS.find(item => item.id === ownerId)

  return (
    <SettingsField label='Owner' htmlFor='node-owner'>
      <Select items={OWNER_ITEMS} value={ownerId} onValueChange={next => next && onChange(next)}>
        <SelectTrigger id='node-owner' className='w-full'>
          <span className='flex min-w-0 items-center gap-2'>
            <Avatar size='sm'>
              {owner ? <AvatarImage src={owner.avatar} alt={owner.name} /> : null}
              <AvatarFallback>{owner ? ownerInitials(owner.name) : '—'}</AvatarFallback>
            </Avatar>
            <SelectValue />
          </span>
        </SelectTrigger>
        <SelectContent alignItemWithTrigger={false}>
          <SelectGroup>
            {OWNERS.map(item => (
              <SelectItem key={item.id} value={item.id}>
                <span className='flex items-center gap-2'>
                  <Avatar size='sm'>
                    <AvatarImage src={item.avatar} alt={item.name} />
                    <AvatarFallback>{ownerInitials(item.name)}</AvatarFallback>
                  </Avatar>
                  {item.name}
                </span>
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
    </SettingsField>
  )
}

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
        rows={5}
        value={settings.body}
        onChange={event => onChange({ ...settings, body: event.target.value })}
      />
    </SettingsField>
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
      Steps attached to the <span className='text-foreground font-medium'>Yes</span> handle run when these conditions
      match; those on <span className='text-foreground font-medium'>No</span> run when they do not.
    </p>
  </div>
)

type SheetState =
  | { mode: 'closed' }
  | { mode: 'create'; draftNodeId: string; sourceNodeId?: string }
  | { mode: 'view'; nodeId: string }
  | { mode: 'edit'; nodeId: string }

type HistoryEntry = { nodes: Node<WorkflowNodeData>[]; edges: Edge[] }

const nextStepId = (nodes: Node<WorkflowNodeData>[]) => {
  const numbers = nodes.map(node => Number(node.data.meta.id.replace('step_', '')) || 0)

  return `step_${Math.max(0, ...numbers) + 1}`
}

// The sheet edits this copy in place, leaving the real node (and canvas) untouched until Save.
const cloneNodeData = (data: WorkflowNodeData): WorkflowNodeData => ({
  ...data,
  meta: { ...data.meta },
  settings: { ...data.settings }
})

function WorkflowBuilder() {
  const updateNodeInternals = useUpdateNodeInternals()
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes)
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges)
  const [sheet, setSheet] = useState<SheetState>({ mode: 'closed' })
  const [draft, setDraft] = useState<WorkflowNodeData | null>(null)
  const [canvasSelectedId, setCanvasSelectedId] = useState<string>()
  const [isDirty, setIsDirty] = useState(false)
  const [mode, setMode] = useState<'select' | 'pan'>('select')
  const [locked, setLocked] = useState(false)
  const [past, setPast] = useState<HistoryEntry[]>([])
  const [future, setFuture] = useState<HistoryEntry[]>([])

  const activeNodeId = sheet.mode === 'closed' ? undefined : sheet.mode === 'create' ? sheet.draftNodeId : sheet.nodeId
  const activeNode = nodes.find(node => node.id === activeNodeId)
  const formData = draft ?? activeNode?.data
  const hasIncoming = activeNodeId ? edges.some(edge => edge.target === activeNodeId) : false
  const showWarning = sheet.mode === 'create' && !hasIncoming

  const recordHistory = () => {
    setPast(current => [...current, { nodes, edges }])
    setFuture([])
  }

  const undo = () => {
    setPast(current => {
      if (current.length === 0) return current

      const previous = current[current.length - 1]

      setFuture(f => [{ nodes, edges }, ...f])
      setNodes(previous.nodes)
      setEdges(previous.edges)

      return current.slice(0, -1)
    })
  }

  const redo = () => {
    setFuture(current => {
      if (current.length === 0) return current

      const next = current[0]

      setPast(p => [...p, { nodes, edges }])
      setNodes(next.nodes)
      setEdges(next.edges)

      return current.slice(1)
    })
  }

  const updateNodeData = (id: string, patch: Partial<WorkflowNodeData>) =>
    setNodes(current => current.map(node => (node.id === id ? { ...node, data: { ...node.data, ...patch } } : node)))

  // A source node's `yes` and `no` handles must not both terminate at the same target - that
  // collapses the branch back into a single path, so any existing edge between this pair of
  // nodes blocks a new one regardless of which handle it comes from.
  const isValidConnection = (connection: Connection | Edge) =>
    connection.source !== connection.target &&
    !edges.some(edge => edge.source === connection.source && edge.target === connection.target)

  const onConnect = (connection: Connection) => {
    recordHistory()
    setIsDirty(true)
    setEdges(current =>
      addEdge(
        {
          ...connection,
          markerEnd: edgeMarker,
          ...(connection.sourceHandle === 'yes' || connection.sourceHandle === 'no'
            ? {
                label: connection.sourceHandle === 'yes' ? 'Yes' : 'No',
                labelStyle: branchLabelStyle,
                labelBgStyle: branchLabelBgStyle,
                labelBgPadding: [6, 3] as [number, number],
                labelBgBorderRadius: 4
              }
            : {})
        },
        current
      )
    )
  }

  const deleteNode = (id: string) => {
    recordHistory()
    setIsDirty(true)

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
    setSheet(current => {
      const closing =
        ('nodeId' in current && current.nodeId === id) || ('draftNodeId' in current && current.draftNodeId === id)

      if (closing) setDraft(null)

      return closing ? { mode: 'closed' } : current
    })
    setCanvasSelectedId(current => (current === id ? undefined : current))
  }

  const deleteEdge = (id: string) => {
    recordHistory()
    setIsDirty(true)
    setEdges(current => current.filter(edge => edge.id !== id))
  }

  // Only patches the draft - the real node (and its edges/handles) aren't touched until Save.
  const applyActionTypeToDraft = (type: ActionType) => {
    const library = ACTION_LIBRARY.find(item => item.type === type)

    if (!library) return

    const isBranch = type === 'if_else'

    setDraft(
      current =>
        current && {
          ...current,
          kind: isBranch ? 'branch' : 'action',
          type,
          title: library.label,
          icon: library.icon,
          settings: defaultSettingsFor(type),
          meta: { ...current.meta, category: isBranch ? 'Branch' : 'Action' }
        }
    )
  }

  /**
   * A branch node still counts as an open attach point until BOTH its `yes` and `no` handles have an
   * outgoing edge - otherwise a single unlabeled edge off a branch node could claim whichever handle
   * the library defaults to, and the other branch could never be auto-attached to. Open branch handles
   * are prioritized over plain leaves so a leaf lower on the canvas doesn't get picked over an unfilled
   * handle higher up.
   */
  const getChainTail = (): { node: Node<WorkflowNodeData>; handle?: BranchHandle } => {
    const candidates: { node: Node<WorkflowNodeData>; handle?: BranchHandle }[] = []

    nodes.forEach(node => {
      if (node.data.kind === 'branch') {
        const hasYes = edges.some(edge => edge.source === node.id && edge.sourceHandle === 'yes')
        const hasNo = edges.some(edge => edge.source === node.id && edge.sourceHandle === 'no')

        if (!hasYes) candidates.push({ node, handle: 'yes' })
        if (!hasNo) candidates.push({ node, handle: 'no' })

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

  const nextOpenHandle = (nodeId: string): BranchHandle | undefined => {
    const node = nodes.find(item => item.id === nodeId)

    if (node?.data.kind !== 'branch') return undefined

    const hasYes = edges.some(edge => edge.source === nodeId && edge.sourceHandle === 'yes')

    return hasYes ? 'no' : 'yes'
  }

  const branchEdge = (source: string, target: string, handle?: BranchHandle) => ({
    id: `${source}->${target}`,
    source,
    target,
    markerEnd: edgeMarker,
    ...(handle
      ? {
          sourceHandle: handle,
          label: handle === 'yes' ? 'Yes' : 'No',
          labelStyle: branchLabelStyle,
          labelBgStyle: branchLabelBgStyle,
          labelBgPadding: [6, 3] as [number, number],
          labelBgBorderRadius: 4
        }
      : {})
  })

  const addStep = (sourceNodeId?: string) => {
    recordHistory()
    setIsDirty(true)

    const id = `node-${crypto.randomUUID().slice(0, 8)}`
    const source = sourceNodeId ? nodes.find(node => node.id === sourceNodeId) : undefined
    const handle = sourceNodeId ? nextOpenHandle(sourceNodeId) : undefined
    const anchor = source ?? getChainTail().node
    const xOffset = handle === 'yes' ? -190 : handle === 'no' ? 190 : 0

    const newNode: Node<WorkflowNodeData> = {
      id,
      type: 'workflowNode',
      position: sourceNodeId
        ? { x: anchor.position.x + xOffset, y: anchor.position.y + 190 }
        : { x: 0, y: Math.max(...nodes.map(node => node.position.y)) + 250 },
      data: {
        kind: 'action',
        type: 'search_records',
        title: 'New step',
        icon: GENERIC_ACTION_ICON,
        settings: defaultSettingsFor('search_records'),
        meta: defaultMeta('Action', { id: nextStepId(nodes), detail: 'Not configured yet' })
      }
    }

    setNodes(current => [...current, newNode])

    if (sourceNodeId) {
      setEdges(current => [...current, branchEdge(sourceNodeId, id, handle)])
    }

    setCanvasSelectedId(undefined)
    setDraft(cloneNodeData(newNode.data))
    setSheet({ mode: 'create', draftNodeId: id, sourceNodeId })
  }

  const duplicateNode = (id: string) => {
    const source = nodes.find(node => node.id === id)

    if (!source) return

    recordHistory()
    setIsDirty(true)

    const newId = `node-${crypto.randomUUID().slice(0, 8)}`

    const newNode: Node<WorkflowNodeData> = {
      ...source,
      id: newId,
      selected: false,
      position: { x: source.position.x + 40, y: source.position.y + 40 },
      data: {
        ...source.data,
        settings: JSON.parse(JSON.stringify(source.data.settings)),
        meta: {
          ...source.data.meta,
          id: nextStepId(nodes),
          status: 'idle',
          lastRun: undefined
        }
      }
    }

    setNodes(current => [...current, newNode])
    setCanvasSelectedId(newId)
  }

  const cancelSheet = () => {
    if (sheet.mode === 'create') {
      setNodes(current => current.filter(node => node.id !== sheet.draftNodeId))
      setEdges(current => current.filter(edge => edge.target !== sheet.draftNodeId))
    }

    setDraft(null)
    setSheet({ mode: 'closed' })
  }

  const saveSheet = () => {
    const targetId = sheet.mode === 'create' ? sheet.draftNodeId : sheet.mode === 'edit' ? sheet.nodeId : undefined

    if (!draft || !targetId) {
      setSheet({ mode: 'closed' })

      return
    }

    recordHistory()
    setIsDirty(true)

    const original = nodes.find(node => node.id === targetId)
    const wasBranch = original?.data.kind === 'branch'
    const isBranch = draft.kind === 'branch'

    updateNodeData(targetId, draft)

    if (wasBranch && !isBranch) {
      // Dropping to a single generic handle - the old `yes`/`no` handle ids no longer exist on this node.
      setEdges(current =>
        current.map(edge =>
          edge.source === targetId
            ? {
                ...edge,
                sourceHandle: undefined,
                label: undefined,
                labelStyle: undefined,
                labelBgStyle: undefined,
                labelBgPadding: undefined,
                labelBgBorderRadius: undefined
              }
            : edge
        )
      )
    } else if (!wasBranch && isBranch) {
      // Gaining branch handles - route any existing outgoing edge onto `yes` so it isn't left pointing at no handle at all.
      setEdges(current =>
        current.map(edge =>
          edge.source === targetId && !edge.sourceHandle ? branchEdge(targetId, edge.target, 'yes') : edge
        )
      )
    }

    if (wasBranch !== isBranch) {
      // The handle set on this node just changed shape - React Flow measured the old DOM layout on
      // mount and won't know about the new handle positions (or that `yes`/`no` exist at all) until
      // told to re-measure, so connections dragged from a freshly-converted node would silently fail.
      updateNodeInternals(targetId)
    }

    setDraft(null)
    setSheet({ mode: 'closed' })
  }

  const displayNodes = nodes.map(node => ({
    ...node,
    selected: node.id === (activeNodeId ?? canvasSelectedId),
    data: {
      ...node.data,
      actions: {
        onAddConnected: () => addStep(node.id),
        onView: () => setSheet({ mode: 'view', nodeId: node.id }),
        onEdit: () => {
          setDraft(cloneNodeData(node.data))
          setSheet({ mode: 'edit', nodeId: node.id })
        },
        onDuplicate: () => duplicateNode(node.id),
        onDelete: () => deleteNode(node.id)
      } satisfies NodeActions
    }
  }))

  const selectedNodeId = activeNodeId ?? canvasSelectedId

  const displayEdges = edges.map(edge => {
    const targetStatus = nodes.find(node => node.id === edge.target)?.data.meta.status
    const dashed = targetStatus === 'idle' || targetStatus === 'skipped'

    return {
      ...edge,
      type: 'workflowEdge',
      style: { ...edge.style, strokeDasharray: dashed ? '6 4' : undefined },
      data: {
        ...edge.data,
        onDelete: () => deleteEdge(edge.id),
        showDeleteButton: edge.source === selectedNodeId || edge.target === selectedNodeId
      }
    }
  })

  const totalSteps = nodes.length
  const totalConnections = edges.length

  return (
    <div className='bg-card flex h-full w-full flex-col overflow-hidden rounded-xl border'>
      <div className='flex shrink-0 flex-col gap-3 border-b px-4 py-3 lg:flex-row lg:items-center'>
        <div className='min-w-0 flex-1'>
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink href='#'>Workflows</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage>Support Triage</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
          <p className='text-muted-foreground mt-1 text-xs'>
            {totalSteps} steps · {totalConnections} connections · {isDirty ? 'Unsaved' : 'Saved just now'}
          </p>
        </div>

        <div className='flex shrink-0 flex-wrap items-center gap-2'>
          <Avatar>
            <AvatarImage src={CURRENT_USER_AVATAR} alt='Your avatar' />
            <AvatarFallback>YO</AvatarFallback>
          </Avatar>

          <Button size='icon-sm' className='sm:hidden' aria-label='Add step' onClick={() => addStep()}>
            <IconPlaceholder
              lucide='PlusIcon'
              tabler='IconPlus'
              hugeicons='PlusSignIcon'
              phosphor='PlusIcon'
              remixicon='RiAddLine'
            />
          </Button>
          <Button size='sm' className='hidden sm:inline-flex' onClick={() => addStep()}>
            <IconPlaceholder
              lucide='PlusIcon'
              tabler='IconPlus'
              hugeicons='PlusSignIcon'
              phosphor='PlusIcon'
              remixicon='RiAddLine'
            />
            Add step
          </Button>

          <Button variant='outline' size='sm'>
            <IconPlaceholder
              lucide='CheckIcon'
              tabler='IconCheck'
              hugeicons='Tick02Icon'
              phosphor='CheckIcon'
              remixicon='RiCheckLine'
            />
            Update
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger render={<Button variant='outline' size='icon-sm' aria-label='More options' />}>
              <IconPlaceholder
                lucide='MoreHorizontalIcon'
                tabler='IconDots'
                hugeicons='MoreHorizontalCircle01Icon'
                phosphor='DotsThreeIcon'
                remixicon='RiMoreLine'
              />
            </DropdownMenuTrigger>
            <DropdownMenuContent align='end' className='w-40'>
              <DropdownMenuItem>Export workflow</DropdownMenuItem>
              <DropdownMenuItem>Duplicate workflow</DropdownMenuItem>
              <DropdownMenuItem>View history</DropdownMenuItem>
              <DropdownMenuItem variant='destructive'>Delete workflow</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <TooltipProvider delay={0}>
            <Tooltip>
              <TooltipTrigger render={<Button variant='outline' size='icon-sm' aria-label='Help' />}>
                <IconPlaceholder
                  lucide='CircleHelpIcon'
                  tabler='IconHelp'
                  hugeicons='HelpCircleIcon'
                  phosphor='QuestionIcon'
                  remixicon='RiQuestionLine'
                />
              </TooltipTrigger>
              <TooltipContent>Help</TooltipContent>
            </Tooltip>
          </TooltipProvider>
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
          onNodeClick={(_, node) => setSheet({ mode: 'view', nodeId: node.id })}
          onNodeDragStart={() => recordHistory()}
          onPaneClick={() => {
            cancelSheet()
            setCanvasSelectedId(undefined)
          }}
          nodesDraggable={!locked && mode === 'select'}
          nodesConnectable={!locked && mode === 'select'}
          elementsSelectable={!locked}
          panOnDrag={mode === 'pan'}
          selectionOnDrag={mode === 'select'}
          selectNodesOnDrag={false}
          fitView
          fitViewOptions={{ padding: 0.3 }}
          onInit={instance => instance.zoomTo(1, { duration: 0 })}
          proOptions={{ hideAttribution: true }}
        >
          <Background variant={BackgroundVariant.Dots} gap={16} size={1} />

          <Panel
            position='bottom-left'
            className='max-sm:left-1/2! max-sm:[transform:translateX(-15px)_translateX(-50%)]!'
          >
            <FlowToolbar
              mode={mode}
              setMode={setMode}
              locked={locked}
              setLocked={setLocked}
              canUndo={past.length > 0}
              canRedo={future.length > 0}
              undo={undo}
              redo={redo}
            />
          </Panel>

          <MiniMap
            position='bottom-right'
            pannable
            zoomable
            className='bg-card! border-border! hidden border sm:block'
            nodeColor={() => 'var(--muted)'}
            maskColor='color-mix(in srgb, var(--primary) 10%, transparent)'
          />
        </ReactFlow>

        {sheet.mode !== 'closed' && activeNode && formData ? (
          <>
            <div className='absolute inset-0 z-10 bg-black/50 lg:hidden' onClick={cancelSheet} aria-hidden='true' />

            <div className='bg-card absolute inset-y-0 right-0 z-20 flex w-full flex-col border-l shadow-lg sm:w-[min(24rem,90vw)]'>
              <>
                <div className='flex shrink-0 items-center gap-3 border-b px-4 py-3.5'>
                  <span
                    className={cn(
                      'flex size-9 shrink-0 items-center justify-center rounded-lg',
                      KIND_TILE_CLASSNAME[formData.kind]
                    )}
                  >
                    {formData.icon}
                  </span>
                  <div className='min-w-0 flex-1'>
                    <p className='truncate text-sm font-medium'>{formData.title}</p>
                    <p className='text-muted-foreground mt-0.5 truncate text-xs'>
                      {formData.meta.category} · {formData.meta.id}
                    </p>
                  </div>
                  <Button variant='ghost' size='icon-sm' aria-label='Close panel' onClick={cancelSheet}>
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
                  {showWarning ? (
                    <div className='rounded-lg border border-amber-600/30 bg-amber-600/10 p-3'>
                      <p className='flex items-center gap-1.5 text-sm font-medium text-amber-700 dark:text-amber-400'>
                        <IconPlaceholder
                          lucide='TriangleAlertIcon'
                          tabler='IconAlertTriangle'
                          hugeicons='Alert02Icon'
                          phosphor='WarningIcon'
                          remixicon='RiAlertLine'
                          className='size-4'
                        />
                        Nothing Routes Here
                      </p>
                      <p className='text-muted-foreground mt-1 text-xs leading-relaxed'>
                        Connect a step into this one or the run never reaches it.
                      </p>
                    </div>
                  ) : null}

                  {sheet.mode === 'view' ? (
                    <>
                      <div className='space-y-3'>
                        <p className='text-sm font-semibold'>Step</p>
                        <ViewRow label='Detail'>{activeNode.data.meta.detail || '—'}</ViewRow>
                        <ViewRow label='Category'>{activeNode.data.meta.category}</ViewRow>
                        <ViewRow label='Owner'>
                          {OWNERS.find(item => item.id === activeNode.data.meta.ownerId)?.name ?? '—'}
                        </ViewRow>
                      </div>

                      <div className='space-y-3'>
                        <p className='text-sm font-semibold'>Last Run</p>
                        <ViewRow label='Status'>
                          <StatusBadge status={activeNode.data.meta.status} />
                        </ViewRow>
                        <ViewRow label='Duration'>{activeNode.data.meta.lastRun?.duration ?? 'Not run'}</ViewRow>
                        <ViewRow label='Run'>{activeNode.data.meta.lastRun?.runId ?? '—'}</ViewRow>
                      </div>
                    </>
                  ) : (
                    <>
                      <SettingsField label='Title' htmlFor='node-title'>
                        <Input
                          id='node-title'
                          value={formData.title}
                          onChange={event => setDraft(current => current && { ...current, title: event.target.value })}
                        />
                      </SettingsField>

                      <SettingsField label='Detail' htmlFor='node-detail'>
                        <Input
                          id='node-detail'
                          value={formData.meta.detail}
                          onChange={event =>
                            setDraft(
                              current =>
                                current && { ...current, meta: { ...current.meta, detail: event.target.value } }
                            )
                          }
                        />
                      </SettingsField>

                      <SettingsField label='Category' htmlFor='node-category'>
                        {formData.kind === 'trigger' ? (
                          <SettingsSelect
                            id='node-category'
                            items={[{ label: 'Trigger', value: 'Trigger' }]}
                            value='Trigger'
                            onValueChange={() => {}}
                            disabled
                          />
                        ) : (
                          <SettingsSelect
                            id='node-category'
                            items={CATEGORY_ITEMS}
                            value={formData.meta.category}
                            onValueChange={value => {
                              if (value === formData.meta.category) return
                              applyActionTypeToDraft(value === 'Branch' ? 'if_else' : 'search_records')
                            }}
                          />
                        )}
                      </SettingsField>

                      <OwnerField
                        ownerId={formData.meta.ownerId}
                        onChange={ownerId =>
                          setDraft(current => current && { ...current, meta: { ...current.meta, ownerId } })
                        }
                      />

                      {formData.kind !== 'trigger' ? (
                        <SettingsField label='Action type' htmlFor='action-type'>
                          <SettingsSelect
                            id='action-type'
                            items={ACTION_LIBRARY.map(item => ({ label: item.label, value: item.type }))}
                            value={formData.type}
                            onValueChange={value => applyActionTypeToDraft(value as ActionType)}
                          />
                        </SettingsField>
                      ) : null}

                      {formData.type === 'database_event' ? (
                        <TriggerFields
                          settings={formData.settings as TriggerSettings}
                          onChange={settings => setDraft(current => current && { ...current, settings })}
                        />
                      ) : null}

                      {formData.type === 'search_records' ? (
                        <SearchFields
                          settings={formData.settings as SearchSettings}
                          onChange={settings => setDraft(current => current && { ...current, settings })}
                        />
                      ) : null}

                      {formData.type === 'send_email' ? (
                        <EmailFields
                          settings={formData.settings as EmailSettings}
                          onChange={settings => setDraft(current => current && { ...current, settings })}
                        />
                      ) : null}

                      {formData.type === 'create_record' ? (
                        <CreateRecordFields
                          settings={formData.settings as CreateSettings}
                          onChange={settings => setDraft(current => current && { ...current, settings })}
                        />
                      ) : null}

                      {formData.type === 'update_record' ? (
                        <UpdateRecordFields
                          settings={formData.settings as UpdateSettings}
                          onChange={settings => setDraft(current => current && { ...current, settings })}
                        />
                      ) : null}

                      {formData.type === 'wait' ? (
                        <WaitFields
                          settings={formData.settings as WaitSettings}
                          onChange={settings => setDraft(current => current && { ...current, settings })}
                        />
                      ) : null}

                      {formData.type === 'webhook' ? (
                        <WebhookFields
                          settings={formData.settings as WebhookSettings}
                          onChange={settings => setDraft(current => current && { ...current, settings })}
                        />
                      ) : null}

                      {formData.type === 'if_else' ? (
                        <BranchFields
                          settings={formData.settings as BranchSettings}
                          onChange={settings => setDraft(current => current && { ...current, settings })}
                        />
                      ) : null}
                    </>
                  )}
                </div>

                <div className='flex shrink-0 items-center gap-2 border-t p-3'>
                  {sheet.mode === 'view' ? (
                    <Button
                      size='sm'
                      className='w-full'
                      onClick={() => {
                        setDraft(cloneNodeData(activeNode.data))
                        setSheet({ mode: 'edit', nodeId: activeNode.id })
                      }}
                    >
                      Edit step
                    </Button>
                  ) : (
                    <>
                      {sheet.mode === 'create' ? (
                        <Button variant='outline' size='sm' className='flex-1' onClick={cancelSheet}>
                          Cancel
                        </Button>
                      ) : activeNode.data.kind !== 'trigger' ? (
                        <Button
                          variant='outline'
                          size='sm'
                          className='text-destructive hover:text-destructive flex-1'
                          onClick={() => deleteNode(activeNode.id)}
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

                      <Button size='sm' className='flex-1' onClick={saveSheet}>
                        {sheet.mode === 'create' ? 'Save step' : 'Save'}
                      </Button>
                    </>
                  )}
                </div>
              </>
            </div>
          </>
        ) : null}
      </div>
    </div>
  )
}

const ViewRow = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className='flex items-start justify-between gap-3 text-sm'>
    <span className='text-muted-foreground'>{label}</span>
    <span className='min-w-0 truncate text-right'>{children}</span>
  </div>
)

const FlowToolbar = ({
  mode,
  setMode,
  locked,
  setLocked,
  canUndo,
  canRedo,
  undo,
  redo
}: {
  mode: 'select' | 'pan'
  setMode: (mode: 'select' | 'pan') => void
  locked: boolean
  setLocked: (updater: (locked: boolean) => boolean) => void
  canUndo: boolean
  canRedo: boolean
  undo: () => void
  redo: () => void
}) => {
  const { zoomIn, zoomOut } = useReactFlow()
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

      <Button variant='ghost' size='icon-sm' aria-label='Undo' disabled={!canUndo} onClick={undo}>
        <IconPlaceholder
          lucide='UndoIcon'
          tabler='IconArrowBackUp'
          hugeicons='Undo02Icon'
          phosphor='ArrowUUpLeftIcon'
          remixicon='RiArrowGoBackLine'
        />
      </Button>
      <Button variant='ghost' size='icon-sm' aria-label='Redo' disabled={!canRedo} onClick={redo}>
        <IconPlaceholder
          lucide='RedoIcon'
          tabler='IconArrowForwardUp'
          hugeicons='Redo02Icon'
          phosphor='ArrowUUpRightIcon'
          remixicon='RiArrowGoForwardLine'
        />
      </Button>

      <div className='bg-border mx-1 h-5 w-px' />

      <Button
        variant={locked ? 'secondary' : 'ghost'}
        size='icon-sm'
        aria-label={locked ? 'Unlock canvas' : 'Lock canvas'}
        onClick={() => setLocked(current => !current)}
      >
        <IconPlaceholder
          lucide='LockIcon'
          tabler='IconLock'
          hugeicons='SquareLock02Icon'
          phosphor='LockIcon'
          remixicon='RiLockLine'
        />
      </Button>
    </div>
  )
}

function Workflow03() {
  return (
    <ReactFlowProvider>
      <WorkflowBuilder />
    </ReactFlowProvider>
  )
}

export default Workflow03
