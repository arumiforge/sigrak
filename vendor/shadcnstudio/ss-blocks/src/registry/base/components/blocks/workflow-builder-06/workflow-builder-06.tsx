'use client'

import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'

import type { Connection, Edge, EdgeProps, EdgeTypes, Node, NodeProps, NodeTypes } from '@xyflow/react'
import {
  addEdge,
  Background,
  BackgroundVariant,
  BaseEdge,
  getSmoothStepPath,
  Handle,
  MarkerType,
  MiniMap,
  NodeToolbar,
  Panel,
  Position,
  ReactFlow,
  ReactFlowProvider,
  useConnection,
  useEdgesState,
  useNodesState,
  useReactFlow,
  useViewport
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'

import { motion } from 'motion/react'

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
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'

type TaskStatus = 'success' | 'failed' | 'blocked' | 'waiting' | 'running' | 'idle'

type FieldDef = { key: string; label: string; value: string }

type NodeActions = {
  onApprove?: () => void
  onEdit?: () => void
  onDuplicate?: () => void
  onRerun?: () => void
  onDelete?: () => void
  onAddConnection?: () => void
  onRemoveConnection?: () => void
}

type TaskNodeData = {
  kind: 'task'
  title: string
  subtitle: string
  status: TaskStatus
  icon: ReactNode
  service: string
  fields: FieldDef[]
  isTrigger?: boolean
  dimmed?: boolean
  actions?: NodeActions
}

type SubNodeData = {
  kind: 'sub'
  title: string
  category: string
  icon: ReactNode
  fields: FieldDef[]
  dimmed?: boolean
  actions?: { onEdit?: () => void; onDuplicate?: () => void; onDelete?: () => void }
}

type WorkflowNodeData = TaskNodeData | SubNodeData

const BRAND_CDN = 'https://cdn.shadcnstudio.com/ss-assets/brand-logo'
const AVATAR_CDN = 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar'

const handleClassName = '!size-1.5 !rounded-full !border-0 !bg-foreground transition-opacity duration-150'

// Connector dots stay invisible until there's a reason to look for them - hovering their node, or
// dragging a connection line from elsewhere (so every potential drop target lights up at once).
const handleVisibilityClass = (visible: boolean) => (visible ? 'opacity-100' : 'opacity-0')

const edgeMarker = { type: MarkerType.ArrowClosed, width: 12, height: 12, color: 'var(--muted-foreground)' }
const FIT_VIEW_OPTIONS = { padding: 0.2, minZoom: 0.6, maxZoom: 1 }

const INITIAL_VIEW_OPTIONS = { padding: 0.2, minZoom: 1, maxZoom: 1 }

// The sheet is open by default (on `publish-notes`) and sits on top of the canvas as a ~384px
// (24rem) wide overlay. fitView's own `padding` option can't compensate for it - once minZoom and
// maxZoom are pinned to the same value, fitView centers purely on the full container width and
// ignores asymmetric padding entirely, so the diagram still renders shifted right of the area
// actually visible beside the sheet. Nudging the viewport left by half the sheet's width after the
// initial fit corrects for that.
const SHEET_WIDTH_PX = 384

// Kept in sync with the beam animation's duration below, so the beam completes its single pass
// right as the "running" state resolves - a seamless handoff instead of an abrupt mid-loop cut.
const RUN_DURATION_MS = 1800

// IconPlaceholder's icon-name props must be string literals at their JSX call site - the
// registry install step statically scans for them, and a dynamic reference (spreading strings
// from a lookup object into IconPlaceholder props elsewhere) breaks that scan with "Expected the
// module specifier to be a string literal". Store pre-built elements instead.
const GITHUB_ICON = (
  <>
    <img src={`${BRAND_CDN}/github-icon.png`} alt='GitHub' className='size-6 object-contain dark:hidden' />
    <img src={`${BRAND_CDN}/github-white.png`} alt='GitHub' className='hidden size-6 object-contain dark:block' />
  </>
)

const NOTION_ICON = (
  <>
    <img src={`${BRAND_CDN}/notion-icon.png`} alt='Notion' className='size-6 object-contain dark:hidden' />
    <img src={`${BRAND_CDN}/notion-white.png`} alt='Notion' className='hidden size-6 object-contain dark:block' />
  </>
)

const FIGMA_ICON = <img src={`${BRAND_CDN}/figma-icon.png`} alt='Figma' className='size-6 object-contain' />

const SLACK_ICON = <img src={`${BRAND_CDN}/slack-icon.png`} alt='Slack' className='size-6 object-contain' />

const ZAP_ICON = (
  <IconPlaceholder
    lucide='ZapIcon'
    tabler='IconBolt'
    hugeicons='FlashIcon'
    phosphor='LightningIcon'
    remixicon='RiFlashlightLine'
  />
)

const FILTER_ICON = (
  <IconPlaceholder
    lucide='FilterIcon'
    tabler='IconFilter'
    hugeicons='FilterIcon'
    phosphor='FunnelIcon'
    remixicon='RiFilterLine'
  />
)

const SCALE_ICON = (
  <IconPlaceholder
    lucide='ScaleIcon'
    tabler='IconScale'
    hugeicons='BalanceScaleIcon'
    phosphor='ScalesIcon'
    remixicon='RiScalesLine'
  />
)

const GLOBE_ICON = (
  <IconPlaceholder
    lucide='GlobeIcon'
    tabler='IconWorld'
    hugeicons='Globe02Icon'
    phosphor='GlobeIcon'
    remixicon='RiGlobalLine'
  />
)

const PLUG_ICON = (
  <IconPlaceholder
    lucide='PlugIcon'
    tabler='IconPlug'
    hugeicons='Plug01Icon'
    phosphor='PlugIcon'
    remixicon='RiPlug3Line'
  />
)

const SHIELD_ICON = (
  <IconPlaceholder
    lucide='ShieldCheckIcon'
    tabler='IconShieldCheck'
    hugeicons='ShieldCheck'
    phosphor='ShieldCheckIcon'
    remixicon='RiShieldCheckLine'
  />
)

const CPU_ICON = (
  <IconPlaceholder lucide='CpuIcon' tabler='IconCpu' hugeicons='CpuIcon' phosphor='CpuIcon' remixicon='RiCpuLine' />
)

const CODE_ICON = (
  <IconPlaceholder
    lucide='CodeIcon'
    tabler='IconCode'
    hugeicons='CodeIcon'
    phosphor='CodeIcon'
    remixicon='RiCodeLine'
  />
)

const SERVICE_OPTIONS: { value: string; label: string; icon: ReactNode }[] = [
  { value: 'github', label: 'GitHub', icon: GITHUB_ICON },
  { value: 'figma', label: 'Figma', icon: FIGMA_ICON },
  { value: 'notion', label: 'Notion', icon: NOTION_ICON },
  { value: 'slack', label: 'Slack', icon: SLACK_ICON },
  { value: 'schedule', label: 'Schedule', icon: ZAP_ICON },
  { value: 'custom-code', label: 'Custom Code', icon: CODE_ICON }
]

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

const RERUN_ICON = (
  <IconPlaceholder
    lucide='RotateCcwIcon'
    tabler='IconRotate'
    hugeicons='RefreshIcon'
    phosphor='ArrowCounterClockwiseIcon'
    remixicon='RiRefreshLine'
    className='size-3.5'
  />
)

const DUPLICATE_ICON = (
  <IconPlaceholder
    lucide='CopyIcon'
    tabler='IconCopy'
    hugeicons='CopyIcon'
    phosphor='CopyIcon'
    remixicon='RiFileCopyLine'
    className='size-3.5'
  />
)

const ADD_CONNECTION_ICON = (
  <IconPlaceholder
    lucide='PlusIcon'
    tabler='IconPlus'
    hugeicons='PlusSignIcon'
    phosphor='PlusIcon'
    remixicon='RiAddLine'
    className='size-3.5'
  />
)

const STOP_ICON = (
  <IconPlaceholder
    lucide='CircleStopIcon'
    tabler='IconSquare'
    hugeicons='StopCircleIcon'
    phosphor='StopCircleIcon'
    remixicon='RiStopCircleLine'
    className='size-3.5'
  />
)

const REMOVE_CONNECTION_ICON = (
  <IconPlaceholder
    lucide='MinusIcon'
    tabler='IconMinus'
    hugeicons='MinusSignIcon'
    phosphor='MinusIcon'
    remixicon='RiSubtractLine'
    className='size-3.5'
  />
)

const DELETE_ICON = (
  <IconPlaceholder
    lucide='Trash2Icon'
    tabler='IconTrash'
    hugeicons='Delete02Icon'
    phosphor='TrashIcon'
    remixicon='RiDeleteBinLine'
    className='size-3.5'
  />
)

const STATUS_META: Record<TaskStatus, { ring: string; glyph: ReactNode; glyphClass: string }> = {
  success: {
    ring: 'border-emerald-600 dark:border-emerald-400',
    glyph: (
      <IconPlaceholder
        lucide='CheckIcon'
        tabler='IconCheck'
        hugeicons='Tick02Icon'
        phosphor='CheckIcon'
        remixicon='RiCheckLine'
        strokeWidth={2.5}
        className='block size-3 text-white'
      />
    ),
    glyphClass: 'bg-emerald-600 dark:bg-emerald-500 border-2 border-card'
  },
  failed: {
    ring: 'border-destructive',
    glyph: (
      <IconPlaceholder
        lucide='XIcon'
        tabler='IconX'
        hugeicons='Cancel01Icon'
        phosphor='XIcon'
        remixicon='RiCloseLine'
        strokeWidth={2.5}
        className='block size-3 text-white'
      />
    ),
    glyphClass: 'bg-destructive border-2 border-card'
  },
  waiting: {
    ring: 'border-amber-600 dark:border-amber-400',
    glyph: (
      <IconPlaceholder
        lucide='ClockIcon'
        tabler='IconClock'
        hugeicons='Clock02Icon'
        phosphor='ClockIcon'
        remixicon='RiTimeLine'
        strokeWidth={2.5}
        className='block size-3 text-white'
      />
    ),
    glyphClass: 'bg-amber-600 dark:bg-amber-500 border-2 border-card'
  },
  running: { ring: 'border-sky-500 dark:border-sky-400', glyph: null, glyphClass: '' },
  blocked: { ring: 'border-muted-foreground', glyph: null, glyphClass: '' },
  idle: { ring: 'border-muted-foreground', glyph: null, glyphClass: '' }
}

const STATUS_LABEL: Record<TaskStatus, string> = {
  success: 'Succeeded',
  failed: 'Failed',
  waiting: 'Awaiting Approval',
  running: 'Running',
  blocked: 'Blocked',
  idle: 'Idle'
}

const STATUS_BADGE_CLASS: Record<TaskStatus, string> = {
  success: 'bg-emerald-600/15 text-emerald-600 dark:text-emerald-400',
  failed: 'bg-destructive/15 text-destructive',
  waiting: 'bg-amber-600/15 text-amber-600 dark:text-amber-400',
  running: 'bg-sky-500/15 text-sky-500 dark:text-sky-400',
  blocked: 'bg-muted text-muted-foreground',
  idle: 'bg-muted text-muted-foreground'
}

// Left/Right handles default to centering on the whole node's bounding box (w-24, 96px), which is
// wider than the icon tile itself (size-16, 64px) once the title/subtitle/Approve button stack
// under it - pin them to the icon square's own edges/center instead so connecting lines meet the
// logo flush, without a visible gap or drifting below it.
const ICON_CENTER_PX = 32
const ICON_SIDE_INSET_PX = 12

const ToolbarIconButton = ({
  label,
  icon,
  isDestructive,
  onClick
}: {
  label: string
  icon: ReactNode
  isDestructive?: boolean
  onClick: () => void
}) => (
  <Button
    variant='ghost'
    size='icon-sm'
    aria-label={label}
    className={cn('size-7 rounded-full', isDestructive && 'hover:text-destructive')}
    onClick={event => {
      event.stopPropagation()
      onClick()
    }}
  >
    {icon}
  </Button>
)

const TaskNode = ({ data, selected }: NodeProps<Node<TaskNodeData>>) => {
  const [isHovered, setIsHovered] = useState(false)
  const hideTimeoutRef = useRef<ReturnType<typeof setTimeout>>(undefined)
  const meta = STATUS_META[data.status]
  const connectionInProgress = useConnection(state => state.inProgress)
  const showHandles = handleVisibilityClass(isHovered || connectionInProgress)

  const showToolbar = () => {
    clearTimeout(hideTimeoutRef.current)
    setIsHovered(true)
  }

  const hideToolbarWithDelay = () => {
    hideTimeoutRef.current = setTimeout(() => setIsHovered(false), 300)
  }

  return (
    <div
      className={cn(
        'flex w-24 flex-col items-center gap-1.5 pb-1.5 text-center transition-opacity duration-300',
        data.dimmed && 'opacity-35'
      )}
      onMouseEnter={showToolbar}
      onMouseLeave={hideToolbarWithDelay}
    >
      <NodeToolbar
        isVisible={selected || isHovered}
        position={Position.Top}
        className='bg-card mb-1 flex items-center gap-0.5 rounded-full border p-1 shadow-lg'
        onMouseEnter={showToolbar}
        onMouseLeave={hideToolbarWithDelay}
      >
        <ToolbarIconButton label='Edit task' icon={EDIT_ICON} onClick={() => data.actions?.onEdit?.()} />
        <ToolbarIconButton label='Rerun task' icon={RERUN_ICON} onClick={() => data.actions?.onRerun?.()} />
        <ToolbarIconButton
          label='Remove connection'
          icon={REMOVE_CONNECTION_ICON}
          onClick={() => data.actions?.onRemoveConnection?.()}
        />
        <ToolbarIconButton
          label='Add connection'
          icon={ADD_CONNECTION_ICON}
          onClick={() => data.actions?.onAddConnection?.()}
        />
        <ToolbarIconButton label='Duplicate task' icon={DUPLICATE_ICON} onClick={() => data.actions?.onDuplicate?.()} />
        <ToolbarIconButton
          label='Delete task'
          icon={DELETE_ICON}
          isDestructive
          onClick={() => data.actions?.onDelete?.()}
        />
      </NodeToolbar>

      {!data.isTrigger && (
        <Handle
          type='target'
          position={Position.Left}
          style={{ top: ICON_CENTER_PX, left: ICON_SIDE_INSET_PX }}
          className={cn(handleClassName, showHandles)}
        />
      )}

      <div className='relative'>
        <div
          className={cn(
            'bg-card flex size-16 items-center justify-center rounded-xl border shadow-sm transition-colors',
            meta.ring
          )}
        >
          {data.icon}
        </div>
        {meta.glyph ? (
          <span
            className={cn(
              'absolute -bottom-2 left-1/2 flex size-5 -translate-x-1/2 items-center justify-center rounded-full',
              meta.glyphClass
            )}
          >
            {meta.glyph}
          </span>
        ) : null}
      </div>

      <p className='w-full truncate text-xs font-medium'>{data.title}</p>
      <p
        className={cn(
          '-mt-1 w-full truncate text-[11px]',
          data.status === 'failed' ? 'text-destructive' : 'text-muted-foreground'
        )}
      >
        {data.subtitle}
      </p>

      {data.status === 'waiting' ? (
        <Button
          size='sm'
          className='h-6 px-2 text-[11px]'
          onClick={event => {
            event.stopPropagation()
            data.actions?.onApprove?.()
          }}
        >
          Approve
        </Button>
      ) : null}

      <Handle
        type='source'
        position={Position.Right}
        style={{ top: ICON_CENTER_PX, right: ICON_SIDE_INSET_PX }}
        className={cn(handleClassName, showHandles)}
      />
      <Handle id='sub' type='source' position={Position.Bottom} className={cn(handleClassName, showHandles)} />
    </div>
  )
}

const SubNode = ({ data, selected }: NodeProps<Node<SubNodeData>>) => {
  const [isHovered, setIsHovered] = useState(false)
  const hideTimeoutRef = useRef<ReturnType<typeof setTimeout>>(undefined)
  const showHandles = handleVisibilityClass(isHovered)

  const showToolbar = () => {
    clearTimeout(hideTimeoutRef.current)
    setIsHovered(true)
  }

  const hideToolbarWithDelay = () => {
    hideTimeoutRef.current = setTimeout(() => setIsHovered(false), 300)
  }

  return (
    <div
      className={cn(
        'flex w-20 flex-col items-center gap-1 pb-1.5 text-center transition-opacity duration-300',
        data.dimmed && 'opacity-35'
      )}
      onMouseEnter={showToolbar}
      onMouseLeave={hideToolbarWithDelay}
    >
      <NodeToolbar
        isVisible={selected || isHovered}
        position={Position.Top}
        className='bg-card mb-1 flex items-center gap-0.5 rounded-full border p-1 shadow-lg'
        onMouseEnter={showToolbar}
        onMouseLeave={hideToolbarWithDelay}
      >
        <ToolbarIconButton label='Edit reference' icon={EDIT_ICON} onClick={() => data.actions?.onEdit?.()} />
        <ToolbarIconButton
          label='Duplicate reference'
          icon={DUPLICATE_ICON}
          onClick={() => data.actions?.onDuplicate?.()}
        />
        <ToolbarIconButton
          label='Remove reference'
          icon={DELETE_ICON}
          isDestructive
          onClick={() => data.actions?.onDelete?.()}
        />
      </NodeToolbar>

      <Handle
        type='target'
        position={Position.Top}
        isConnectable={false}
        className={cn(handleClassName, showHandles)}
      />
      <span className='bg-card text-foreground flex size-11 items-center justify-center rounded-full border shadow-lg'>
        {data.icon}
      </span>
      <div className='flex w-full flex-col items-center gap-0'>
        <p className='w-full truncate text-[11px] font-medium'>{data.title}</p>
        <p className='text-muted-foreground w-full truncate text-[10px]'>{data.category}</p>
      </div>
      <Handle
        type='source'
        position={Position.Bottom}
        isConnectable={false}
        className={cn(handleClassName, showHandles)}
      />
    </div>
  )
}

type RowEdgeData = { animated?: boolean }

// Traces the same bent path xyflow's own smoothstep edge would draw, then optionally overlays a
// short moving dash on top of it (pathLength-normalized, so it follows the path's bends exactly
// rather than just sliding across the bounding box) to show data actively flowing while the
// source/target task is running.
const RowEdge = ({
  id,
  sourceX,
  sourceY,
  sourcePosition,
  targetX,
  targetY,
  targetPosition,
  style,
  markerEnd,
  label,
  labelStyle,
  labelBgStyle,
  labelBgPadding,
  labelBgBorderRadius,
  data
}: EdgeProps<Edge<RowEdgeData>>) => {
  const [edgePath] = getSmoothStepPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
    borderRadius: 16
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
      {data?.animated ? (
        <motion.path
          d={edgePath}
          className='stroke-sky-500 dark:stroke-sky-400'
          fill='none'
          strokeWidth={2}
          strokeLinecap='round'
          pathLength={1}
          strokeDasharray='0.1 1'
          initial={{ strokeDashoffset: 0 }}
          animate={{ strokeDashoffset: -1 }}
          transition={{ duration: RUN_DURATION_MS / 1000, ease: 'linear' }}
        />
      ) : null}
    </>
  )
}

const edgeTypes: EdgeTypes = { runningEdge: RowEdge }

const nodeTypes: NodeTypes = { taskNode: TaskNode, subNode: SubNode }

const taskNode = (
  id: string,
  position: { x: number; y: number },
  data: Omit<TaskNodeData, 'kind'>
): Node<WorkflowNodeData> => ({ id, type: 'taskNode', position, data: { kind: 'task', ...data } })

const subNode = (
  id: string,
  position: { x: number; y: number },
  data: Omit<SubNodeData, 'kind'>
): Node<WorkflowNodeData> => ({
  id,
  type: 'subNode',
  position,
  data: { kind: 'sub', ...data }
})

const rowEdge = (source: string, target: string, label?: string): Edge<RowEdgeData> => ({
  id: `${source}->${target}`,
  source,
  target,
  type: 'runningEdge',
  markerEnd: edgeMarker,
  style: { stroke: 'var(--muted-foreground)', strokeWidth: 1 },
  label,
  labelStyle: { fontSize: 11, fill: 'var(--foreground)' },
  labelBgStyle: { fill: 'var(--card)', stroke: 'var(--border)' },
  labelBgPadding: [6, 3],
  labelBgBorderRadius: 6
})

const dottedEdge = (source: string, target: string, sourceHandle?: string): Edge => ({
  id: `${source}->${target}`,
  source,
  sourceHandle,
  target,
  type: 'straight',
  style: { stroke: 'var(--muted-foreground)', strokeWidth: 1, strokeDasharray: '3 3' }
})

const initialNodes: Node<WorkflowNodeData>[] = [
  taskNode(
    'trigger',
    { x: 0, y: 190 },
    {
      title: 'Release cut',
      subtitle: 'Fridays 16:00 UTC',
      status: 'success',
      icon: ZAP_ICON,
      service: 'schedule',
      fields: [{ key: 'schedule', label: 'Schedule', value: '0 16 * * FRI' }],
      isTrigger: true
    }
  ),
  taskNode(
    'extract-github',
    { x: 280, y: 0 },
    {
      title: 'extract_commits',
      subtitle: '2m 05s',
      status: 'success',
      icon: GITHUB_ICON,
      service: 'github',
      fields: [{ key: 'source', label: 'Source', value: 'GitHub REST API' }]
    }
  ),
  taskNode(
    'extract-figma',
    { x: 280, y: 380 },
    {
      title: 'extract_design_log',
      subtitle: '1m 30s',
      status: 'success',
      icon: FIGMA_ICON,
      service: 'figma',
      fields: [{ key: 'source', label: 'Source', value: 'Figma Webhooks API' }]
    }
  ),
  subNode(
    'sub-main-repo',
    { x: 280, y: 130 },
    {
      title: 'main_repo',
      category: 'Connection',
      icon: PLUG_ICON,
      fields: [
        { key: 'repo', label: 'Repository', value: 'org/web-app' },
        { key: 'branch', label: 'Branch', value: 'main' }
      ]
    }
  ),
  subNode(
    'sub-design-files',
    { x: 280, y: 510 },
    {
      title: 'design_files',
      category: 'Connection',
      icon: PLUG_ICON,
      fields: [{ key: 'project', label: 'Figma project', value: 'Design System' }]
    }
  ),

  taskNode(
    'merge',
    { x: 560, y: 190 },
    {
      title: 'merge_changelog',
      subtitle: '55s',
      status: 'success',
      icon: FILTER_ICON,
      service: 'custom-code',
      fields: [{ key: 'key', label: 'Merge key', value: 'pull_request_id' }]
    }
  ),
  subNode(
    'sub-unique-entries',
    { x: 560, y: 320 },
    {
      title: 'unique_entries',
      category: 'Test',
      icon: SHIELD_ICON,
      fields: [{ key: 'assertion', label: 'Assertion', value: 'entry_id is unique' }]
    }
  ),

  taskNode(
    'validate',
    { x: 840, y: 0 },
    {
      title: 'reconcile_changelog',
      subtitle: 'Entry mismatch',
      status: 'failed',
      icon: SCALE_ICON,
      service: 'custom-code',
      fields: [{ key: 'strategy', label: 'Strategy', value: 'exact-match' }]
    }
  ),
  subNode(
    'sub-style-guide',
    { x: 840, y: 130 },
    {
      title: 'style_guide',
      category: 'Model',
      icon: CPU_ICON,
      fields: [{ key: 'model', label: 'Model', value: 'style-guide-v2' }]
    }
  ),

  taskNode(
    'publish-notes',
    { x: 840, y: 380 },
    {
      title: 'publish_release_notes',
      subtitle: 'Awaiting Approval',
      status: 'waiting',
      icon: NOTION_ICON,
      service: 'notion',
      fields: [
        { key: 'workspace', label: 'workspace', value: 'Docs Team' },
        { key: 'approver', label: 'approver', value: 'docs-lead' }
      ]
    }
  ),

  taskNode(
    'build-docs',
    { x: 1120, y: 0 },
    {
      title: 'build_docs_site',
      subtitle: 'Blocked upstream',
      status: 'blocked',
      icon: GLOBE_ICON,
      service: 'custom-code',
      fields: [{ key: 'destination', label: 'Destination', value: 'docs.example.com' }]
    }
  ),
  taskNode(
    'notify-eng',
    { x: 1120, y: 380 },
    {
      title: 'notify_engineering',
      subtitle: 'Holds for Approval',
      status: 'idle',
      icon: SLACK_ICON,
      service: 'slack',
      fields: [{ key: 'channel', label: 'Channel', value: '#eng-releases' }]
    }
  )
]

const initialEdges: Edge[] = [
  rowEdge('trigger', 'extract-github'),
  rowEdge('trigger', 'extract-figma'),
  dottedEdge('extract-github', 'sub-main-repo', 'sub'),
  dottedEdge('extract-figma', 'sub-design-files', 'sub'),
  rowEdge('extract-github', 'merge', '142 commits'),
  rowEdge('extract-figma', 'merge', '38 files'),
  dottedEdge('merge', 'sub-unique-entries', 'sub'),
  rowEdge('merge', 'validate', '96 entries'),
  rowEdge('merge', 'publish-notes', '61 entries'),
  dottedEdge('validate', 'sub-style-guide', 'sub'),
  rowEdge('validate', 'build-docs'),
  rowEdge('publish-notes', 'notify-eng')
]

const STATUS_SUMMARY = [
  {
    key: 'failed',
    label: 'Failed',
    showLabel: true,
    count: 1,
    className: 'bg-destructive/15 text-destructive',
    icon: (
      <IconPlaceholder
        lucide='XIcon'
        tabler='IconX'
        hugeicons='Cancel01Icon'
        phosphor='XIcon'
        remixicon='RiCloseLine'
        className='size-3'
      />
    )
  },
  {
    key: 'queued',
    label: 'Queued',
    count: 2,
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
  {
    key: 'running',
    label: 'Running',
    count: 1,
    className: 'bg-amber-600/15 text-amber-600 dark:text-amber-400',
    icon: (
      <IconPlaceholder
        lucide='CircleDotIcon'
        tabler='IconCircleDot'
        hugeicons='RadioButtonIcon'
        phosphor='RadioButtonIcon'
        remixicon='RiRecordCircleLine'
        className='size-3'
      />
    )
  },
  {
    key: 'succeeded',
    label: 'Succeeded',
    count: 4,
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
  }
] as const

const nextTaskId = (nodes: Node<WorkflowNodeData>[]) => {
  const numbers = nodes.map(node => Number(node.id.replace('task-', '')) || 0)

  return `task-${Math.max(0, ...numbers) + 1}`
}

type SheetState = { mode: 'closed' } | { mode: 'edit'; nodeId: string }

const findDefaultSheetNode = () => {
  const node = initialNodes.find(item => item.id === 'publish-notes')

  return node && node.data.kind === 'task' ? node.data : undefined
}

const ConnectionGroup = ({
  title,
  edges,
  nodes,
  getPeerId,
  onRemove,
  candidates,
  onAdd
}: {
  title: string
  edges: Edge[]
  nodes: Node<WorkflowNodeData>[]
  getPeerId: (edge: Edge) => string
  onRemove: (edgeId: string) => void
  candidates: Node<WorkflowNodeData>[]
  onAdd: (peerId: string) => void
}) => {
  return (
    <div>
      <p className='text-muted-foreground mb-2 text-xs font-medium tracking-wide uppercase'>{title}</p>
      {edges.length === 0 ? (
        <p className='text-muted-foreground text-xs'>Nothing wired</p>
      ) : (
        <div className='flex flex-col gap-1.5'>
          {edges.map(edge => {
            const peer = nodes.find(node => node.id === getPeerId(edge))

            return (
              <div
                key={edge.id}
                className='bg-muted/40 flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-xs'
              >
                {peer ? (
                  <span className='flex size-5 shrink-0 items-center justify-center'>{peer.data.icon}</span>
                ) : null}
                <span className='min-w-0 flex-1 truncate'>{peer?.data.title ?? getPeerId(edge)}</span>
                {edge.label ? <span className='text-muted-foreground'>{edge.label}</span> : null}
                <Button
                  variant='ghost'
                  size='icon-sm'
                  aria-label='Remove connection'
                  className='hover:text-destructive size-6'
                  onClick={() => onRemove(edge.id)}
                >
                  <IconPlaceholder
                    lucide='XIcon'
                    tabler='IconX'
                    hugeicons='Cancel01Icon'
                    phosphor='XIcon'
                    remixicon='RiCloseLine'
                    className='size-3'
                  />
                </Button>
              </div>
            )
          })}
        </div>
      )}

      {candidates.length > 0 ? (
        <Select value='' onValueChange={next => next && onAdd(next)}>
          <SelectTrigger className='mt-2 h-8 w-full text-xs'>
            <SelectValue placeholder='Add connection…' />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {candidates.map(node => (
                <SelectItem key={node.id} value={node.id}>
                  <span className='flex items-center gap-2'>
                    <span className='flex size-4 shrink-0 items-center justify-center'>{node.data.icon}</span>
                    {node.data.title}
                  </span>
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      ) : null}
    </div>
  )
}

function WorkflowBuilder() {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes)
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges)
  const [sheet, setSheet] = useState<SheetState>({ mode: 'edit', nodeId: 'publish-notes' })
  const [mode, setMode] = useState<'select' | 'pan'>('select')
  const [draftTitle, setDraftTitle] = useState(() => findDefaultSheetNode()?.title ?? '')
  const [draftFields, setDraftFields] = useState<FieldDef[]>(() => findDefaultSheetNode()?.fields ?? [])
  const [draftService, setDraftService] = useState(() => findDefaultSheetNode()?.service ?? 'custom-code')
  const [isRunningAll, setIsRunningAll] = useState(false)
  const [pendingTaskIds, setPendingTaskIds] = useState<Set<string>>(new Set())
  const runTimeouts = useRef<ReturnType<typeof setTimeout>[]>([])
  const flowWrapperRef = useRef<HTMLDivElement>(null)
  const runFinalState = useRef<Map<string, { status: TaskStatus; subtitle: string }>>(new Map())

  useEffect(() => {
    const timeouts = runTimeouts.current

    return () => timeouts.forEach(clearTimeout)
  }, [])

  const setTaskStatus = (id: string, status: TaskStatus, subtitle: string) =>
    setNodes(current =>
      current.map(node =>
        node.id === id && node.data.kind === 'task' ? { ...node, data: { ...node.data, status, subtitle } } : node
      )
    )

  const activeNode = sheet.mode === 'edit' ? nodes.find(node => node.id === sheet.nodeId) : undefined

  const openSheet = (nodeId: string, data: TaskNodeData | SubNodeData) => {
    setSheet({ mode: 'edit', nodeId })
    setDraftTitle(data.title)
    setDraftFields(data.fields)
    setDraftService(data.kind === 'task' ? data.service : 'custom-code')
  }

  const cancelSheet = () => setSheet({ mode: 'closed' })

  const saveTask = () => {
    if (sheet.mode !== 'edit') return

    setNodes(current =>
      current.map(node =>
        node.id === sheet.nodeId
          ? node.data.kind === 'task'
            ? {
                ...node,
                data: {
                  ...node.data,
                  title: draftTitle,
                  fields: draftFields,
                  service: draftService,
                  icon: SERVICE_OPTIONS.find(option => option.value === draftService)?.icon ?? node.data.icon
                }
              }
            : { ...node, data: { ...node.data, title: draftTitle, fields: draftFields } }
          : node
      )
    )
    cancelSheet()
  }

  const approveTask = (id: string) => {
    setTaskStatus(id, 'running', 'Running')
    runTimeouts.current.push(setTimeout(() => setTaskStatus(id, 'success', 'Approved'), RUN_DURATION_MS))
  }

  const rerunTask = (id: string) => {
    setTaskStatus(id, 'running', 'Running')
    runTimeouts.current.push(setTimeout(() => setTaskStatus(id, 'success', 'Just now'), RUN_DURATION_MS))
  }

  // Groups every task (including the trigger) into dependency layers - BFS over the main
  // task->task edges, ignoring dotted sub-node links - so a full run can animate one layer at a
  // time left to right, matching how a real DAG executes: the trigger fires first, sibling
  // branches run together, and downstream steps wait for every upstream input.
  const getTaskLayers = () => {
    const taskNodes = nodes.filter((node): node is Node<TaskNodeData> => node.data.kind === 'task')
    const mainEdges = edges.filter(edge => edge.type === 'runningEdge')
    const incoming = new Map<string, string[]>()

    taskNodes.forEach(node => incoming.set(node.id, []))
    mainEdges.forEach(edge => incoming.get(edge.target)?.push(edge.source))

    const resolved = new Set<string>()
    let remaining = taskNodes.map(node => node.id)
    const layers: string[][] = []

    while (remaining.length > 0) {
      const ready = remaining.filter(id => (incoming.get(id) ?? []).every(source => resolved.has(source)))

      if (ready.length === 0) break

      layers.push(ready)
      ready.forEach(id => resolved.add(id))
      remaining = remaining.filter(id => !ready.includes(id))
    }

    return layers
  }

  const runWorkflow = (dryRun = false) => {
    if (isRunningAll) return

    // Flattened in dependency order rather than run layer-by-layer in parallel - a real pipeline
    // only has so much capacity, so sibling branches still animate one task at a time.
    const sequence = getTaskLayers().flat()

    // A dry run never actually fails/blocks downstream work - it's a preview pass, so every task
    // resolves to success instead of replaying the pipeline's real failure narrative.
    const finalState = new Map(
      nodes
        .filter((node): node is Node<TaskNodeData> => node.data.kind === 'task')
        .map(node => [
          node.id,
          dryRun
            ? { status: 'success' as TaskStatus, subtitle: 'Dry run OK' }
            : { status: node.data.status, subtitle: node.data.subtitle }
        ])
    )

    runFinalState.current = finalState

    setIsRunningAll(true)
    setPendingTaskIds(new Set(sequence))
    setNodes(current =>
      current.map(node =>
        node.data.kind === 'task' ? { ...node, data: { ...node.data, status: 'idle', subtitle: 'Queued' } } : node
      )
    )

    sequence.forEach((id, index) => {
      const startDelay = index * RUN_DURATION_MS

      runTimeouts.current.push(
        setTimeout(() => {
          setPendingTaskIds(current => {
            const next = new Set(current)

            next.delete(id)

            return next
          })
          setNodes(current =>
            current.map(node =>
              node.id === id && node.data.kind === 'task'
                ? { ...node, data: { ...node.data, status: 'running', subtitle: 'Running' } }
                : node
            )
          )
        }, startDelay)
      )

      runTimeouts.current.push(
        setTimeout(() => {
          setNodes(current =>
            current.map(node => {
              if (node.id !== id || node.data.kind !== 'task') return node

              const final = finalState.get(id)

              return final ? { ...node, data: { ...node.data, ...final } } : node
            })
          )

          if (index === sequence.length - 1) setIsRunningAll(false)
        }, startDelay + RUN_DURATION_MS)
      )
    })
  }

  // Cancels the in-progress animation and snaps every task straight to the result it was already
  // headed toward, rather than leaving some nodes stuck mid-"Queued"/"Running".
  const stopRun = () => {
    if (!isRunningAll) return

    runTimeouts.current.forEach(clearTimeout)
    runTimeouts.current = []
    setPendingTaskIds(new Set())
    setNodes(current =>
      current.map(node => {
        if (node.data.kind !== 'task') return node

        const final = runFinalState.current.get(node.id)

        return final ? { ...node, data: { ...node.data, ...final } } : node
      })
    )
    setIsRunningAll(false)
  }

  const retryFailedTask = () => {
    const failed = nodes.find(node => node.data.kind === 'task' && node.data.status === 'failed')

    if (failed) rerunTask(failed.id)
  }

  const clearResults = () => {
    if (isRunningAll) return

    setNodes(current =>
      current.map(node =>
        node.data.kind === 'task' && !node.data.isTrigger
          ? { ...node, data: { ...node.data, status: 'idle', subtitle: 'Not run yet' } }
          : node
      )
    )
  }

  const duplicateTask = (id: string) => {
    const source = nodes.find(node => node.id === id)

    if (!source || source.data.kind !== 'task') return

    const sourceData = source.data
    const newId = nextTaskId(nodes.filter(node => node.data.kind === 'task'))

    setNodes(current => [
      ...current,
      taskNode(
        newId,
        { x: source.position.x, y: source.position.y + 190 },
        { ...sourceData, title: `${sourceData.title}_copy`, isTrigger: false }
      )
    ])
  }

  const deleteTask = (id: string) => {
    const subEdge = edges.find(edge => edge.source === id && edge.sourceHandle === 'sub')
    const idsToRemove = new Set([id, subEdge?.target].filter(Boolean) as string[])

    setNodes(current => current.filter(node => !idsToRemove.has(node.id)))
    setEdges(current => current.filter(edge => !idsToRemove.has(edge.source) && !idsToRemove.has(edge.target)))
    if (sheet.mode === 'edit' && sheet.nodeId === id) cancelSheet()
  }

  // Deleting a mid-chain reference would otherwise orphan whatever came after it (its outgoing
  // edge would point at a source that no longer exists) - reconnect the predecessor straight to
  // the successor, preserving the rest of the chain.
  const deleteSub = (id: string) => {
    const incoming = edges.find(edge => edge.target === id)
    const outgoing = edges.find(edge => edge.source === id)

    setNodes(current => current.filter(node => node.id !== id))
    setEdges(current => {
      const remaining = current.filter(edge => edge.target !== id && edge.source !== id)

      return incoming && outgoing
        ? [...remaining, dottedEdge(incoming.source, outgoing.target, incoming.sourceHandle ?? undefined)]
        : remaining
    })
    if (sheet.mode === 'edit' && sheet.nodeId === id) cancelSheet()
  }

  // Each task can chain multiple reference sub-nodes below it (task -> sub -> sub -> ...). The
  // first hop off a task uses the 'sub' handle id; every hop after that is sub-node to sub-node,
  // which only has one unnamed handle.
  const findChainTail = (taskId: string) => {
    let current = taskId
    let currentIsTask = true

    for (;;) {
      const nextEdge = edges.find(
        edge => edge.source === current && (currentIsTask ? edge.sourceHandle === 'sub' : true)
      )

      if (!nextEdge) return current
      current = nextEdge.target
      currentIsTask = false
    }
  }

  const findRootTask = (subNodeId: string) => {
    let current = subNodeId

    for (;;) {
      const incoming = edges.find(edge => edge.target === current)

      if (!incoming) return undefined

      const source = nodes.find(node => node.id === incoming.source)

      if (source?.data.kind === 'task') return source.id
      current = incoming.source
    }
  }

  // A node (task or reference sub-node) is "pending" while a full workflow run hasn't reached its
  // owning task yet - used to dim it and its edges until the run's cascade arrives.
  const isPendingNode = (id: string) => {
    if (pendingTaskIds.has(id)) return true

    const rootTaskId = findRootTask(id)

    return rootTaskId ? pendingTaskIds.has(rootTaskId) : false
  }

  const addSubNode = (taskId: string, data?: Omit<SubNodeData, 'kind'>) => {
    const tailId = findChainTail(taskId)
    const tailNode = nodes.find(node => node.id === tailId)

    if (!tailNode) return

    const newId = `sub-dyn-${Date.now()}`

    const newNode = subNode(
      newId,
      { x: tailNode.position.x, y: tailNode.position.y + 190 },
      data ?? {
        title: 'new_connection',
        category: 'Connection',
        icon: PLUG_ICON,
        fields: [{ key: 'target', label: 'Target', value: '' }]
      }
    )

    setNodes(current => [...current, newNode])
    setEdges(current => [...current, dottedEdge(tailId, newId, tailId === taskId ? 'sub' : undefined)])
  }

  const removeSubNode = (taskId: string) => {
    const tailId = findChainTail(taskId)

    if (tailId === taskId) return

    setNodes(current => current.filter(node => node.id !== tailId))
    setEdges(current => current.filter(edge => edge.target !== tailId))
  }

  const duplicateSubNode = (id: string) => {
    const source = nodes.find(node => node.id === id)

    if (!source || source.data.kind !== 'sub') return

    const rootTaskId = findRootTask(id)

    if (!rootTaskId) return

    const { title, category, icon, fields } = source.data

    addSubNode(rootTaskId, { title: `${title}_copy`, category, icon, fields })
  }

  const addTask = () => {
    const id = nextTaskId(nodes.filter(node => node.data.kind === 'task'))

    const newNode = taskNode(
      id,
      { x: 1400, y: 190 },
      {
        title: 'new_task',
        subtitle: 'Not run',
        status: 'idle',
        icon: CODE_ICON,
        service: 'custom-code',
        fields: [
          { key: 'destination', label: 'Destination', value: '' },
          { key: 'notes', label: 'Notes', value: '' }
        ]
      }
    )

    setNodes(current => [...current, newNode])
    openSheet(id, newNode.data)
  }

  const displayNodes = nodes.map(node => {
    const selected = sheet.mode === 'edit' && node.id === sheet.nodeId

    if (node.data.kind === 'task') {
      return {
        ...node,
        selected,
        data: {
          ...node.data,
          dimmed: isPendingNode(node.id),
          actions: {
            onApprove: () => approveTask(node.id),
            onEdit: () => openSheet(node.id, node.data),
            onRerun: () => rerunTask(node.id),
            onDuplicate: () => duplicateTask(node.id),
            onDelete: () => deleteTask(node.id),
            onAddConnection: () => addSubNode(node.id),
            onRemoveConnection: () => removeSubNode(node.id)
          }
        }
      }
    }

    return {
      ...node,
      selected,
      data: {
        ...node.data,
        dimmed: isPendingNode(node.id),
        actions: {
          onEdit: () => openSheet(node.id, node.data),
          onDuplicate: () => duplicateSubNode(node.id),
          onDelete: () => deleteSub(node.id)
        }
      }
    }
  })

  const runningTaskIds = new Set(
    nodes.filter(node => node.data.kind === 'task' && node.data.status === 'running').map(node => node.id)
  )

  const displayEdges = edges.map(edge => {
    const style = isPendingNode(edge.target) ? { ...edge.style, opacity: 0.35 } : edge.style

    return edge.type === 'runningEdge'
      ? { ...edge, style, data: { animated: runningTaskIds.has(edge.target) } }
      : { ...edge, style }
  })

  // Manual drag-to-connect is for wiring tasks together only - reference sub-nodes (Connection/
  // Test/Model) already have their own handles disabled for this, but this is a second guard so a
  // resource can never end up wired directly to another resource or shared across multiple tasks.
  const isValidConnection = (connection: Connection | Edge) => {
    const source = nodes.find(node => node.id === connection.source)
    const target = nodes.find(node => node.id === connection.target)

    return (
      connection.source !== connection.target &&
      source?.data.kind === 'task' &&
      target?.data.kind === 'task' &&
      !edges.some(edge => edge.source === connection.source && edge.target === connection.target)
    )
  }

  const onConnect = (connection: Connection) =>
    setEdges(current =>
      addEdge(
        {
          ...connection,
          type: 'runningEdge',
          markerEnd: edgeMarker,
          style: { stroke: 'var(--muted-foreground)', strokeWidth: 1 }
        },
        current
      )
    )

  const addConnection = (source: string, target: string) =>
    setEdges(current =>
      addEdge(
        {
          id: `${source}->${target}`,
          source,
          target,
          type: 'runningEdge',
          markerEnd: edgeMarker,
          style: { stroke: 'var(--muted-foreground)', strokeWidth: 1 }
        },
        current
      )
    )

  return (
    <div className='bg-card flex h-full w-full flex-col overflow-hidden rounded-xl border'>
      <div className='flex shrink-0 flex-col gap-3 border-b px-4 py-3 lg:flex-row lg:items-center'>
        <div className='min-w-0 flex-1'>
          <div className='flex flex-wrap items-center gap-x-2 gap-y-1'>
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbLink href='#'>Pipelines</BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbPage>Weekly Release Notes Publish</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>

            <span className='bg-border h-3.5 w-px' />
            <span className='text-muted-foreground text-xs'>run_5f21ae</span>
            <span className='text-muted-foreground text-xs'>·</span>
            <Avatar size='sm'>
              <AvatarImage src={`${AVATAR_CDN}-84.png`} alt='Pipeline owner' />
              <AvatarFallback>DO</AvatarFallback>
            </Avatar>
            <span className='text-muted-foreground text-xs'>Fri 16:00 UTC</span>
          </div>

          <div className='mt-2 flex flex-wrap items-center gap-1.5'>
            {STATUS_SUMMARY.map(item => (
              <Badge
                key={item.key}
                aria-label={`${item.label} ${item.count}`}
                className={cn('gap-1 text-xs', item.className)}
              >
                {item.icon}
                {'showLabel' in item ? `${item.label} ` : null}
                {item.count}
              </Badge>
            ))}
          </div>
        </div>

        <div className='flex shrink-0 flex-wrap items-center gap-2'>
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

          <Button variant='outline' size='sm' onClick={addTask}>
            <IconPlaceholder
              lucide='PlusIcon'
              tabler='IconPlus'
              hugeicons='PlusSignIcon'
              phosphor='PlusIcon'
              remixicon='RiAddLine'
            />
            Add task
          </Button>

          <div className='flex items-center'>
            <Button
              variant='outline'
              size='sm'
              className='rounded-r-none'
              disabled={isRunningAll}
              onClick={() => runWorkflow()}
            >
              <IconPlaceholder
                lucide='PlayIcon'
                tabler='IconPlayerPlay'
                hugeicons='PlayIcon'
                phosphor='PlayIcon'
                remixicon='RiPlayLine'
              />
              {isRunningAll ? 'Running…' : 'Run'}
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button
                    variant='outline'
                    size='icon-sm'
                    className='rounded-l-none border-l-0'
                    aria-label='Run options'
                  />
                }
              >
                <IconPlaceholder
                  lucide='ChevronDownIcon'
                  tabler='IconChevronDown'
                  hugeicons='ArrowDown01Icon'
                  phosphor='CaretDownIcon'
                  remixicon='RiArrowDownSLine'
                />
              </DropdownMenuTrigger>
              <DropdownMenuContent align='end' className='w-48'>
                <DropdownMenuItem disabled={isRunningAll} onClick={() => runWorkflow(true)}>
                  Dry run
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem disabled={!isRunningAll} onClick={stopRun}>
                  {STOP_ICON}
                  Stop run
                </DropdownMenuItem>
                <DropdownMenuItem
                  disabled={!nodes.some(node => node.data.kind === 'task' && node.data.status === 'failed')}
                  onClick={retryFailedTask}
                >
                  {RERUN_ICON}
                  Retry failed task
                </DropdownMenuItem>
                <DropdownMenuItem disabled={isRunningAll} onClick={clearResults}>
                  Clear results
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>

      <div ref={flowWrapperRef} className='relative min-h-0 w-full flex-1'>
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
          defaultEdgeOptions={{ type: 'runningEdge' }}
          onNodeClick={(_, node) => openSheet(node.id, node.data)}
          onPaneClick={cancelSheet}
          nodesDraggable={mode === 'select'}
          nodesConnectable={mode === 'select'}
          panOnDrag={mode === 'pan'}
          selectionOnDrag={mode === 'select'}
          selectNodesOnDrag={false}
          onInit={instance => {
            const applyInitialView = () => {
              instance.fitView(INITIAL_VIEW_OPTIONS)
              const viewport = instance.getViewport()

              instance.setViewport({ ...viewport, x: viewport.x - SHEET_WIDTH_PX / 2 })
            }

            applyInitialView()

            const wrapper = flowWrapperRef.current

            if (!wrapper) return

            // Inside an embedded preview iframe, the wrapper can report its real size a tick
            // after mount (the iframe itself settles its own layout late), so the very first
            // fitView above may run against a stale/incorrect width. Re-apply on resize for a
            // short settle window to catch that, then stop so later manual panning isn't fought.
            let settleTimeout: ReturnType<typeof setTimeout>

            const observer = new ResizeObserver(() => {
              applyInitialView()
              clearTimeout(settleTimeout)
              settleTimeout = setTimeout(() => observer.disconnect(), 500)
            })

            observer.observe(wrapper)
            settleTimeout = setTimeout(() => observer.disconnect(), 1500)
          }}
          proOptions={{ hideAttribution: true }}
        >
          <Background variant={BackgroundVariant.Dots} gap={16} size={1} />

          <Panel
            position='bottom-left'
            className='max-sm:left-1/2! max-sm:transform-[translateX(-15px)_translateX(-50%)]!'
          >
            <FlowToolbar mode={mode} setMode={setMode} />
          </Panel>

          <MiniMap
            position='bottom-right'
            pannable
            zoomable
            className='bg-card! border-border! hidden border sm:block'
            style={{ width: 200, height: 140 }}
            nodeColor={() => 'var(--muted)'}
            maskColor='transparent'
          />
        </ReactFlow>

        {sheet.mode !== 'closed' && activeNode ? (
          <>
            <div className='absolute inset-0 z-10 bg-black/50 lg:hidden' onClick={cancelSheet} aria-hidden='true' />

            <div className='bg-card absolute inset-y-0 right-0 z-20 flex w-full flex-col border-l shadow-lg sm:w-[min(24rem,90vw)]'>
              <div className='flex shrink-0 items-center gap-2 border-b px-4 py-3'>
                <span className='bg-muted flex size-8 shrink-0 items-center justify-center rounded-lg'>
                  {activeNode.data.icon}
                </span>
                <div className='min-w-0 flex-1'>
                  <p className='truncate text-sm font-medium'>{activeNode.data.title}</p>
                </div>
                {activeNode.data.kind === 'task' ? (
                  <Badge className={cn('text-xs', STATUS_BADGE_CLASS[activeNode.data.status])}>
                    {STATUS_LABEL[activeNode.data.status]}
                  </Badge>
                ) : (
                  <Badge className='bg-muted text-muted-foreground text-xs'>{activeNode.data.category}</Badge>
                )}
                <Button variant='ghost' size='icon-sm' aria-label='Close' onClick={cancelSheet}>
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
                  <TabsTrigger value='connections'>Connections</TabsTrigger>
                </TabsList>

                <TabsContent value='settings' className='min-h-0 flex-1 overflow-y-auto p-4'>
                  <div className='flex flex-col gap-4'>
                    <div>
                      <Label htmlFor='task-title' className='text-muted-foreground text-xs font-normal'>
                        Title
                      </Label>
                      <Input
                        id='task-title'
                        value={draftTitle}
                        onChange={event => setDraftTitle(event.target.value)}
                        className='mt-1'
                      />
                    </div>

                    {activeNode.data.kind === 'task' ? (
                      <div>
                        <Label htmlFor='task-service' className='text-muted-foreground text-xs font-normal'>
                          Service
                        </Label>
                        <Select value={draftService} onValueChange={next => next && setDraftService(next)}>
                          <SelectTrigger id='task-service' className='mt-1 w-full'>
                            <SelectValue>
                              {(value: string) => {
                                const option = SERVICE_OPTIONS.find(item => item.value === value)

                                return option ? (
                                  <span className='flex items-center gap-2'>
                                    <span className='flex size-4 shrink-0 items-center justify-center'>
                                      {option.icon}
                                    </span>
                                    {option.label}
                                  </span>
                                ) : null
                              }}
                            </SelectValue>
                          </SelectTrigger>
                          <SelectContent>
                            <SelectGroup>
                              {SERVICE_OPTIONS.map(option => (
                                <SelectItem key={option.value} value={option.value}>
                                  <span className='flex items-center gap-2'>
                                    <span className='flex size-4 shrink-0 items-center justify-center'>
                                      {option.icon}
                                    </span>
                                    {option.label}
                                  </span>
                                </SelectItem>
                              ))}
                            </SelectGroup>
                          </SelectContent>
                        </Select>
                      </div>
                    ) : null}

                    {draftFields.map((field, index) => (
                      <div key={field.key}>
                        <Label
                          htmlFor={`task-field-${field.key}`}
                          className='text-muted-foreground text-xs font-normal'
                        >
                          {field.label}
                        </Label>
                        <Input
                          id={`task-field-${field.key}`}
                          value={field.value}
                          onChange={event =>
                            setDraftFields(current =>
                              current.map((item, itemIndex) =>
                                itemIndex === index ? { ...item, value: event.target.value } : item
                              )
                            )
                          }
                          className='mt-1'
                        />
                      </div>
                    ))}
                  </div>
                </TabsContent>

                <TabsContent value='connections' className='min-h-0 flex-1 overflow-y-auto p-4'>
                  <div className='flex flex-col gap-5'>
                    <ConnectionGroup
                      title='Inputs'
                      edges={edges.filter(
                        edge =>
                          edge.target === activeNode.id &&
                          (activeNode.data.kind === 'task' ? edge.sourceHandle !== 'sub' : true)
                      )}
                      nodes={nodes}
                      getPeerId={edge => edge.source}
                      onRemove={edgeId => setEdges(current => current.filter(edge => edge.id !== edgeId))}
                      candidates={nodes.filter(
                        node =>
                          node.data.kind === 'task' &&
                          node.id !== activeNode.id &&
                          !edges.some(edge => edge.target === activeNode.id && edge.source === node.id)
                      )}
                      onAdd={peerId => addConnection(peerId, activeNode.id)}
                    />
                    <ConnectionGroup
                      title='Outputs'
                      edges={edges.filter(
                        edge =>
                          edge.source === activeNode.id &&
                          (activeNode.data.kind === 'task' ? edge.sourceHandle !== 'sub' : true)
                      )}
                      nodes={nodes}
                      getPeerId={edge => edge.target}
                      onRemove={edgeId => setEdges(current => current.filter(edge => edge.id !== edgeId))}
                      candidates={nodes.filter(
                        node =>
                          node.data.kind === 'task' &&
                          node.id !== activeNode.id &&
                          !edges.some(edge => edge.source === activeNode.id && edge.target === node.id)
                      )}
                      onAdd={peerId => addConnection(activeNode.id, peerId)}
                    />
                  </div>
                </TabsContent>
              </Tabs>

              <div className='flex shrink-0 items-center justify-end gap-2 border-t p-4'>
                <Button variant='outline' onClick={cancelSheet}>
                  Cancel
                </Button>
                <Button onClick={saveTask}>{activeNode.data.kind === 'task' ? 'Save task' : 'Save reference'}</Button>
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

function Workflow06() {
  return (
    <ReactFlowProvider>
      <WorkflowBuilder />
    </ReactFlowProvider>
  )
}

export default Workflow06
