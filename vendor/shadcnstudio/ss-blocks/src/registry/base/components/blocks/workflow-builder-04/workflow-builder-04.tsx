'use client'

import { Fragment, useEffect, useRef, useState } from 'react'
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
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'

type AppId = 'paypal' | 'fivetran' | 'claude' | 'discord' | 'hubspot' | 'asana' | 'custom_code'
type AppCategory = 'trigger' | 'data' | 'ai' | 'action' | 'code'

type AppLibraryEntry = {
  id: AppId
  label: string
  category: AppCategory

  // IconPlaceholder's icon-name props must be string literals at their JSX call site - the
  // registry install step statically scans for them, and a dynamic reference (spreading strings
  // from this object into IconPlaceholder props elsewhere) breaks that scan with "Expected the
  // module specifier to be a string literal". Store a pre-built element instead.
  icon: ReactNode
  swatchClassName: string
}

const APP_LIBRARY: AppLibraryEntry[] = [
  {
    id: 'paypal',
    label: 'PayPal',
    category: 'trigger',
    icon: (
      <img
        src='https://cdn.shadcnstudio.com/ss-assets/brand-logo/paypal-icon.png'
        alt='PayPal'
        className='size-5 object-contain'
      />
    ),
    swatchClassName: 'bg-muted'
  },
  {
    id: 'fivetran',
    label: 'Fivetran',
    category: 'data',
    icon: (
      <img
        src='https://cdn.shadcnstudio.com/ss-assets/brand-logo/fivetran-icon-circle.png'
        alt='Fivetran'
        className='size-5 object-contain'
      />
    ),
    swatchClassName: 'bg-muted'
  },
  {
    id: 'claude',
    label: 'Claude Sonnet 5',
    category: 'ai',
    icon: (
      <img
        src='https://cdn.shadcnstudio.com/ss-assets/brand-logo/claude-icon.png'
        alt='Claude Sonnet 5'
        className='size-5 object-contain'
      />
    ),
    swatchClassName: 'bg-muted'
  },
  {
    id: 'discord',
    label: 'Discord',
    category: 'action',
    icon: (
      <img
        src='https://cdn.shadcnstudio.com/ss-assets/brand-logo/discord-icon.png'
        alt='Discord'
        className='size-5 object-contain'
      />
    ),
    swatchClassName: 'bg-muted'
  },
  {
    id: 'hubspot',
    label: 'HubSpot',
    category: 'action',
    icon: (
      <img
        src='https://cdn.shadcnstudio.com/ss-assets/brand-logo/hubspot-icon-logo.png'
        alt='HubSpot'
        className='size-5 object-contain'
      />
    ),
    swatchClassName: 'bg-muted'
  },
  {
    id: 'asana',
    label: 'Asana',
    category: 'action',
    icon: (
      <img
        src='https://cdn.shadcnstudio.com/ss-assets/brand-logo/asana-icon-circle.png'
        alt='Asana'
        className='size-5 object-contain'
      />
    ),
    swatchClassName: 'bg-muted'
  },
  {
    id: 'custom_code',
    label: 'Custom Code',
    category: 'code',
    icon: (
      <IconPlaceholder
        lucide='CodeIcon'
        tabler='IconCode'
        hugeicons='CodeIcon'
        phosphor='CodeSimpleIcon'
        remixicon='RiCodeLine'
      />
    ),
    swatchClassName: 'bg-muted text-muted-foreground'
  }
]

const APP_ITEMS = APP_LIBRARY.map(app => ({ label: app.label, value: app.id }))

const appById = (id: AppId) => APP_LIBRARY.find(app => app.id === id) ?? APP_LIBRARY[0]

type BranchOutcome = { id: string; label: string }
type BranchSettings = { outcomes: BranchOutcome[]; takenOutcomeId: string }
type PlainSettings = { title: string; detail: string }

type NodeStatus = 'idle' | 'success' | 'failed' | 'not_taken' | 'upstream_skipped'
type SeedResult = { status: 'success' | 'failed'; text: string }

type NodeMeta = {
  id: string
  detail: string
  result?: SeedResult
  status?: NodeStatus
}

type NodeActions = {
  onAddConnected: (handle?: string) => void
  onEdit: () => void
  onDuplicate: () => void
  onDelete: () => void
}

type WorkflowNodeData = {
  kind: 'trigger' | 'action' | 'branch'
  appId: AppId
  title: string
  settings: PlainSettings | BranchSettings
  meta: NodeMeta
  actions?: NodeActions
}

const DEFAULT_OUTCOMES: BranchOutcome[] = [
  { id: 'healthy', label: 'Healthy' },
  { id: 'at_risk', label: 'At risk' },
  { id: 'cancel_intent', label: 'Cancel intent' }
]

type ModelId = 'opus-5' | 'sonnet-5' | 'haiku-4.5'

const MODEL_ITEMS: { label: string; value: ModelId }[] = [
  { label: 'Opus 5', value: 'opus-5' },
  { label: 'Sonnet 5', value: 'sonnet-5' },
  { label: 'Haiku 4.5', value: 'haiku-4.5' }
]

const CLAUDE_MODEL_LABEL: Record<ModelId, string> = {
  'opus-5': 'Claude Opus 5',
  'sonnet-5': 'Claude Sonnet 5',
  'haiku-4.5': 'Claude Haiku 4.5'
}

const isBranchSettings = (settings: PlainSettings | BranchSettings): settings is BranchSettings =>
  'outcomes' in settings

const FIT_VIEW_OPTIONS = { padding: 0.15, minZoom: 0.75, maxZoom: 1 }
const CLAUDE_LOGO_URL = 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/claude-icon.png'

const handleClassName = '!size-1 !rounded-full !border-2 !border-foreground/50 !bg-foreground/50 transition-colors'

const edgeMarker = { type: MarkerType.ArrowClosed, width: 16, height: 16, color: 'var(--muted-foreground)' }
const branchLabelStyle = { fill: 'var(--muted-foreground)', fontSize: 12, fontWeight: 500 }
const branchLabelBgStyle = { fill: 'var(--background)', stroke: 'var(--border)' }

// IconPlaceholder's icon-name props must be string literals at their JSX call site - see the note
// on AppLibraryEntry.icon above. Each status's icon is pre-built here (with the className already
// baked in) so no dynamic prop spreading happens at the usage site.
const STATUS_META: Record<NodeStatus, { className: string; icon: ReactNode }> = {
  idle: {
    className: 'text-muted-foreground',
    icon: (
      <IconPlaceholder
        lucide='ClockIcon'
        tabler='IconClock'
        hugeicons='Clock02Icon'
        phosphor='ClockIcon'
        remixicon='RiTimeLine'
        className='size-3.5 shrink-0'
      />
    )
  },
  success: {
    className: 'text-emerald-600 dark:text-emerald-400',
    icon: (
      <IconPlaceholder
        lucide='CircleCheckIcon'
        tabler='IconCircleCheck'
        hugeicons='CheckmarkCircle02Icon'
        phosphor='CheckCircleIcon'
        remixicon='RiCheckboxCircleLine'
        className='size-3.5 shrink-0'
      />
    )
  },
  failed: {
    className: 'text-destructive',
    icon: (
      <IconPlaceholder
        lucide='CircleXIcon'
        tabler='IconCircleX'
        hugeicons='Cancel01Icon'
        phosphor='XCircleIcon'
        remixicon='RiCloseCircleLine'
        className='size-3.5 shrink-0'
      />
    )
  },
  not_taken: {
    className: 'text-muted-foreground',
    icon: (
      <IconPlaceholder
        lucide='MinusIcon'
        tabler='IconMinus'
        hugeicons='MinusSignIcon'
        phosphor='MinusIcon'
        remixicon='RiSubtractLine'
        className='size-3.5 shrink-0'
      />
    )
  },
  upstream_skipped: {
    className: 'text-muted-foreground',
    icon: (
      <IconPlaceholder
        lucide='MinusIcon'
        tabler='IconMinus'
        hugeicons='MinusSignIcon'
        phosphor='MinusIcon'
        remixicon='RiSubtractLine'
        className='size-3.5 shrink-0'
      />
    )
  }
}

const statusText = (status: NodeStatus, meta: NodeMeta) => {
  if (status === 'idle') return 'No test run yet'
  if (status === 'not_taken') return 'Branch not taken'
  if (status === 'upstream_skipped') return 'Upstream skipped'

  return meta.result?.text ?? '—'
}

const branchHandlePosition = (index: number, total: number) => `${((index + 1) / (total + 1)) * 100}%`

const NodeMenu = ({ actions }: { actions: NodeActions | undefined }) => (
  <DropdownMenu>
    <DropdownMenuTrigger
      render={
        <Button
          variant='ghost'
          size='icon-sm'
          aria-label='Step options'
          className='nodrag shrink-0'
          onClick={event => event.stopPropagation()}
        />
      }
    >
      <IconPlaceholder
        lucide='MoreHorizontalIcon'
        tabler='IconDots'
        hugeicons='MoreHorizontalCircle01Icon'
        phosphor='DotsThreeIcon'
        remixicon='RiMoreLine'
      />
    </DropdownMenuTrigger>
    <DropdownMenuContent align='end' className='w-40'>
      <DropdownMenuItem
        onClick={event => {
          event.stopPropagation()
          actions?.onAddConnected()
        }}
      >
        Add connected step
      </DropdownMenuItem>
      <DropdownMenuItem
        onClick={event => {
          event.stopPropagation()
          actions?.onEdit()
        }}
      >
        Edit step
      </DropdownMenuItem>
      <DropdownMenuItem
        onClick={event => {
          event.stopPropagation()
          actions?.onDuplicate()
        }}
      >
        Duplicate step
      </DropdownMenuItem>
      <DropdownMenuItem
        variant='destructive'
        onClick={event => {
          event.stopPropagation()
          actions?.onDelete()
        }}
      >
        Delete step
      </DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
)

const WorkflowNode = ({ data, selected }: NodeProps<Node<WorkflowNodeData>>) => {
  const app = appById(data.appId)
  const status = data.meta.status ?? 'idle'
  const meta = STATUS_META[status]

  return (
    <div className='relative flex w-72 flex-col'>
      {data.kind !== 'trigger' && <Handle type='target' position={Position.Top} className={handleClassName} />}

      <div
        className={cn(
          'bg-card flex flex-col overflow-hidden rounded-xl border shadow-sm transition-colors',
          selected && 'border-primary ring-primary/20 ring-2'
        )}
      >
        <div className='flex items-start gap-3 p-3'>
          <span className={cn('flex size-10 shrink-0 items-center justify-center rounded-lg', app.swatchClassName)}>
            {app.icon}
          </span>
          <div className='min-w-0 flex-1 leading-tight'>
            <p className='truncate text-sm font-medium'>{data.title}</p>
            <p className='text-muted-foreground truncate text-xs'>{data.meta.detail}</p>
          </div>
          <NodeMenu actions={data.actions} />
        </div>

        <div
          className={cn(
            'bg-muted/40 flex items-center gap-1.5 border-t px-3 py-2 text-xs transition-colors duration-300',
            meta.className
          )}
        >
          {meta.icon}
          <span className='truncate'>{statusText(status, data.meta)}</span>
        </div>
      </div>

      {data.kind === 'branch' && isBranchSettings(data.settings) ? (
        <>
          {data.settings.outcomes.map((outcome, index, outcomes) => (
            <Handle
              key={outcome.id}
              id={outcome.id}
              type='source'
              position={Position.Bottom}
              style={{ left: branchHandlePosition(index, outcomes.length) }}
              className={handleClassName}
            />
          ))}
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

const defaultMeta = (overrides?: Partial<NodeMeta>): NodeMeta => ({
  id: 'step_0',
  detail: '',
  ...overrides
})

const branchEdge = (source: string, target: string, outcome?: BranchOutcome) =>
  ({
    id: `${source}->${target}${outcome ? `-${outcome.id}` : ''}`,
    source,
    target,
    markerEnd: edgeMarker,
    ...(outcome
      ? {
          sourceHandle: outcome.id,
          label: outcome.label,
          labelStyle: branchLabelStyle,
          labelBgStyle: branchLabelBgStyle,
          labelBgPadding: [6, 3] as [number, number],
          labelBgBorderRadius: 4
        }
      : {})
  }) satisfies Edge

const initialNodes: Node<WorkflowNodeData>[] = [
  {
    id: 'trigger',
    type: 'workflowNode',
    position: { x: 0, y: 0 },
    data: {
      kind: 'trigger',
      appId: 'paypal',
      title: 'PayPal',
      settings: { title: 'PayPal', detail: 'Subscription renews in 7 days' },
      meta: defaultMeta({
        id: 'step_1',
        detail: 'Subscription renews in 7 days',
        result: { status: 'success', text: 'sub_4471 · USD 89/mo' }
      })
    }
  },
  {
    id: 'branch',
    type: 'workflowNode',
    position: { x: 0, y: 190 },
    data: {
      kind: 'branch',
      appId: 'claude',
      title: 'Claude Sonnet 5',
      settings: { outcomes: DEFAULT_OUTCOMES, takenOutcomeId: 'at_risk' },
      meta: defaultMeta({
        id: 'step_2',
        detail: 'Assesses renewal risk',
        result: { status: 'success', text: '2,015 tokens · USD 0.034' }
      })
    }
  },
  {
    id: 'healthy-log',
    type: 'workflowNode',
    position: { x: -340, y: 380 },
    data: {
      kind: 'action',
      appId: 'fivetran',
      title: 'Fivetran',
      settings: { title: 'Fivetran', detail: 'Syncs healthy account score' },
      meta: defaultMeta({ id: 'step_3', detail: 'Syncs healthy account score' })
    }
  },
  {
    id: 'at-risk-email',
    type: 'workflowNode',
    position: { x: 0, y: 380 },
    data: {
      kind: 'action',
      appId: 'hubspot',
      title: 'HubSpot',
      settings: { title: 'HubSpot', detail: 'Sends a check-in email' },
      meta: defaultMeta({
        id: 'step_4',
        detail: 'Sends a check-in email',
        result: { status: 'success', text: 'Delivered · Opened 2x' }
      })
    }
  },
  {
    id: 'cancel-flag',
    type: 'workflowNode',
    position: { x: 340, y: 380 },
    data: {
      kind: 'action',
      appId: 'fivetran',
      title: 'Fivetran',
      settings: { title: 'Fivetran', detail: 'Flags cancellation risk' },
      meta: defaultMeta({ id: 'step_5', detail: 'Flags cancellation risk' })
    }
  },
  {
    id: 'healthy-discord',
    type: 'workflowNode',
    position: { x: -340, y: 570 },
    data: {
      kind: 'action',
      appId: 'discord',
      title: 'Discord',
      settings: { title: 'Discord', detail: 'Posts to #customer-wins' },
      meta: defaultMeta({ id: 'step_6', detail: 'Posts to #customer-wins' })
    }
  },
  {
    id: 'at-risk-task',
    type: 'workflowNode',
    position: { x: 0, y: 570 },
    data: {
      kind: 'action',
      appId: 'asana',
      title: 'Asana',
      settings: { title: 'Asana', detail: 'Creates a CS follow-up task' },
      meta: defaultMeta({
        id: 'step_7',
        detail: 'Creates a CS follow-up task',
        result: { status: 'failed', text: 'API error · Retry queued' }
      })
    }
  },
  {
    id: 'cancel-task',
    type: 'workflowNode',
    position: { x: 340, y: 570 },
    data: {
      kind: 'action',
      appId: 'asana',
      title: 'Asana',
      settings: { title: 'Asana', detail: 'Assigns to retention specialist' },
      meta: defaultMeta({ id: 'step_8', detail: 'Assigns to retention specialist' })
    }
  }
]

const initialEdges: Edge[] = [
  { id: 'trigger->branch', source: 'trigger', target: 'branch', markerEnd: edgeMarker },
  branchEdge('branch', 'healthy-log', DEFAULT_OUTCOMES[0]),
  branchEdge('branch', 'at-risk-email', DEFAULT_OUTCOMES[1]),
  branchEdge('branch', 'cancel-flag', DEFAULT_OUTCOMES[2]),
  { id: 'healthy-log->healthy-discord', source: 'healthy-log', target: 'healthy-discord', markerEnd: edgeMarker },
  { id: 'at-risk-email->at-risk-task', source: 'at-risk-email', target: 'at-risk-task', markerEnd: edgeMarker },
  { id: 'cancel-flag->cancel-task', source: 'cancel-flag', target: 'cancel-task', markerEnd: edgeMarker }
]

type SheetState =
  | { mode: 'closed' }
  | { mode: 'create'; draftNodeId: string; sourceNodeId?: string }
  | { mode: 'edit'; nodeId: string }

type RunState = { status: 'idle' | 'running' | 'done'; revealedIds: string[] }

const REVEAL_DELAY_MS = 450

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

const bfsOrderFromTrigger = (nodes: Node<WorkflowNodeData>[], edges: Edge[]) => {
  const targets = new Set(edges.map(edge => edge.target))
  const roots = nodes.filter(node => !targets.has(node.id)).map(node => node.id)
  const visited = new Set<string>()
  const order: string[] = []
  const queue = [...roots]

  while (queue.length) {
    const current = queue.shift()!

    if (visited.has(current)) continue
    visited.add(current)
    order.push(current)

    edges.filter(edge => edge.source === current).forEach(edge => queue.push(edge.target))
  }

  return order
}

const computeSkippedNodeIds = (nodes: Node<WorkflowNodeData>[], edges: Edge[]) => {
  const skipped = new Map<string, 'not_taken' | 'upstream_skipped'>()
  const branch = nodes.find(node => node.data.kind === 'branch')

  if (!branch || !isBranchSettings(branch.data.settings)) return skipped

  const { outcomes, takenOutcomeId } = branch.data.settings
  const untakenHandles = outcomes.filter(outcome => outcome.id !== takenOutcomeId).map(outcome => outcome.id)

  const directChildren = edges.filter(
    edge => edge.source === branch.id && untakenHandles.includes(edge.sourceHandle ?? '')
  )

  const queue: string[] = []

  directChildren.forEach(edge => {
    skipped.set(edge.target, 'not_taken')
    queue.push(edge.target)
  })

  while (queue.length) {
    const current = queue.shift()!

    edges
      .filter(edge => edge.source === current)
      .forEach(edge => {
        if (!skipped.has(edge.target)) {
          skipped.set(edge.target, 'upstream_skipped')
          queue.push(edge.target)
        }
      })
  }

  return skipped
}

function WorkflowBuilder() {
  const updateNodeInternals = useUpdateNodeInternals()
  const { x: viewportX, y: viewportY, zoom: viewportZoom } = useViewport()
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes)
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges)
  const [sheet, setSheet] = useState<SheetState>({ mode: 'closed' })
  const [draft, setDraft] = useState<WorkflowNodeData | null>(null)
  const [canvasSelectedId, setCanvasSelectedId] = useState<string>()
  const [mode, setMode] = useState<'select' | 'pan'>('select')
  const [model, setModel] = useState<ModelId>('sonnet-5')
  const [runState, setRunState] = useState<RunState>({ status: 'idle', revealedIds: [] })
  const runTimeouts = useRef<ReturnType<typeof setTimeout>[]>([])

  useEffect(() => {
    return () => runTimeouts.current.forEach(clearTimeout)
  }, [])

  useEffect(() => {
    setNodes(current =>
      current.map(node =>
        node.data.kind === 'branch' ? { ...node, data: { ...node.data, title: CLAUDE_MODEL_LABEL[model] } } : node
      )
    )
  }, [model, setNodes])

  const activeNodeId = sheet.mode === 'closed' ? undefined : sheet.mode === 'create' ? sheet.draftNodeId : sheet.nodeId
  const activeNode = nodes.find(node => node.id === activeNodeId)
  const formData = draft ?? activeNode?.data

  const updateNodeData = (id: string, patch: Partial<WorkflowNodeData>) =>
    setNodes(current => current.map(node => (node.id === id ? { ...node, data: { ...node.data, ...patch } } : node)))

  const runTest = () => {
    runTimeouts.current.forEach(clearTimeout)
    runTimeouts.current = []

    if (runState.status !== 'idle') {
      setRunState({ status: 'idle', revealedIds: [] })

      return
    }

    const order = bfsOrderFromTrigger(nodes, edges)

    setRunState({ status: 'running', revealedIds: [] })

    order.forEach((nodeId, index) => {
      const timeout = setTimeout(
        () => {
          setRunState(current => ({
            status: index === order.length - 1 ? 'done' : 'running',
            revealedIds: [...current.revealedIds, nodeId]
          }))
        },
        REVEAL_DELAY_MS * (index + 1)
      )

      runTimeouts.current.push(timeout)
    })
  }

  const isValidConnection = (connection: Connection | Edge) =>
    connection.source !== connection.target &&
    !edges.some(edge => edge.source === connection.source && edge.target === connection.target)

  const onConnect = (connection: Connection) => {
    setEdges(current =>
      addEdge(
        {
          ...connection,
          markerEnd: edgeMarker,
          ...(connection.sourceHandle
            ? {
                label: DEFAULT_OUTCOMES.find(o => o.id === connection.sourceHandle)?.label,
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
    setEdges(current => current.filter(edge => edge.id !== id))
  }

  // Only patches the draft - the real node (and its edges/handles) aren't touched until Save.
  const applyAppTypeToDraft = (appId: AppId) => {
    const app = appById(appId)

    setDraft(current => {
      if (!current) return current

      const isBranch = appId === 'claude' && current.kind !== 'trigger'

      return {
        ...current,
        kind: isBranch ? 'branch' : current.kind === 'trigger' ? 'trigger' : 'action',
        appId,
        title: app.label,
        settings: isBranch
          ? { outcomes: DEFAULT_OUTCOMES, takenOutcomeId: DEFAULT_OUTCOMES[0].id }
          : { title: app.label, detail: current.meta.detail }
      }
    })
  }

  const getChainTail = (): { node: Node<WorkflowNodeData>; handle?: string } => {
    const candidates: { node: Node<WorkflowNodeData>; handle?: string }[] = []

    nodes.forEach(node => {
      if (node.data.kind === 'branch' && isBranchSettings(node.data.settings)) {
        node.data.settings.outcomes.forEach(outcome => {
          if (!edges.some(edge => edge.source === node.id && edge.sourceHandle === outcome.id)) {
            candidates.push({ node, handle: outcome.id })
          }
        })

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

  const addStep = (sourceNodeId?: string, explicitOutcomeId?: string) => {
    const id = `node-${crypto.randomUUID().slice(0, 8)}`
    const source = sourceNodeId ? nodes.find(node => node.id === sourceNodeId) : undefined
    const anchor = source ?? getChainTail().node
    const tail = sourceNodeId ? getChainTail() : undefined
    const handle = explicitOutcomeId ?? (sourceNodeId && anchor.data.kind === 'branch' ? tail?.handle : undefined)

    const outcome =
      handle && isBranchSettings(anchor.data.settings)
        ? anchor.data.settings.outcomes.find(o => o.id === handle)
        : undefined

    const outcomeIndex =
      outcome && isBranchSettings(anchor.data.settings) ? anchor.data.settings.outcomes.indexOf(outcome) : 0

    const outcomeTotal = isBranchSettings(anchor.data.settings) ? anchor.data.settings.outcomes.length : 1
    const xOffset = outcome ? (outcomeIndex - (outcomeTotal - 1) / 2) * 340 : 0

    const newNode: Node<WorkflowNodeData> = {
      id,
      type: 'workflowNode',
      position: sourceNodeId
        ? { x: anchor.position.x + xOffset, y: anchor.position.y + 190 }
        : { x: 0, y: Math.max(...nodes.map(node => node.position.y)) + 250 },
      data: {
        kind: 'action',
        appId: 'custom_code',
        title: 'New step',
        settings: { title: 'New step', detail: '' },
        meta: defaultMeta({ id: nextStepId(nodes), detail: 'Not configured yet' })
      }
    }

    setNodes(current => [...current, newNode])

    if (sourceNodeId) setEdges(current => [...current, branchEdge(sourceNodeId, id, outcome)])

    setCanvasSelectedId(undefined)
    setDraft(cloneNodeData(newNode.data))
    setSheet({ mode: 'create', draftNodeId: id, sourceNodeId })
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
      data: {
        ...source.data,
        settings: JSON.parse(JSON.stringify(source.data.settings)),
        meta: { ...source.data.meta, id: nextStepId(nodes), result: undefined }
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

    const original = nodes.find(node => node.id === targetId)
    const wasBranch = original?.data.kind === 'branch'
    const isBranch = draft.kind === 'branch'

    updateNodeData(targetId, draft)

    if (wasBranch !== isBranch) {
      // The outcome handles (branch) and the single generic handle (non-branch) are mutually
      // exclusive handle sets - any outgoing edge from before the switch points at a handle id
      // that no longer exists on this node, so it has to go rather than dangle.
      setEdges(current => current.filter(edge => edge.source !== targetId))
      updateNodeInternals(targetId)
    }

    setDraft(null)
    setSheet({ mode: 'closed' })
  }

  const displayNodes = nodes.map(node => {
    const status: NodeStatus = !runState.revealedIds.includes(node.id)
      ? 'idle'
      : (computeSkippedNodeIds(nodes, edges).get(node.id) ?? node.data.meta.result?.status ?? 'success')

    return {
      ...node,
      selected: node.id === (activeNodeId ?? canvasSelectedId),
      data: {
        ...node.data,
        meta: { ...node.data.meta, status },
        actions: {
          onAddConnected: () => addStep(node.id),
          onEdit: () => {
            setDraft(cloneNodeData(node.data))
            setSheet({ mode: 'edit', nodeId: node.id })
          },
          onDuplicate: () => duplicateNode(node.id),
          onDelete: () => deleteNode(node.id)
        } satisfies NodeActions
      }
    }
  })

  const selectedNodeId = activeNodeId ?? canvasSelectedId

  const displayEdges = edges.map(edge => {
    const targetRevealed = runState.revealedIds.includes(edge.target)

    return {
      ...edge,
      type: 'workflowEdge',
      style: { ...edge.style, strokeDasharray: targetRevealed ? undefined : '6 4' },
      data: {
        ...edge.data,
        onDelete: () => deleteEdge(edge.id),
        showDeleteButton: edge.source === selectedNodeId || edge.target === selectedNodeId
      }
    }
  })

  const leafNodes = nodes.filter(node => node.data.kind !== 'branch' && !edges.some(edge => edge.source === node.id))

  // Branch nodes are excluded from `leafNodes` above (they have multiple outcome handles, not one
  // generic source), so each still-unconnected outcome gets its own "add step" marker instead.
  const unconnectedOutcomes = nodes.flatMap(node => {
    if (node.data.kind !== 'branch' || !isBranchSettings(node.data.settings)) return []

    const { outcomes } = node.data.settings

    return outcomes
      .map((outcome, index) => ({ node, outcome, index, total: outcomes.length }))
      .filter(({ outcome }) => !edges.some(edge => edge.source === node.id && edge.sourceHandle === outcome.id))
  })

  // The rightmost leaf (ties broken by lowest position) - "last column, bottom-most node" -
  // so the header's Add step button extends that lane instead of dropping a disconnected node.
  const lastColumnLeaf = leafNodes.reduce<Node<WorkflowNodeData> | undefined>((last, node) => {
    if (!last) return node
    if (node.position.x !== last.position.x) return node.position.x > last.position.x ? node : last

    return node.position.y > last.position.y ? node : last
  }, undefined)

  const totalSteps = nodes.length
  const branchNode = nodes.find(node => node.data.kind === 'branch')

  const totalPaths =
    branchNode && isBranchSettings(branchNode.data.settings) ? branchNode.data.settings.outcomes.length : 0

  return (
    <div className='bg-card flex h-full w-full flex-col overflow-hidden rounded-xl border'>
      <div className='flex shrink-0 flex-col gap-3 border-b px-4 py-3 lg:flex-row lg:items-center'>
        <div className='min-w-0 flex-1'>
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink href='#'>Agents</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage>Renewal Risk Agent</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
          <p className='text-muted-foreground mt-1 flex items-center gap-2 text-xs'>
            {totalSteps} steps, {totalPaths} paths
            <Badge variant='outline' className='text-xs'>
              Draft 4
            </Badge>
          </p>
        </div>

        <div className='flex shrink-0 flex-wrap items-center gap-2'>
          <DropdownMenu>
            <DropdownMenuTrigger render={<Button variant='outline' size='sm' />}>
              <img src={CLAUDE_LOGO_URL} alt='Claude' className='size-3.5' />
              {MODEL_ITEMS.find(item => item.value === model)?.label}
              <IconPlaceholder
                lucide='ChevronDownIcon'
                tabler='IconChevronDown'
                hugeicons='ArrowDown01Icon'
                phosphor='CaretDownIcon'
                remixicon='RiArrowDownSLine'
                className='size-3.5'
              />
            </DropdownMenuTrigger>
            <DropdownMenuContent align='end'>
              {MODEL_ITEMS.map(item => (
                <DropdownMenuItem key={item.value} onClick={() => setModel(item.value)} className='justify-between'>
                  {item.label}
                  {item.value === model ? (
                    <IconPlaceholder
                      lucide='CheckIcon'
                      tabler='IconCheck'
                      hugeicons='Tick02Icon'
                      phosphor='CheckIcon'
                      remixicon='RiCheckLine'
                      className='size-3.5'
                    />
                  ) : null}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          <Button size='sm' variant='outline' onClick={() => addStep(lastColumnLeaf?.id)}>
            <IconPlaceholder
              lucide='PlusIcon'
              tabler='IconPlus'
              hugeicons='PlusSignIcon'
              phosphor='PlusIcon'
              remixicon='RiAddLine'
            />
            Add step
          </Button>

          <Button size='sm' onClick={runTest} disabled={runState.status === 'running'}>
            <IconPlaceholder
              lucide='PlayIcon'
              tabler='IconPlayerPlay'
              hugeicons='PlayIcon'
              phosphor='PlayIcon'
              remixicon='RiPlayLine'
            />
            Run test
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
          onNodeClick={(_, node) => {
            setDraft(cloneNodeData(node.data))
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
            <FlowToolbar mode={mode} setMode={setMode} />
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

        <div className='pointer-events-none absolute inset-0 overflow-hidden'>
          {leafNodes.map(node => (
            <Fragment key={node.id}>
              <div
                aria-hidden='true'
                className='border-border absolute w-px border-l border-dashed'
                style={{
                  left: viewportX + (node.position.x + 144) * viewportZoom,
                  top: viewportY + (node.position.y + 96) * viewportZoom,
                  height: 34 * viewportZoom
                }}
              />
              <div
                className='absolute'
                style={{
                  left: viewportX + (node.position.x + 144) * viewportZoom,
                  top: viewportY + (node.position.y + 130) * viewportZoom,
                  transform: `translate(-50%, -50%) scale(${viewportZoom})`
                }}
              >
                <Button
                  variant='outline'
                  size='icon-sm'
                  aria-label='Add step'
                  className='bg-card pointer-events-auto rounded-full'
                  onClick={() => addStep(node.id)}
                >
                  <IconPlaceholder
                    lucide='PlusIcon'
                    tabler='IconPlus'
                    hugeicons='PlusSignIcon'
                    phosphor='PlusIcon'
                    remixicon='RiAddLine'
                    className='size-4'
                  />
                </Button>
              </div>
            </Fragment>
          ))}

          {unconnectedOutcomes.map(({ node, outcome, index, total }) => {
            const xPixel = ((index + 1) / (total + 1)) * 288

            return (
              <Fragment key={outcome.id}>
                <div
                  aria-hidden='true'
                  className='border-border absolute w-px border-l border-dashed'
                  style={{
                    left: viewportX + (node.position.x + xPixel) * viewportZoom,
                    top: viewportY + (node.position.y + 96) * viewportZoom,
                    height: 34 * viewportZoom
                  }}
                />
                <div
                  className='absolute'
                  style={{
                    left: viewportX + (node.position.x + xPixel) * viewportZoom,
                    top: viewportY + (node.position.y + 130) * viewportZoom,
                    transform: `translate(-50%, -50%) scale(${viewportZoom})`
                  }}
                >
                  <Button
                    variant='outline'
                    size='icon-sm'
                    aria-label={`Add step for ${outcome.label}`}
                    className='bg-card pointer-events-auto rounded-full'
                    onClick={() => addStep(node.id, outcome.id)}
                  >
                    <IconPlaceholder
                      lucide='PlusIcon'
                      tabler='IconPlus'
                      hugeicons='PlusSignIcon'
                      phosphor='PlusIcon'
                      remixicon='RiAddLine'
                      className='size-4'
                    />
                  </Button>
                </div>
              </Fragment>
            )
          })}
        </div>

        {sheet.mode !== 'closed' && activeNode && formData ? (
          <>
            <div className='absolute inset-0 z-10 bg-black/50 lg:hidden' onClick={cancelSheet} aria-hidden='true' />

            <div className='bg-card absolute inset-y-0 right-0 z-20 flex w-full flex-col border-l shadow-lg sm:w-[min(24rem,90vw)]'>
              <div className='flex shrink-0 items-center gap-2 border-b px-4 py-3'>
                <div className='min-w-0 flex-1'>
                  <p className='truncate text-sm font-medium'>{formData.title}</p>
                  <p className='text-muted-foreground truncate text-xs'>
                    {appById(formData.appId).label} · {formData.meta.id}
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
                <div className='grid gap-1.5'>
                  <Label htmlFor='step-title' className='text-muted-foreground text-xs font-normal'>
                    Title
                  </Label>
                  <Input
                    id='step-title'
                    value={formData.title}
                    onChange={event => setDraft(current => current && { ...current, title: event.target.value })}
                  />
                </div>

                <div className='grid gap-1.5'>
                  <Label htmlFor='step-detail' className='text-muted-foreground text-xs font-normal'>
                    Detail
                  </Label>
                  <Input
                    id='step-detail'
                    placeholder='Not configured yet'
                    value={formData.meta.detail}
                    onChange={event =>
                      setDraft(
                        current => current && { ...current, meta: { ...current.meta, detail: event.target.value } }
                      )
                    }
                  />
                </div>

                <div className='grid gap-1.5'>
                  <Label htmlFor='step-app' className='text-muted-foreground text-xs font-normal'>
                    App
                  </Label>
                  <Select
                    items={APP_ITEMS}
                    value={formData.appId}
                    onValueChange={next => next && applyAppTypeToDraft(next as AppId)}
                    disabled={formData.kind === 'trigger'}
                  >
                    <SelectTrigger id='step-app' className='w-full'>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent alignItemWithTrigger={false}>
                      <SelectGroup>
                        {APP_ITEMS.map(item => (
                          <SelectItem key={item.value} value={item.value}>
                            {item.label}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className='flex shrink-0 items-center justify-end gap-2 border-t px-4 py-3'>
                {sheet.mode === 'create' ? (
                  <Button variant='outline' size='sm' onClick={cancelSheet}>
                    Cancel
                  </Button>
                ) : null}
                <Button size='sm' onClick={saveSheet}>
                  Save step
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

function Workflow04() {
  return (
    <ReactFlowProvider>
      <WorkflowBuilder />
    </ReactFlowProvider>
  )
}

export default Workflow04
