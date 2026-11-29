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
  useViewport
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/components/ui/badge'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage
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
import { Progress } from '@/components/ui/progress'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'

type MetricRole = 'input' | 'kpi' | 'north_star'
type InitiativeStatus = 'To Do' | 'In Progress' | 'Blocked' | 'Done'
type PeriodKey = '24h' | '7d' | '30d'
type Aggregation = 'Sum' | 'Average' | 'Count'
type BetterWhen = 'higher' | 'lower'

const PERIOD_ITEMS: { label: string; value: PeriodKey }[] = [
  { label: '24 hours', value: '24h' },
  { label: '7 days', value: '7d' },
  { label: '30 days', value: '30d' }
]

const PERIOD_LABEL: Record<PeriodKey, string> = { '24h': 'Past 24 hours', '7d': 'Past 7 days', '30d': 'Past 30 days' }

const AGGREGATION_ITEMS: { label: string; value: Aggregation }[] = [
  { label: 'Sum', value: 'Sum' },
  { label: 'Average', value: 'Average' },
  { label: 'Count', value: 'Count' }
]

const BETTER_WHEN_ITEMS: { label: string; value: BetterWhen }[] = [
  { label: 'Higher is better', value: 'higher' },
  { label: 'Lower is better', value: 'lower' }
]

const ROLE_ITEMS: { label: string; value: MetricRole }[] = [
  { label: 'Input', value: 'input' },
  { label: 'KPI', value: 'kpi' },
  { label: 'Anchor Metric', value: 'north_star' }
]

const STATUS_ITEMS: { label: string; value: InitiativeStatus }[] = [
  { label: 'To Do', value: 'To Do' },
  { label: 'In Progress', value: 'In Progress' },
  { label: 'Blocked', value: 'Blocked' },
  { label: 'Done', value: 'Done' }
]

type PeriodValue = { value: number; changePercent: number }

type InitiativeMeta = {
  id: string
  status: InitiativeStatus
  progress: number
  owner: string
  openCount: number
}

type MetricMeta = {
  id: string
  role: MetricRole
  aggregation: Aggregation
  unit: string
  betterWhen: BetterWhen
  periods: Record<PeriodKey, PeriodValue>
  goal?: string
  goalProgress?: number
}

type NodeActions = {
  onEdit: () => void
  onPromote?: () => void
  onDuplicate: () => void
  onDelete: () => void
}

type WorkflowNodeData =
  | { kind: 'initiative'; title: string; detail: InitiativeMeta; actions?: NodeActions; period?: PeriodKey }
  | { kind: 'metric'; title: string; detail: MetricMeta; actions?: NodeActions; period?: PeriodKey }

const isMetricData = (data: WorkflowNodeData): data is Extract<WorkflowNodeData, { kind: 'metric' }> =>
  data.kind === 'metric'

const handleClassName = '!size-1 !rounded-full !border-2 !border-foreground/50 !bg-foreground/50 transition-colors'

const edgeMarker = { type: MarkerType.ArrowClosed, width: 16, height: 16, color: 'var(--muted-foreground)' }
const FIT_VIEW_OPTIONS = { padding: 0.15, minZoom: 0.75, maxZoom: 1 }

const STATUS_BADGE_CLASS: Record<InitiativeStatus, string> = {
  'To Do': 'bg-muted text-muted-foreground',
  'In Progress': 'bg-violet-600/15 text-violet-600 dark:text-violet-400',
  Blocked: 'bg-destructive/15 text-destructive',
  Done: 'bg-emerald-600/15 text-emerald-600 dark:text-emerald-400'
}

// IconPlaceholder's icon-name props must be string literals at their JSX call site - the
// registry install step statically scans for them, and a dynamic reference (spreading strings
// from a lookup object into IconPlaceholder props elsewhere) breaks that scan with "Expected the
// module specifier to be a string literal". Store pre-built elements instead.
const KIND_ICON: Record<string, ReactNode> = {
  initiative: (
    <IconPlaceholder
      lucide='ListChecksIcon'
      tabler='IconListCheck'
      hugeicons='ListChecks'
      phosphor='ListChecksIcon'
      remixicon='RiListCheck'
    />
  ),
  input: (
    <IconPlaceholder
      lucide='ActivityIcon'
      tabler='IconActivity'
      hugeicons='Activity03Icon'
      phosphor='PulseIcon'
      remixicon='RiPulseLine'
    />
  ),
  kpi: (
    <IconPlaceholder
      lucide='BarChart3Icon'
      tabler='IconChartBar'
      hugeicons='ChartBarBigIcon'
      phosphor='ChartBarIcon'
      remixicon='RiBarChartLine'
    />
  ),
  north_star: (
    <IconPlaceholder
      lucide='FlagIcon'
      tabler='IconFlag'
      hugeicons='Flag02Icon'
      phosphor='FlagIcon'
      remixicon='RiFlagLine'
    />
  )
}

const KIND_TILE_CLASSNAME: Record<string, string> = {
  initiative: 'bg-violet-600/10 text-violet-600 dark:bg-violet-400/10 dark:text-violet-400',
  input: 'bg-sky-600/10 text-sky-600 dark:bg-sky-400/10 dark:text-sky-400',
  kpi: 'bg-amber-600/10 text-amber-600 dark:bg-amber-400/10 dark:text-amber-400',
  north_star: 'bg-primary/10 text-primary'
}

const kindKey = (data: WorkflowNodeData) => (data.kind === 'initiative' ? 'initiative' : data.detail.role)

const roleLabel = (role: MetricRole) => (role === 'input' ? 'Input' : role === 'kpi' ? 'KPI' : 'Anchor Metric')

const formatValue = (value: number, unit: string) => {
  if (unit === '$') return `$${value.toLocaleString()}`
  if (unit === '%') return `${value}%`

  return value.toLocaleString()
}

type ToolbarAction = {
  id: string
  label: string

  // See the note on KIND_ICON above - pre-built elements only, never dynamic prop spreading.
  icon: ReactNode
  isDestructive?: boolean
  isAccent?: boolean
  handler: (actions: NodeActions | undefined) => void
}

const EDIT_ICON = (
  <IconPlaceholder
    lucide='PencilIcon'
    tabler='IconPencil'
    hugeicons='Edit03Icon'
    phosphor='PencilIcon'
    remixicon='RiPencilLine'
    className='size-3.5'
  />
)

const PROMOTE_ICON = (
  <IconPlaceholder
    lucide='FlagIcon'
    tabler='IconFlag'
    hugeicons='Flag02Icon'
    phosphor='FlagIcon'
    remixicon='RiFlagLine'
    className='size-3.5'
  />
)

const COPY_ICON = (
  <IconPlaceholder
    lucide='CopyIcon'
    tabler='IconCopy'
    hugeicons='CopyIcon'
    phosphor='CopyIcon'
    remixicon='RiFileCopyLine'
    className='size-3.5'
  />
)

const TRASH_ICON = (
  <IconPlaceholder
    lucide='Trash2Icon'
    tabler='IconTrash'
    hugeicons='Delete02Icon'
    phosphor='TrashIcon'
    remixicon='RiDeleteBinLine'
    className='size-3.5'
  />
)

const toolbarActions = (data: WorkflowNodeData): ToolbarAction[] => {
  const base: ToolbarAction[] = [{ id: 'edit', label: 'Edit', icon: EDIT_ICON, handler: actions => actions?.onEdit() }]

  if (isMetricData(data) && data.detail.role !== 'north_star') {
    base.push({
      id: 'promote',
      label: 'Promote to Anchor Metric',
      icon: PROMOTE_ICON,
      isAccent: true,
      handler: actions => actions?.onPromote?.()
    })
  }

  base.push(
    { id: 'duplicate', label: 'Duplicate', icon: COPY_ICON, handler: actions => actions?.onDuplicate() },
    { id: 'delete', label: 'Delete', icon: TRASH_ICON, isDestructive: true, handler: actions => actions?.onDelete() }
  )

  return base
}

const ToolbarButton = ({ action, nodeActions }: { action: ToolbarAction; nodeActions: NodeActions | undefined }) => (
  <Button
    variant='ghost'
    size='icon-sm'
    aria-label={action.label}
    className={cn(
      'text-background hover:bg-background/15 hover:text-background size-7 rounded-full',
      action.isDestructive && 'hover:bg-destructive dark:hover:bg-destructive hover:text-white',
      action.isAccent && 'hover:bg-amber-600 hover:text-white dark:hover:bg-amber-400'
    )}
    onClick={event => {
      event.stopPropagation()
      action.handler(nodeActions)
    }}
  >
    {action.icon}
  </Button>
)

const WorkflowNode = ({ data, selected }: NodeProps<Node<WorkflowNodeData>>) => {
  const [isHovered, setIsHovered] = useState(false)
  const hideTimeoutRef = useRef<ReturnType<typeof setTimeout>>(undefined)
  const icon = KIND_ICON[kindKey(data)]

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
        align='end'
        className='bg-foreground mb-2 flex items-center gap-0.5 rounded-full p-1 shadow-lg'
        onMouseEnter={showToolbar}
        onMouseLeave={hideToolbarWithDelay}
      >
        {toolbarActions(data).map(action => (
          <ToolbarButton key={action.id} action={action} nodeActions={data.actions} />
        ))}
      </NodeToolbar>

      <Handle type='target' position={Position.Left} className={handleClassName} />

      <div
        className={cn(
          'bg-card flex flex-col overflow-hidden rounded-xl border shadow-sm transition-colors',
          selected && 'border-primary ring-primary/20 ring-2'
        )}
      >
        <div className='bg-muted flex items-center gap-3 p-3'>
          <span
            className={cn(
              'flex size-10 shrink-0 items-center justify-center rounded-lg',
              KIND_TILE_CLASSNAME[kindKey(data)]
            )}
          >
            {icon}
          </span>
          <div className='min-w-0 flex-1 leading-tight'>
            <p className='truncate text-sm font-medium'>{data.title}</p>
            <p className='text-muted-foreground truncate text-xs'>
              {data.kind === 'initiative' ? 'Initiative' : roleLabel(data.detail.role)}
            </p>
          </div>
        </div>

        <div className='bg-card flex flex-col gap-2 rounded-t-xl p-3'>
          {data.kind === 'initiative' ? (
            <>
              <div className='flex items-center gap-2'>
                <span className='text-sm font-semibold'>{data.detail.progress}%</span>
                <Progress value={data.detail.progress} className='h-1.5 flex-1' />
                <Badge className={cn('text-xs', STATUS_BADGE_CLASS[data.detail.status])}>{data.detail.status}</Badge>
              </div>
              <p className='text-muted-foreground text-xs'>
                {data.detail.owner} · {data.detail.openCount} open
              </p>
            </>
          ) : (
            <PeriodBody detail={data.detail} period={data.period} />
          )}
        </div>
      </div>

      <Handle type='source' position={Position.Right} className={handleClassName} />
    </div>
  )
}

const PeriodBody = ({ detail, period = '7d' }: { detail: MetricMeta; period?: PeriodKey }) => {
  const current = detail.periods[period]
  const isPositive = current.changePercent >= 0
  const improved = detail.betterWhen === 'higher' ? isPositive : !isPositive

  return (
    <>
      <div className='flex items-center justify-between'>
        <span className='text-sm font-semibold'>{formatValue(current.value, detail.unit)}</span>
        <span
          className={cn(
            'text-xs font-medium',
            improved ? 'text-emerald-600 dark:text-emerald-400' : 'text-destructive'
          )}
        >
          {isPositive ? '+' : ''}
          {current.changePercent}%
        </span>
      </div>
      <p className='text-muted-foreground text-xs'>
        {PERIOD_LABEL[period]} · {detail.aggregation}
      </p>
      {detail.goalProgress !== undefined ? (
        <div className='flex items-center gap-2'>
          <Progress value={detail.goalProgress} className='h-1.5 flex-1' />
          <span className='text-muted-foreground text-xs'>{detail.goalProgress}%</span>
        </div>
      ) : null}
    </>
  )
}

const nodeTypes: NodeTypes = { workflowNode: WorkflowNode }

const initiativeMeta = (overrides: Partial<InitiativeMeta> & { id: string }): InitiativeMeta => ({
  status: 'To Do',
  progress: 0,
  owner: '',
  openCount: 0,
  ...overrides
})

const metricMeta = (overrides: Partial<MetricMeta> & { id: string; role: MetricRole }): MetricMeta => ({
  aggregation: 'Sum',
  unit: 'Count',
  betterWhen: 'higher',
  periods: {
    '24h': { value: 0, changePercent: 0 },
    '7d': { value: 0, changePercent: 0 },
    '30d': { value: 0, changePercent: 0 }
  },
  ...overrides
})

const drivenByEdge = (source: string, target: string): Edge => ({
  id: `${source}->${target}`,
  source,
  target,
  markerEnd: edgeMarker
})

type CorrelationEdgeData = { coefficient: number; onDelete?: () => void; showDeleteButton?: boolean }

const correlationEdge = (source: string, target: string, coefficient: number, stepPosition = 0.5) => ({
  id: `${source}->${target}`,
  source,
  target,
  type: 'correlation' as const,
  markerEnd: edgeMarker,

  // A shared stepPosition across all edges into/out of the same node keeps their bends on one
  // vertical trunk, so converging correlations read as a single merged line instead of a
  // staircase.
  pathOptions: { stepPosition },
  data: { coefficient } satisfies CorrelationEdgeData
})

// Renders its label through EdgeLabelRenderer - a dedicated HTML layer painted above every SVG
// edge path - so the coefficient badge can never be visually pierced by another edge's line, no
// matter how nodes get dragged around.
const CorrelationEdge = ({
  id,
  sourceX,
  sourceY,
  sourcePosition,
  targetX,
  targetY,
  targetPosition,
  markerEnd,
  style,
  pathOptions,
  selected,
  data
}: EdgeProps<Edge<CorrelationEdgeData>>) => {
  const coefficient = data?.coefficient ?? 0

  const [edgePath, labelX, labelY] = getSmoothStepPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
    stepPosition: pathOptions?.stepPosition
  })

  return (
    <>
      <BaseEdge id={id} path={edgePath} markerEnd={markerEnd} style={style} />
      <EdgeLabelRenderer>
        <div
          className={cn(
            'bg-card absolute rounded border px-1.5 py-0.5 text-xs font-medium shadow-sm',
            coefficient < 0 ? 'text-destructive' : 'text-muted-foreground'
          )}
          style={{ transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px)` }}
        >
          {coefficient}
        </div>

        {selected || data?.showDeleteButton ? (
          <Button
            variant='outline'
            size='icon-sm'
            aria-label='Delete connection'
            className='nodrag nopan hover:border-destructive/50 hover:text-destructive absolute rounded-full shadow-xs'
            style={{
              transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY - 26}px)`,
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
        ) : null}
      </EdgeLabelRenderer>
    </>
  )
}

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
      <BaseEdge id={id} path={edgePath} style={style} markerEnd={markerEnd} />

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

const edgeTypes: EdgeTypes = { correlation: CorrelationEdge, workflowEdge: WorkflowEdge }

const initialNodes: Node<WorkflowNodeData>[] = [
  {
    id: 'initiative-checklist',
    type: 'workflowNode',
    position: { x: 0, y: 0 },
    data: {
      kind: 'initiative',
      title: 'Onboarding checklist',
      detail: initiativeMeta({
        id: 'step_1',
        status: 'In Progress',
        progress: 62,
        owner: 'Linear Project',
        openCount: 3
      })
    }
  },
  {
    id: 'initiative-tour',
    type: 'workflowNode',
    position: { x: 0, y: 155 },
    data: {
      kind: 'initiative',
      title: 'Interactive product tour',
      detail: initiativeMeta({ id: 'step_2', status: 'In Progress', progress: 55, owner: 'Product Team', openCount: 6 })
    }
  },
  {
    id: 'initiative-empty-states',
    type: 'workflowNode',
    position: { x: 0, y: 425 },
    data: {
      kind: 'initiative',
      title: 'Empty state redesign',
      detail: initiativeMeta({ id: 'step_3', status: 'Blocked', progress: 0, owner: 'Design Team', openCount: 4 })
    }
  },
  {
    id: 'initiative-welcome-email',
    type: 'workflowNode',
    position: { x: 0, y: 580 },
    data: {
      kind: 'initiative',
      title: 'Welcome email series',
      detail: initiativeMeta({ id: 'step_4', status: 'Done', progress: 100, owner: 'Lifecycle Team', openCount: 0 })
    }
  },
  {
    id: 'input-signup',
    type: 'workflowNode',
    position: { x: 360, y: 0 },
    data: {
      kind: 'metric',
      title: 'Signup completion',
      detail: metricMeta({
        id: 'step_5',
        role: 'input',
        unit: '%',
        aggregation: 'Average',
        periods: {
          '24h': { value: 72.0, changePercent: 0.4 },
          '7d': { value: 71.2, changePercent: 1.5 },
          '30d': { value: 69.1, changePercent: 2.8 }
        }
      })
    }
  },
  {
    id: 'input-checklist-optin',
    type: 'workflowNode',
    position: { x: 360, y: 190 },
    data: {
      kind: 'metric',
      title: 'Checklist opt-ins',
      detail: metricMeta({
        id: 'step_6',
        role: 'input',
        unit: 'Count',
        aggregation: 'Sum',
        periods: {
          '24h': { value: 142, changePercent: 1.8 },
          '7d': { value: 980, changePercent: 2.6 },
          '30d': { value: 4120, changePercent: 5.4 }
        }
      })
    }
  },
  {
    id: 'input-ttv',
    type: 'workflowNode',
    position: { x: 360, y: 380 },
    data: {
      kind: 'metric',
      title: 'Time to first value',
      detail: metricMeta({
        id: 'step_7',
        role: 'input',
        unit: 'min',
        aggregation: 'Average',
        betterWhen: 'lower',
        goalProgress: 58,
        periods: {
          '24h': { value: 12.1, changePercent: -0.3 },
          '7d': { value: 12.4, changePercent: -0.8 },
          '30d': { value: 13.8, changePercent: -2.1 }
        }
      })
    }
  },
  {
    id: 'north-star',
    type: 'workflowNode',
    position: { x: 720, y: 290 },
    data: {
      kind: 'metric',
      title: 'Activated users',
      detail: metricMeta({
        id: 'step_8',
        role: 'north_star',
        unit: 'Count',
        aggregation: 'Sum',
        periods: {
          '24h': { value: 612, changePercent: 0.6 },
          '7d': { value: 4285, changePercent: 1.1 },
          '30d': { value: 17800, changePercent: 2.4 }
        }
      })
    }
  },
  {
    id: 'kpi-activation-rate',
    type: 'workflowNode',
    position: { x: 1080, y: 95 },
    data: {
      kind: 'metric',
      title: 'Activation rate',
      detail: metricMeta({
        id: 'step_9',
        role: 'kpi',
        unit: '%',
        aggregation: 'Average',
        periods: {
          '24h': { value: 41.5, changePercent: 0.2 },
          '7d': { value: 41.2, changePercent: 0.8 },
          '30d': { value: 38.9, changePercent: 3.6 }
        }
      })
    }
  },
  {
    id: 'kpi-expansion-revenue',
    type: 'workflowNode',
    position: { x: 1080, y: 285 },
    data: {
      kind: 'metric',
      title: 'Expansion revenue',
      detail: metricMeta({
        id: 'step_10',
        role: 'kpi',
        unit: '$',
        aggregation: 'Sum',
        periods: {
          '24h': { value: 8200, changePercent: 0.5 },
          '7d': { value: 186000, changePercent: 1.9 },
          '30d': { value: 742000, changePercent: 4.8 }
        }
      })
    }
  },
  {
    id: 'kpi-trial-conversion',
    type: 'workflowNode',
    position: { x: 1080, y: 475 },
    data: {
      kind: 'metric',
      title: 'Trial-to-paid conversion',
      detail: metricMeta({
        id: 'step_11',
        role: 'kpi',
        unit: '%',
        aggregation: 'Average',
        periods: {
          '24h': { value: 3.8, changePercent: 0.1 },
          '7d': { value: 4.6, changePercent: 0.3 },
          '30d': { value: 5.9, changePercent: 1.2 }
        }
      })
    }
  }
]

const initialEdges: Edge[] = [
  drivenByEdge('initiative-checklist', 'input-signup'),
  drivenByEdge('initiative-tour', 'input-signup'),
  drivenByEdge('initiative-empty-states', 'input-ttv'),
  drivenByEdge('initiative-welcome-email', 'input-ttv'),
  correlationEdge('input-signup', 'north-star', 0.89, 0.5),
  correlationEdge('input-checklist-optin', 'north-star', 0.86, 0.5),
  correlationEdge('input-ttv', 'north-star', -0.52, 0.5),
  correlationEdge('north-star', 'kpi-activation-rate', 0.95, 0.5),
  correlationEdge('north-star', 'kpi-expansion-revenue', 0.81, 0.5),
  correlationEdge('north-star', 'kpi-trial-conversion', 0.78, 0.5)
]

type SheetState = { mode: 'closed' } | { mode: 'create'; draftNodeId: string } | { mode: 'edit'; nodeId: string }

const nextStepId = (nodes: Node<WorkflowNodeData>[]) => {
  const numbers = nodes.map(node => Number(node.data.detail.id.replace('step_', '')) || 0)

  return `step_${Math.max(0, ...numbers) + 1}`
}

// The sheet edits this copy in place, leaving the real node (and canvas) untouched until Save.
const cloneNodeData = (data: WorkflowNodeData): WorkflowNodeData =>
  data.kind === 'metric' ? { ...data, detail: { ...data.detail } } : { ...data, detail: { ...data.detail } }

function WorkflowBuilder() {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes)
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges)
  const [sheet, setSheet] = useState<SheetState>({ mode: 'closed' })
  const [draft, setDraft] = useState<WorkflowNodeData | null>(null)
  const [draftDrivenById, setDraftDrivenById] = useState<string>()
  const [draftMoves, setDraftMoves] = useState<{ targetId: string; coefficient: number }>()
  const [canvasSelectedId, setCanvasSelectedId] = useState<string>()
  const [mode, setMode] = useState<'select' | 'pan'>('select')
  const [period, setPeriod] = useState<PeriodKey>('7d')

  const activeNodeId = sheet.mode === 'closed' ? undefined : sheet.mode === 'create' ? sheet.draftNodeId : sheet.nodeId
  const activeNode = nodes.find(node => node.id === activeNodeId)
  const formData = draft ?? activeNode?.data

  const updateNodeData = (id: string, patch: Partial<WorkflowNodeData>) =>
    setNodes(current =>
      current.map(node =>
        node.id === id ? ({ ...node, data: { ...node.data, ...patch } } as Node<WorkflowNodeData>) : node
      )
    )

  const isValidConnection = (connection: Connection | Edge) =>
    connection.source !== connection.target &&
    !edges.some(edge => edge.source === connection.source && edge.target === connection.target)

  const onConnect = (connection: Connection) => {
    setEdges(current => addEdge({ ...connection, markerEnd: edgeMarker }, current))
  }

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
    setSheet(current => {
      const closing =
        ('nodeId' in current && current.nodeId === id) || ('draftNodeId' in current && current.draftNodeId === id)

      if (closing) clearDraft()

      return closing ? { mode: 'closed' } : current
    })
    setCanvasSelectedId(current => (current === id ? undefined : current))
  }

  const deleteEdge = (id: string) => {
    setEdges(current => current.filter(edge => edge.id !== id))
  }

  const duplicateNode = (id: string) => {
    const source = nodes.find(node => node.id === id)

    if (!source) return

    const newId = `node-${crypto.randomUUID().slice(0, 8)}`

    const newNode: Node<WorkflowNodeData> = {
      ...source,
      id: newId,
      selected: false,
      position: { x: source.position.x + 40, y: source.position.y + 40 },
      data: { ...source.data, detail: { ...source.data.detail, id: nextStepId(nodes) } } as WorkflowNodeData
    }

    setNodes(current => [...current, newNode])
    setCanvasSelectedId(newId)
  }

  const promoteToAnchorMetric = (id: string) => {
    setNodes(current =>
      current.map(node => {
        if (!isMetricData(node.data)) return node

        if (node.id === id)
          return { ...node, data: { ...node.data, detail: { ...node.data.detail, role: 'north_star' } } }

        if (node.data.detail.role === 'north_star')
          return { ...node, data: { ...node.data, detail: { ...node.data.detail, role: 'kpi' } } }

        return node
      })
    )
  }

  const addMetric = () => {
    const id = `node-${crypto.randomUUID().slice(0, 8)}`

    const newNode: Node<WorkflowNodeData> = {
      id,
      type: 'workflowNode',
      position: { x: 360, y: Math.max(...nodes.map(node => node.position.y)) + 190 },
      data: {
        kind: 'metric',
        title: 'New metric',
        detail: metricMeta({ id: nextStepId(nodes), role: 'input' })
      }
    }

    setNodes(current => [...current, newNode])
    setCanvasSelectedId(undefined)
    setDraft(cloneNodeData(newNode.data))
    setDraftDrivenById(undefined)
    setDraftMoves(undefined)
    setSheet({ mode: 'create', draftNodeId: id })
  }

  // Seeds the sheet's draft state (node fields + Links tab selections) from the real, currently
  // saved node/edges - the form edits this snapshot in place until Save commits it for real.
  const startEdit = (nodeId: string, data: WorkflowNodeData) => {
    setDraft(cloneNodeData(data))
    setDraftDrivenById(edges.find(edge => edge.target === nodeId)?.source)

    const movesEdge = edges.find(edge => edge.source === nodeId && edge.type === 'correlation')

    setDraftMoves(
      movesEdge
        ? {
            targetId: movesEdge.target,
            coefficient: (movesEdge.data as CorrelationEdgeData | undefined)?.coefficient ?? 0
          }
        : undefined
    )
  }

  const setDrivenBy = (metricId: string, initiativeId: string) => {
    setEdges(current => [...current.filter(edge => edge.target !== metricId), drivenByEdge(initiativeId, metricId)])
  }

  const removeDrivenBy = (metricId: string) => {
    setEdges(current => current.filter(edge => edge.target !== metricId))
  }

  const setMoves = (inputId: string, targetId: string, coefficient: number) => {
    setEdges(current => [
      ...current.filter(edge => !(edge.source === inputId && edge.type === 'correlation')),
      correlationEdge(inputId, targetId, coefficient)
    ])
  }

  const clearDraft = () => {
    setDraft(null)
    setDraftDrivenById(undefined)
    setDraftMoves(undefined)
  }

  const cancelSheet = () => {
    if (sheet.mode === 'create') {
      setNodes(current => current.filter(node => node.id !== sheet.draftNodeId))
      setEdges(current =>
        current.filter(edge => edge.target !== sheet.draftNodeId && edge.source !== sheet.draftNodeId)
      )
    }

    clearDraft()
    setSheet({ mode: 'closed' })
  }

  const saveSheet = () => {
    const targetId = sheet.mode === 'create' ? sheet.draftNodeId : sheet.mode === 'edit' ? sheet.nodeId : undefined

    if (!draft || !targetId) {
      setSheet({ mode: 'closed' })

      return
    }

    updateNodeData(targetId, draft)

    if (isMetricData(draft)) {
      if (draftDrivenById) setDrivenBy(targetId, draftDrivenById)
      else removeDrivenBy(targetId)

      if (draft.detail.role === 'input' && draftMoves) {
        setMoves(targetId, draftMoves.targetId, draftMoves.coefficient)
      }
    }

    clearDraft()
    setSheet({ mode: 'closed' })
  }

  const resetLayout = () => {
    setNodes(initialNodes)
    setEdges(initialEdges)
    setSheet({ mode: 'closed' })
    setCanvasSelectedId(undefined)
  }

  const displayNodes = nodes.map(node => ({
    ...node,
    selected: node.id === (activeNodeId ?? canvasSelectedId),
    data: {
      ...node.data,
      period,
      actions: {
        onEdit: () => {
          startEdit(node.id, node.data)
          setSheet({ mode: 'edit', nodeId: node.id })
        },
        onPromote: isMetricData(node.data) ? () => promoteToAnchorMetric(node.id) : undefined,
        onDuplicate: () => duplicateNode(node.id),
        onDelete: () => deleteNode(node.id)
      } satisfies NodeActions
    }
  }))

  const selectedNodeId = activeNodeId ?? canvasSelectedId

  const displayEdges = edges.map(edge => ({
    ...edge,
    type: edge.type === 'correlation' ? 'correlation' : 'workflowEdge',
    data: {
      ...edge.data,
      onDelete: () => deleteEdge(edge.id),
      showDeleteButton: edge.source === selectedNodeId || edge.target === selectedNodeId
    }
  }))

  const initiativeCount = nodes.filter(node => node.data.kind === 'initiative').length
  const metricCount = nodes.filter(node => isMetricData(node.data)).length
  const correlationCount = edges.filter(edge => edge.type === 'correlation').length

  const initiativeItems = nodes
    .filter(node => node.data.kind === 'initiative')
    .map(node => ({ label: node.data.title, value: node.id }))

  const metricItems = nodes
    .filter(node => isMetricData(node.data))
    .map(node => ({ label: node.data.title, value: node.id }))

  return (
    <div className='bg-card flex h-full w-full flex-col overflow-hidden rounded-xl border'>
      <div className='flex shrink-0 flex-col gap-3 border-b px-4 py-3 lg:flex-row lg:items-center'>
        <div className='min-w-0 flex-1'>
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink href='#'>Maps</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbItem>
                <BreadcrumbPage>Activation Growth</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
          <p className='text-muted-foreground mt-1 flex items-center gap-2 text-xs'>
            {initiativeCount} initiatives, {metricCount} metrics · {correlationCount} correlations
          </p>
        </div>

        <div className='flex shrink-0 flex-wrap items-center gap-2'>
          <Tabs value={period} onValueChange={value => value && setPeriod(value as PeriodKey)}>
            <TabsList>
              {PERIOD_ITEMS.map(item => (
                <TabsTrigger key={item.value} value={item.value} className='text-xs'>
                  {item.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>

          <div className='flex w-full items-center gap-2 lg:w-auto'>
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

            <Button size='sm' onClick={addMetric}>
              <IconPlaceholder
                lucide='PlusIcon'
                tabler='IconPlus'
                hugeicons='PlusSignIcon'
                phosphor='PlusIcon'
                remixicon='RiAddLine'
              />
              Add metric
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
              <DropdownMenuContent align='end'>
                <DropdownMenuItem>Export map</DropdownMenuItem>
                <DropdownMenuItem>Duplicate map</DropdownMenuItem>
                <DropdownMenuItem>View history</DropdownMenuItem>
                <DropdownMenuItem variant='destructive'>Delete map</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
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
          onNodeClick={(_, node) => {
            startEdit(node.id, node.data)
            setSheet({ mode: 'edit', nodeId: node.id })
          }}
          onPaneClick={() => {
            cancelSheet()
            setCanvasSelectedId(undefined)
          }}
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
            <FlowToolbar mode={mode} setMode={setMode} onResetLayout={resetLayout} />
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
              <div className='flex shrink-0 items-center gap-2 border-b px-4 py-3'>
                <span
                  className={cn(
                    'flex size-8 shrink-0 items-center justify-center rounded-lg',
                    KIND_TILE_CLASSNAME[kindKey(formData)]
                  )}
                >
                  {KIND_ICON[kindKey(formData)]}
                </span>
                <div className='min-w-0 flex-1'>
                  <p className='truncate text-sm font-medium'>{formData.title}</p>
                </div>
                {isMetricData(formData) ? (
                  <Badge variant='outline' className='text-xs'>
                    {roleLabel(formData.detail.role)}
                  </Badge>
                ) : null}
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

              <Tabs defaultValue='settings' className='flex min-h-0 flex-1 flex-col'>
                <TabsList className='mx-4 mt-3 w-fit'>
                  <TabsTrigger value='settings'>Settings</TabsTrigger>
                  <TabsTrigger value='links'>Links</TabsTrigger>
                </TabsList>

                <TabsContent value='settings' className='min-h-0 flex-1 space-y-4 overflow-y-auto p-4'>
                  <div className='grid gap-1.5'>
                    <Label htmlFor='node-title' className='text-muted-foreground text-xs font-normal'>
                      Title
                    </Label>
                    <Input
                      id='node-title'
                      value={formData.title}
                      onChange={event => setDraft(current => current && { ...current, title: event.target.value })}
                    />
                  </div>

                  {isMetricData(formData) ? (
                    <MetricSettingsFields
                      detail={formData.detail}
                      onChange={detail => setDraft(current => current && ({ ...current, detail } as WorkflowNodeData))}
                    />
                  ) : (
                    <InitiativeSettingsFields
                      detail={formData.detail}
                      onChange={detail => setDraft(current => current && ({ ...current, detail } as WorkflowNodeData))}
                    />
                  )}
                </TabsContent>

                <TabsContent value='links' className='min-h-0 flex-1 space-y-5 overflow-y-auto p-4'>
                  {isMetricData(formData) ? (
                    <>
                      <div className='grid gap-2'>
                        <p className='text-muted-foreground text-xs font-medium'>Driven by</p>
                        <Select
                          items={initiativeItems}
                          value={draftDrivenById ?? ''}
                          onValueChange={next => setDraftDrivenById(next || undefined)}
                        >
                          <SelectTrigger className='w-full'>
                            <SelectValue placeholder='No initiative' />
                          </SelectTrigger>
                          <SelectContent alignItemWithTrigger={false}>
                            <SelectGroup>
                              {initiativeItems.map(item => (
                                <SelectItem key={item.value} value={item.value}>
                                  {item.label}
                                </SelectItem>
                              ))}
                            </SelectGroup>
                          </SelectContent>
                        </Select>
                      </div>

                      {formData.detail.role === 'input' ? (
                        <div className='grid gap-2'>
                          <p className='text-muted-foreground text-xs font-medium'>Moves</p>
                          <div className='flex gap-2'>
                            <Select
                              items={metricItems.filter(item => item.value !== activeNode.id)}
                              value={draftMoves?.targetId ?? ''}
                              onValueChange={next =>
                                next && setDraftMoves({ targetId: next, coefficient: draftMoves?.coefficient ?? 0 })
                              }
                            >
                              <SelectTrigger className='w-full'>
                                <SelectValue placeholder='No target' />
                              </SelectTrigger>
                              <SelectContent alignItemWithTrigger={false}>
                                <SelectGroup>
                                  {metricItems
                                    .filter(item => item.value !== activeNode.id)
                                    .map(item => (
                                      <SelectItem key={item.value} value={item.value}>
                                        {item.label}
                                      </SelectItem>
                                    ))}
                                </SelectGroup>
                              </SelectContent>
                            </Select>
                            <Input
                              type='number'
                              step='0.01'
                              className='w-24'
                              value={draftMoves?.coefficient ?? ''}
                              onChange={event =>
                                draftMoves?.targetId &&
                                setDraftMoves({
                                  targetId: draftMoves.targetId,
                                  coefficient: Number(event.target.value)
                                })
                              }
                            />
                          </div>
                        </div>
                      ) : (
                        <p className='text-muted-foreground text-xs leading-relaxed'>
                          This metric&apos;s correlation is set from the source side.
                        </p>
                      )}
                    </>
                  ) : (
                    <p className='text-muted-foreground text-xs leading-relaxed'>
                      Initiatives are the root of the map and have no incoming links.
                    </p>
                  )}
                </TabsContent>
              </Tabs>

              <div className='flex shrink-0 items-center justify-end gap-2 border-t px-4 py-3'>
                {sheet.mode === 'create' ? (
                  <Button variant='outline' size='sm' onClick={cancelSheet}>
                    Cancel
                  </Button>
                ) : null}
                <Button size='sm' onClick={saveSheet}>
                  Save metric
                </Button>
              </div>
            </div>
          </>
        ) : null}
      </div>
    </div>
  )
}

const MetricSettingsFields = ({ detail, onChange }: { detail: MetricMeta; onChange: (detail: MetricMeta) => void }) => (
  <>
    <div className='grid gap-1.5'>
      <Label htmlFor='node-role' className='text-muted-foreground text-xs font-normal'>
        Role
      </Label>
      <Select
        items={ROLE_ITEMS}
        value={detail.role}
        onValueChange={next => next && onChange({ ...detail, role: next as MetricRole })}
        disabled={detail.role === 'north_star'}
      >
        <SelectTrigger id='node-role' className='w-full'>
          <SelectValue />
        </SelectTrigger>
        <SelectContent alignItemWithTrigger={false}>
          <SelectGroup>
            {ROLE_ITEMS.map(item => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
      {detail.role === 'north_star' ? (
        <p className='text-muted-foreground text-xs'>Promote another metric to hand this role on.</p>
      ) : null}
    </div>

    <div className='grid grid-cols-2 gap-3'>
      <div className='grid gap-1.5'>
        <Label htmlFor='node-aggregation' className='text-muted-foreground text-xs font-normal'>
          Aggregation
        </Label>
        <Select
          items={AGGREGATION_ITEMS}
          value={detail.aggregation}
          onValueChange={next => next && onChange({ ...detail, aggregation: next as Aggregation })}
        >
          <SelectTrigger id='node-aggregation' className='w-full'>
            <SelectValue />
          </SelectTrigger>
          <SelectContent alignItemWithTrigger={false}>
            <SelectGroup>
              {AGGREGATION_ITEMS.map(item => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>

      <div className='grid gap-1.5'>
        <Label htmlFor='node-unit' className='text-muted-foreground text-xs font-normal'>
          Unit
        </Label>
        <Input
          id='node-unit'
          value={detail.unit}
          onChange={event => onChange({ ...detail, unit: event.target.value })}
        />
      </div>
    </div>

    <div className='grid gap-1.5'>
      <Label htmlFor='node-better-when' className='text-muted-foreground text-xs font-normal'>
        Better when
      </Label>
      <Select
        items={BETTER_WHEN_ITEMS}
        value={detail.betterWhen}
        onValueChange={next => next && onChange({ ...detail, betterWhen: next as BetterWhen })}
      >
        <SelectTrigger id='node-better-when' className='w-full'>
          <SelectValue />
        </SelectTrigger>
        <SelectContent alignItemWithTrigger={false}>
          <SelectGroup>
            {BETTER_WHEN_ITEMS.map(item => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
    </div>

    <div className='grid gap-2'>
      <div className='text-muted-foreground grid grid-cols-[1fr_5rem_4rem] gap-2 text-xs font-medium'>
        <span>Period</span>
        <span>Value</span>
        <span>Change %</span>
      </div>
      {PERIOD_ITEMS.map(item => (
        <div key={item.value} className='grid grid-cols-[1fr_5rem_4rem] items-center gap-2'>
          <span className='text-xs'>{PERIOD_LABEL[item.value]}</span>
          <Input
            type='number'
            value={detail.periods[item.value].value}
            onChange={event =>
              onChange({
                ...detail,
                periods: {
                  ...detail.periods,
                  [item.value]: { ...detail.periods[item.value], value: Number(event.target.value) }
                }
              })
            }
          />
          <Input
            type='number'
            step='0.1'
            value={detail.periods[item.value].changePercent}
            onChange={event =>
              onChange({
                ...detail,
                periods: {
                  ...detail.periods,
                  [item.value]: { ...detail.periods[item.value], changePercent: Number(event.target.value) }
                }
              })
            }
          />
        </div>
      ))}
    </div>

    <div className='grid gap-1.5'>
      <Label htmlFor='node-goal' className='text-muted-foreground text-xs font-normal'>
        Goal
      </Label>
      <Input
        id='node-goal'
        placeholder='Leave empty for no goal'
        value={detail.goal ?? ''}
        onChange={event => onChange({ ...detail, goal: event.target.value })}
      />
    </div>

    <div className='grid gap-1.5'>
      <Label htmlFor='node-goal-progress' className='text-muted-foreground text-xs font-normal'>
        Goal progress %
      </Label>
      <Input
        id='node-goal-progress'
        type='number'
        value={detail.goalProgress ?? 0}
        onChange={event => onChange({ ...detail, goalProgress: Number(event.target.value) })}
      />
    </div>
  </>
)

const InitiativeSettingsFields = ({
  detail,
  onChange
}: {
  detail: InitiativeMeta
  onChange: (detail: InitiativeMeta) => void
}) => (
  <>
    <div className='grid gap-1.5'>
      <Label htmlFor='node-status' className='text-muted-foreground text-xs font-normal'>
        Status
      </Label>
      <Select
        items={STATUS_ITEMS}
        value={detail.status}
        onValueChange={next => next && onChange({ ...detail, status: next as InitiativeStatus })}
      >
        <SelectTrigger id='node-status' className='w-full'>
          <SelectValue />
        </SelectTrigger>
        <SelectContent alignItemWithTrigger={false}>
          <SelectGroup>
            {STATUS_ITEMS.map(item => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
    </div>

    <div className='grid gap-1.5'>
      <Label htmlFor='node-progress' className='text-muted-foreground text-xs font-normal'>
        Progress %
      </Label>
      <Input
        id='node-progress'
        type='number'
        min={0}
        max={100}
        value={detail.progress}
        onChange={event => onChange({ ...detail, progress: Number(event.target.value) })}
      />
    </div>

    <div className='grid gap-1.5'>
      <Label htmlFor='node-owner' className='text-muted-foreground text-xs font-normal'>
        Owner
      </Label>
      <Input
        id='node-owner'
        value={detail.owner}
        onChange={event => onChange({ ...detail, owner: event.target.value })}
      />
    </div>

    <div className='grid gap-1.5'>
      <Label htmlFor='node-open-count' className='text-muted-foreground text-xs font-normal'>
        Open count
      </Label>
      <Input
        id='node-open-count'
        type='number'
        min={0}
        value={detail.openCount}
        onChange={event => onChange({ ...detail, openCount: Number(event.target.value) })}
      />
    </div>
  </>
)

const FlowToolbar = ({
  mode,
  setMode,
  onResetLayout
}: {
  mode: 'select' | 'pan'
  setMode: (mode: 'select' | 'pan') => void
  onResetLayout: () => void
}) => {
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
      <Button variant='ghost' size='icon-sm' aria-label='Reset layout' onClick={onResetLayout}>
        <IconPlaceholder
          lucide='RotateCcwIcon'
          tabler='IconRotate'
          hugeicons='RefreshIcon'
          phosphor='ArrowCounterClockwiseIcon'
          remixicon='RiRefreshLine'
        />
      </Button>
    </div>
  )
}

function Workflow05() {
  return (
    <ReactFlowProvider>
      <WorkflowBuilder />
    </ReactFlowProvider>
  )
}

export default Workflow05
