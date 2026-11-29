'use client'

import type { CSSProperties, KeyboardEvent, ReactElement, ReactNode } from 'react'
import { cloneElement, useEffect, useMemo, useRef, useState } from 'react'

import type {
  Column,
  ColumnDef,
  ColumnFiltersState,
  ColumnOrderState,
  ColumnPinningState,
  ExpandedState,
  PaginationState,
  RowSelectionState,
  SortingState,
  Table,
  VisibilityState
} from '@tanstack/react-table'
import {
  flexRender,
  getCoreRowModel,
  getExpandedRowModel,
  getFacetedRowModel,
  getFacetedUniqueValues,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable
} from '@tanstack/react-table'
import { toast } from 'sonner'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList
} from '@/components/ui/command'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table as UiTable, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

import { usePagination } from '@/hooks/use-pagination'

import { cn } from '@/lib/utils'

export type IssuePriority = 'urgent' | 'high' | 'medium' | 'low'
export type IssueStatus = 'backlog' | 'todo' | 'in-progress' | 'in-review' | 'done'
export type IssueType = 'bug' | 'feature' | 'task'

export type Assignee = {
  id: string
  name: string
  avatar: string
}

export type Issue = {
  id: string
  number: number
  title: string
  assignees: string[]
  priority: IssuePriority
  sprint: string
  status: IssueStatus
  type: IssueType
  estimate: number
  dueDate?: string
  labels: string[]
  reporter: string
  createdAt: string
  subIssues?: Issue[]
  isDraft?: boolean
}

type CellRange = { anchorRow: number; anchorCol: number; endRow: number; endCol: number }

const NON_RANGE_COLUMN_IDS = ['select', 'actions']

type Option = { label: string; className: string; icon?: ReactNode }

const PRIORITIES: Record<IssuePriority, Option> = {
  urgent: {
    label: 'Urgent',
    className: 'bg-destructive/10 text-destructive',
    icon: (
      <IconPlaceholder
        lucide='TriangleAlertIcon'
        tabler='IconAlertTriangle'
        hugeicons='Alert02Icon'
        phosphor='WarningIcon'
        remixicon='RiAlertLine'
        className='size-3'
        aria-hidden='true'
      />
    )
  },
  high: {
    label: 'High',
    className: 'bg-orange-600/10 text-orange-600 dark:bg-orange-400/10 dark:text-orange-400',
    icon: (
      <IconPlaceholder
        lucide='ArrowUpIcon'
        tabler='IconArrowUp'
        hugeicons='ArrowUp01Icon'
        phosphor='ArrowUpIcon'
        remixicon='RiArrowUpLine'
        className='size-3'
        aria-hidden='true'
      />
    )
  },
  medium: {
    label: 'Medium',
    className: 'bg-amber-600/10 text-amber-600 dark:bg-amber-400/10 dark:text-amber-400',
    icon: (
      <IconPlaceholder
        lucide='EqualIcon'
        tabler='IconEqual'
        hugeicons='EqualSignIcon'
        phosphor='EqualsIcon'
        remixicon='RiEqualLine'
        className='size-3'
        aria-hidden='true'
      />
    )
  },
  low: {
    label: 'Low',
    className: 'bg-blue-600/10 text-blue-600 dark:bg-blue-400/10 dark:text-blue-400',
    icon: (
      <IconPlaceholder
        lucide='ArrowDownIcon'
        tabler='IconArrowDown'
        hugeicons='ArrowDown01Icon'
        phosphor='ArrowDownIcon'
        remixicon='RiArrowDownLine'
        className='size-3'
        aria-hidden='true'
      />
    )
  }
}

const STATUSES: Record<IssueStatus, Option> = {
  backlog: {
    label: 'Backlog',
    className: 'bg-muted text-muted-foreground',
    icon: (
      <IconPlaceholder
        lucide='CircleDashedIcon'
        tabler='IconCircleDashed'
        hugeicons='DashedLineCircleIcon'
        phosphor='CircleDashedIcon'
        remixicon='RiCircleLine'
        className='size-3'
        aria-hidden='true'
      />
    )
  },
  todo: {
    label: 'Todo',
    className: 'bg-blue-600/10 text-blue-600 dark:bg-blue-400/10 dark:text-blue-400',
    icon: (
      <IconPlaceholder
        lucide='CircleIcon'
        tabler='IconCircle'
        hugeicons='CircleIcon'
        phosphor='CircleIcon'
        remixicon='RiCircleLine'
        className='size-3'
        aria-hidden='true'
      />
    )
  },
  'in-progress': {
    label: 'In Progress',
    className: 'bg-violet-600/10 text-violet-600 dark:bg-violet-400/10 dark:text-violet-400',
    icon: (
      <IconPlaceholder
        lucide='LoaderCircleIcon'
        tabler='IconLoader2'
        hugeicons='Loading03Icon'
        phosphor='SpinnerIcon'
        remixicon='RiLoader4Line'
        className='size-3'
        aria-hidden='true'
      />
    )
  },
  'in-review': {
    label: 'In Review',
    className: 'bg-amber-600/10 text-amber-600 dark:bg-amber-400/10 dark:text-amber-400',
    icon: (
      <IconPlaceholder
        lucide='EyeIcon'
        tabler='IconEye'
        hugeicons='ViewIcon'
        phosphor='EyeIcon'
        remixicon='RiEyeLine'
        className='size-3'
        aria-hidden='true'
      />
    )
  },
  done: {
    label: 'Done',
    className: 'bg-green-600/10 text-green-600 dark:bg-green-400/10 dark:text-green-400',
    icon: (
      <IconPlaceholder
        lucide='CircleCheckIcon'
        tabler='IconCircleCheck'
        hugeicons='CheckmarkCircle02Icon'
        phosphor='CheckCircleIcon'
        remixicon='RiCheckboxCircleLine'
        className='size-3'
        aria-hidden='true'
      />
    )
  }
}

const TYPES: Record<IssueType, Option> = {
  bug: {
    label: 'Bug',
    className: 'bg-destructive/10 text-destructive',
    icon: (
      <IconPlaceholder
        lucide='BugIcon'
        tabler='IconBug'
        hugeicons='Bug01Icon'
        phosphor='BugIcon'
        remixicon='RiBugLine'
        className='size-3'
        aria-hidden='true'
      />
    )
  },
  feature: {
    label: 'Feature',
    className: 'bg-indigo-600/10 text-indigo-600 dark:bg-indigo-400/10 dark:text-indigo-400',
    icon: (
      <IconPlaceholder
        lucide='SparklesIcon'
        tabler='IconSparkles'
        hugeicons='SparklesIcon'
        phosphor='SparkleIcon'
        remixicon='RiSparkling2Line'
        className='size-3'
        aria-hidden='true'
      />
    )
  },
  task: {
    label: 'Task',
    className: 'bg-muted text-muted-foreground',
    icon: (
      <IconPlaceholder
        lucide='SquareCheckBigIcon'
        tabler='IconCheckbox'
        hugeicons='CheckmarkSquare04Icon'
        phosphor='CheckSquareIcon'
        remixicon='RiCheckboxLine'
        className='size-3'
        aria-hidden='true'
      />
    )
  }
}

const PRIORITY_IDS = Object.keys(PRIORITIES) as IssuePriority[]
const STATUS_IDS = Object.keys(STATUSES) as IssueStatus[]

const COLUMN_LABELS: Record<string, string> = {
  issue: 'Issue Name',
  assignees: 'Assignees',
  priority: 'Priority',
  sprint: 'Sprint',
  status: 'Status',
  type: 'Type',
  estimate: 'Estimate',
  dueDate: 'Due Date',
  labels: 'Labels',
  reporter: 'Reporter',
  createdAt: 'Created'
}

const PAGE_SIZE_ITEMS = [
  { label: '10', value: '10' },
  { label: '15', value: '15' },
  { label: '25', value: '25' },
  { label: '50', value: '50' }
]

const MOVABLE_COLUMN_IDS = [
  'issue',
  'assignees',
  'priority',
  'sprint',
  'status',
  'type',
  'estimate',
  'dueDate',
  'labels',
  'reporter',
  'createdAt'
]

const INITIAL_COLUMN_VISIBILITY: VisibilityState = { dueDate: false, labels: false, reporter: false, createdAt: false }

const SAVED_FLASH_MS = 1200
const MAX_VISIBLE_ASSIGNEES = 3
const MAX_VISIBLE_LABELS = 2
const MAX_SUB_ISSUE_DEPTH = 2
const DAY_MS = 24 * 60 * 60 * 1000
const SUB_ISSUE_INDENT_PX = 20

const hideDefaultTriggerIcon = '[&>svg:last-child]:hidden'

const cellFocusClassName = 'focus-visible:bg-muted focus-visible:border-transparent focus-visible:ring-0'

const ghostSelectTriggerClassName =
  'hover:bg-muted data-[state=open]:bg-muted h-8 gap-2 rounded-sm border-transparent bg-transparent px-2 shadow-none dark:bg-transparent'

const getInitials = (name: string) =>
  name
    .split(' ')
    .map(part => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

const TriggerIcon = () => (
  <IconPlaceholder
    lucide='ChevronDownIcon'
    tabler='IconChevronDown'
    hugeicons='ArrowDown01Icon'
    phosphor='CaretDownIcon'
    remixicon='RiArrowDownSLine'
    className='size-4 shrink-0 opacity-60'
    aria-hidden='true'
  />
)

const renderChip = (option: Option) => (
  <Badge className={cn('gap-1.5 font-normal', option.className)}>
    {option.icon ?? <span className='size-1.5 rounded-full bg-current' aria-hidden='true' />}
    {option.label}
  </Badge>
)

const renderPlainOption = (option: Option) => (
  <span className='flex items-center gap-1.5 text-sm'>
    <span className='text-muted-foreground'>{option.icon}</span>
    {option.label}
  </span>
)

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })

const mapIssues = (items: Issue[], id: string, update: (issue: Issue) => Issue): Issue[] =>
  items.map(item => {
    if (item.id === id) return update(item)

    return item.subIssues?.length ? { ...item, subIssues: mapIssues(item.subIssues, id, update) } : item
  })

const removeIssue = (items: Issue[], id: string): Issue[] =>
  items
    .filter(item => item.id !== id)
    .map(item => (item.subIssues ? { ...item, subIssues: removeIssue(item.subIssues, id) } : item))

const flattenIssues = (items: Issue[]): Issue[] => items.flatMap(item => [item, ...flattenIssues(item.subIssues ?? [])])

const getMaxNumber = (items: Issue[]): number =>
  items.reduce((max, item) => Math.max(max, item.number, getMaxNumber(item.subIssues ?? [])), 0)

const IssueStateIcon = ({ status }: { status: IssueStatus }) =>
  status === 'done' ? (
    <IconPlaceholder
      lucide='CircleCheckIcon'
      tabler='IconCircleCheck'
      hugeicons='CheckmarkCircle02Icon'
      phosphor='CheckCircleIcon'
      remixicon='RiCheckboxCircleLine'
      className='size-4 shrink-0 text-green-600 dark:text-green-400'
      aria-hidden='true'
    />
  ) : (
    <IconPlaceholder
      lucide='CircleDotIcon'
      tabler='IconCircleDot'
      hugeicons='CircleIcon'
      phosphor='CircleIcon'
      remixicon='RiRecordCircleLine'
      className='size-4 shrink-0 text-violet-600 dark:text-violet-400'
      aria-hidden='true'
    />
  )

const getPinningStyles = (column: Column<Issue, unknown>, table: Table<Issue>): CSSProperties => {
  const pinned = column.getIsPinned()

  const sizeLock: CSSProperties =
    column.id === 'select' || pinned ? { minWidth: `${column.getSize()}px`, maxWidth: `${column.getSize()}px` } : {}

  if (!pinned) return sizeLock

  const pinnedIndex = column.getPinnedIndex()

  let drawLeft = false
  let drawRight = false

  if (pinned === 'left' && column.id !== 'select') {
    const leftPinned = table.getState().columnPinning.left ?? []

    drawRight = true
    drawLeft = pinnedIndex === 0 || leftPinned[pinnedIndex - 1] === 'select'
  } else if (pinned === 'right') {
    drawLeft = true
  }

  const shadows = [drawLeft && 'inset 1px 0 0 0 var(--border)', drawRight && 'inset -1px 0 0 0 var(--border)'].filter(
    Boolean
  )

  return {
    ...sizeLock,
    position: 'sticky',
    left: pinned === 'left' ? `${column.getStart('left')}px` : undefined,
    right: pinned === 'right' ? `${column.getAfter('right')}px` : undefined,
    zIndex: 1,
    boxShadow: shadows.length ? shadows.join(', ') : undefined
  }
}

const ColumnHeaderMenu = ({
  column,
  table,
  title,
  icon,
  movableColumnIds
}: {
  column: Column<Issue, unknown>
  table: Table<Issue>
  title: string
  icon: ReactElement<{ className?: string }>
  movableColumnIds: string[]
}) => {
  const isSorted = column.getIsSorted()
  const pinned = column.getIsPinned()

  const columnPinning = table.getState().columnPinning
  const leftPinned = columnPinning.left ?? []
  const rightPinned = columnPinning.right ?? []

  const liveOrder = table.getState().columnOrder.length
    ? table.getState().columnOrder
    : table.getAllLeafColumns().map(c => c.id)

  const unpinnedOrder = liveOrder.filter(
    id => movableColumnIds.includes(id) && !leftPinned.includes(id) && !rightPinned.includes(id)
  )

  const currentIndex = unpinnedOrder.indexOf(column.id)
  const canMoveLeft = !pinned && currentIndex > 0
  const canMoveRight = !pinned && currentIndex !== -1 && currentIndex < unpinnedOrder.length - 1

  const moveColumn = (direction: -1 | 1) => {
    const neighborId = unpinnedOrder[currentIndex + direction]

    if (!neighborId) return

    table.setColumnOrder(prev => {
      const order = prev.length ? [...prev] : table.getAllLeafColumns().map(c => c.id)
      const index = order.indexOf(column.id)
      const targetIndex = order.indexOf(neighborId)

      if (index === -1 || targetIndex === -1) return order
      ;[order[index], order[targetIndex]] = [order[targetIndex], order[index]]

      return order
    })
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant='ghost'
          size='sm'
          className='w-full min-w-0 justify-start gap-1.5 bg-transparent px-0! font-medium hover:bg-transparent aria-expanded:bg-transparent dark:hover:bg-transparent'
        >
          {cloneElement(icon, { className: 'size-3.5 shrink-0' })}
          <span className='min-w-0 truncate'>{title}</span>
          {!isSorted && (
            <IconPlaceholder
              lucide='ChevronsUpDownIcon'
              tabler='IconSelector'
              hugeicons='UnfoldMoreIcon'
              phosphor='CaretUpDownIcon'
              remixicon='RiExpandUpDownLine'
              className='size-3.5 shrink-0 opacity-60'
            />
          )}
          {isSorted === 'asc' && (
            <IconPlaceholder
              lucide='ArrowUpIcon'
              tabler='IconArrowUp'
              hugeicons='ArrowUp01Icon'
              phosphor='ArrowUpIcon'
              remixicon='RiArrowUpLine'
              className='size-3.5'
            />
          )}
          {isSorted === 'desc' && (
            <IconPlaceholder
              lucide='ArrowDownIcon'
              tabler='IconArrowDown'
              hugeicons='ArrowDown01Icon'
              phosphor='ArrowDownIcon'
              remixicon='RiArrowDownLine'
              className='size-3.5'
            />
          )}
          {pinned && (
            <IconPlaceholder
              lucide='PinIcon'
              tabler='IconPin'
              hugeicons='PinIcon'
              phosphor='PushPinIcon'
              remixicon='RiPushpinLine'
              className='text-primary size-3.5 shrink-0'
            />
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align='start' className='w-48'>
        <DropdownMenuGroup>
          <DropdownMenuItem onClick={() => column.toggleSorting(false)}>
            <IconPlaceholder
              lucide='ArrowUpIcon'
              tabler='IconArrowUp'
              hugeicons='ArrowUp01Icon'
              phosphor='ArrowUpIcon'
              remixicon='RiArrowUpLine'
              className='size-4'
            />
            <span>Asc</span>
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => column.toggleSorting(true)}>
            <IconPlaceholder
              lucide='ArrowDownIcon'
              tabler='IconArrowDown'
              hugeicons='ArrowDown01Icon'
              phosphor='ArrowDownIcon'
              remixicon='RiArrowDownLine'
              className='size-4'
            />
            <span>Desc</span>
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          {pinned ? (
            <DropdownMenuItem onClick={() => column.pin(false)}>
              <IconPlaceholder
                lucide='PinOffIcon'
                tabler='IconPinnedOff'
                hugeicons='PinOffIcon'
                phosphor='PushPinSlashIcon'
                remixicon='RiUnpinLine'
                className='size-4'
              />
              <span>Unpin</span>
            </DropdownMenuItem>
          ) : (
            <>
              <DropdownMenuItem onClick={() => column.pin('left')}>
                <IconPlaceholder
                  lucide='ArrowLeftToLineIcon'
                  tabler='IconArrowBarToLeft'
                  hugeicons='ArrowLeft02Icon'
                  phosphor='ArrowLineLeftIcon'
                  remixicon='RiArrowLeftLine'
                  className='size-4'
                />
                <span>Pin to left</span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => column.pin('right')}>
                <IconPlaceholder
                  lucide='ArrowRightToLineIcon'
                  tabler='IconArrowBarToRight'
                  hugeicons='ArrowRight02Icon'
                  phosphor='ArrowLineRightIcon'
                  remixicon='RiArrowRightLine'
                  className='size-4'
                />
                <span>Pin to right</span>
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem disabled={!canMoveLeft} onClick={() => moveColumn(-1)}>
            <IconPlaceholder
              lucide='ChevronLeftIcon'
              tabler='IconChevronLeft'
              hugeicons='ArrowLeft01Icon'
              phosphor='CaretLeftIcon'
              remixicon='RiArrowLeftSLine'
              className='size-4'
            />
            <span>Move to left</span>
          </DropdownMenuItem>
          <DropdownMenuItem disabled={!canMoveRight} onClick={() => moveColumn(1)}>
            <IconPlaceholder
              lucide='ChevronRightIcon'
              tabler='IconChevronRight'
              hugeicons='ArrowRight01Icon'
              phosphor='CaretRightIcon'
              remixicon='RiArrowRightSLine'
              className='size-4'
            />
            <span>Move to right</span>
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>
            <IconPlaceholder
              lucide='Columns3Icon'
              tabler='IconLayoutColumns'
              hugeicons='Layout3ColumnIcon'
              phosphor='ColumnsIcon'
              remixicon='RiLayoutColumnLine'
              className='size-4'
            />
            <span>Columns</span>
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent className='w-44'>
            {table
              .getAllColumns()
              .filter(col => col.getCanHide())
              .map(col => (
                <DropdownMenuCheckboxItem
                  key={col.id}
                  checked={col.getIsVisible()}
                  onCheckedChange={value => col.toggleVisibility(!!value)}
                >
                  {COLUMN_LABELS[col.id] ?? col.id}
                </DropdownMenuCheckboxItem>
              ))}
          </DropdownMenuSubContent>
        </DropdownMenuSub>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

type EditableCellProps = {
  value: string
  label: string
  validate: (raw: string) => string | undefined
  onCommit: (value: string) => void
  className?: string
  children?: ReactNode
  placeholder?: string
  autoEdit?: boolean
  onCancel?: () => void
}

const placeCaretAtEnd = (element: HTMLElement) => {
  const range = document.createRange()
  const selection = window.getSelection()

  range.selectNodeContents(element)
  range.collapse(false)
  selection?.removeAllRanges()
  selection?.addRange(range)
}

const EditableCell = ({
  value,
  label,
  validate,
  onCommit,
  className,
  children,
  placeholder,
  autoEdit = false,
  onCancel
}: EditableCellProps) => {
  const [isEditing, setIsEditing] = useState(autoEdit)
  const [error, setError] = useState<string>()
  const [isSaved, setIsSaved] = useState(false)

  const triggerRef = useRef<HTMLButtonElement>(null)
  const editorRef = useRef<HTMLSpanElement>(null)
  const initialValueRef = useRef(value)
  const isDoneRef = useRef(false)
  const shouldRestoreFocusRef = useRef(false)

  useEffect(() => {
    if (!isEditing) {
      if (shouldRestoreFocusRef.current) {
        shouldRestoreFocusRef.current = false
        triggerRef.current?.focus()
      }

      return
    }

    const editor = editorRef.current

    if (!editor) return

    editor.textContent = initialValueRef.current
    editor.focus()
    placeCaretAtEnd(editor)
  }, [isEditing])

  useEffect(() => {
    if (!isSaved) return

    const timeout = setTimeout(() => setIsSaved(false), SAVED_FLASH_MS)

    return () => clearTimeout(timeout)
  }, [isSaved])

  const readDraft = () => (editorRef.current?.textContent ?? '').replace(/\s+/g, ' ').trim()

  const startEditing = () => {
    isDoneRef.current = false
    initialValueRef.current = value
    setError(undefined)
    setIsEditing(true)
  }

  const cancel = (restoreFocus: boolean) => {
    isDoneRef.current = true
    shouldRestoreFocusRef.current = restoreFocus
    setError(undefined)
    setIsEditing(false)
    onCancel?.()
  }

  const commit = (restoreFocus: boolean) => {
    const draft = readDraft()
    const message = validate(draft)

    if (message) {
      if (restoreFocus) {
        setError(message)
      } else {
        cancel(false)
      }

      return
    }

    isDoneRef.current = true
    shouldRestoreFocusRef.current = restoreFocus
    setIsEditing(false)

    if (draft !== value) {
      onCommit(draft)
      setIsSaved(true)
    }
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLSpanElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault()
      commit(true)
    } else if (event.key === 'Escape') {
      event.preventDefault()
      event.stopPropagation()
      cancel(true)
    }
  }

  if (isEditing) {
    return (
      <div className={cn('relative flex h-8 w-full min-w-0 items-center rounded-sm px-2 text-sm', className)}>
        <span
          ref={editorRef}
          role='textbox'
          contentEditable='plaintext-only'
          suppressContentEditableWarning
          aria-label={label}
          aria-invalid={Boolean(error)}
          data-placeholder={placeholder}
          onInput={() => error && setError(undefined)}
          onKeyDown={handleKeyDown}
          onBlur={() => !isDoneRef.current && commit(false)}
          className={cn(
            'empty:before:text-muted-foreground min-w-4 cursor-text overflow-hidden whitespace-nowrap outline-none empty:before:content-[attr(data-placeholder)]',
            error && 'text-destructive'
          )}
        />
        {error && (
          <p
            role='alert'
            className='bg-popover text-destructive border-destructive/30 absolute top-full left-2 z-20 mt-1 rounded-md border px-2 py-1 text-xs whitespace-nowrap shadow-md'
          >
            {error}
          </p>
        )}
      </div>
    )
  }

  return (
    <button
      ref={triggerRef}
      type='button'
      onDoubleClick={startEditing}
      onKeyDown={event => {
        if (event.key === 'Enter' || event.key === 'F2') {
          event.preventDefault()
          startEditing()
        }
      }}
      aria-label={`Edit ${label}: ${value}. Double-click or press Enter to edit`}
      className={cn(
        'hover:bg-muted focus-visible:bg-muted flex h-8 w-full min-w-0 cursor-text items-center gap-1.5 rounded-sm px-2 text-left text-sm transition-colors outline-none select-none',
        isSaved && 'bg-green-600/10 text-green-600 dark:bg-green-400/10 dark:text-green-400',
        className
      )}
    >
      {children ?? <span className='truncate'>{value}</span>}
    </button>
  )
}

type EnumSelectProps<T extends string> = {
  value: T
  label: string
  options: Record<T, Option>
  onChange: (value: T) => void
  className: string
  renderOption?: (option: Option) => ReactNode
}

const EnumSelect = <T extends string>({
  value,
  label,
  options,
  onChange,
  className,
  renderOption = renderChip
}: EnumSelectProps<T>) => (
  <Select value={value} onValueChange={(next: string | null) => next && onChange(next as T)}>
    <SelectTrigger
      className={cn(ghostSelectTriggerClassName, hideDefaultTriggerIcon, cellFocusClassName, className)}
      aria-label={label}
    >
      <SelectValue>{renderOption(options[value])}</SelectValue>
      <TriggerIcon />
    </SelectTrigger>
    <SelectContent align='start'>
      <SelectGroup>
        {(Object.keys(options) as T[]).map(option => (
          <SelectItem key={option} value={option}>
            {renderOption(options[option])}
          </SelectItem>
        ))}
      </SelectGroup>
    </SelectContent>
  </Select>
)

const AssigneeAvatars = ({ assignees }: { assignees: Assignee[] }) => {
  if (!assignees.length) return <span className='text-muted-foreground text-sm'>Unassigned</span>

  const visible = assignees.slice(0, MAX_VISIBLE_ASSIGNEES)
  const overflow = assignees.length - visible.length

  return (
    <div className='flex items-center -space-x-1.5'>
      {visible.map(assignee => (
        <Avatar key={assignee.id} className='ring-card size-6 ring-2'>
          <AvatarImage src={assignee.avatar} alt={assignee.name} />
          <AvatarFallback className='text-[10px]'>{getInitials(assignee.name)}</AvatarFallback>
        </Avatar>
      ))}
      {overflow > 0 && (
        <span className='bg-muted text-muted-foreground ring-card flex size-6 items-center justify-center rounded-full text-[10px] ring-2'>
          +{overflow}
        </span>
      )}
    </div>
  )
}

type AssigneesCellProps = {
  label: string
  people: Assignee[]
  value: string[]
  onChange: (value: string[]) => void
}

const AssigneesCell = ({ label, people, value, onChange }: AssigneesCellProps) => {
  const [open, setOpen] = useState(false)

  const selected = people.filter(person => value.includes(person.id))

  const toggle = (id: string) => onChange(value.includes(id) ? value.filter(item => item !== id) : [...value, id])

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant='ghost'
          aria-label={label}
          className={cn('h-8 w-full justify-between gap-2 rounded-sm px-2 font-normal', cellFocusClassName)}
        >
          <AssigneeAvatars assignees={selected} />
          <TriggerIcon />
        </Button>
      </PopoverTrigger>
      <PopoverContent align='start' className='w-56 p-0'>
        <Command>
          <CommandInput placeholder='Search people...' />
          <CommandList>
            <CommandEmpty>No people found.</CommandEmpty>
            <CommandGroup>
              {people.map(person => (
                <CommandItem key={person.id} value={person.name} onSelect={() => toggle(person.id)}>
                  <Checkbox
                    checked={value.includes(person.id)}
                    tabIndex={-1}
                    className='[&_svg]:text-primary-foreground! pointer-events-none'
                  />
                  <Avatar className='size-5'>
                    <AvatarImage src={person.avatar} alt={person.name} />
                    <AvatarFallback className='text-[10px]'>{getInitials(person.name)}</AvatarFallback>
                  </Avatar>
                  {person.name}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}

const ReporterValue = ({ reporter }: { reporter: Assignee | undefined }) => {
  if (!reporter) return <span className='text-muted-foreground text-sm'>No reporter</span>

  return (
    <div className='flex min-w-0 items-center gap-2'>
      <Avatar className='size-6'>
        <AvatarImage src={reporter.avatar} alt={reporter.name} />
        <AvatarFallback className='text-[10px]'>{getInitials(reporter.name)}</AvatarFallback>
      </Avatar>
      <span className='truncate text-sm'>{reporter.name}</span>
    </div>
  )
}

type ReporterCellProps = {
  label: string
  people: Assignee[]
  value: string
  onChange: (value: string) => void
}

const ReporterCell = ({ label, people, value, onChange }: ReporterCellProps) => {
  const [open, setOpen] = useState(false)

  const selected = people.find(person => person.id === value)

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant='ghost'
          aria-label={label}
          className={cn('h-8 w-full justify-between gap-2 rounded-sm px-2 font-normal', cellFocusClassName)}
        >
          <ReporterValue reporter={selected} />
          <TriggerIcon />
        </Button>
      </PopoverTrigger>
      <PopoverContent align='start' className='w-56 p-0'>
        <Command>
          <CommandInput placeholder='Search people...' />
          <CommandList>
            <CommandEmpty>No people found.</CommandEmpty>
            <CommandGroup>
              {people.map(person => (
                <CommandItem
                  key={person.id}
                  value={person.name}
                  data-checked={person.id === value}
                  onSelect={() => {
                    onChange(person.id)
                    setOpen(false)
                  }}
                >
                  <Avatar className='size-5'>
                    <AvatarImage src={person.avatar} alt={person.name} />
                    <AvatarFallback className='text-[10px]'>{getInitials(person.name)}</AvatarFallback>
                  </Avatar>
                  {person.name}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}

type FacetFilterProps<T extends string> = {
  column: Column<Issue, unknown> | undefined
  title: string
  options: Record<T, Option>
}

const FacetFilter = <T extends string>({ column, title, options }: FacetFilterProps<T>) => {
  const filter = (column?.getFilterValue() as T[] | undefined) ?? []
  const facets = column?.getFacetedUniqueValues()

  const toggle = (id: T, checked: boolean) => {
    const next = checked ? [...filter, id] : filter.filter(value => value !== id)

    column?.setFilterValue(next.length ? next : undefined)
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant='outline' className='gap-1.5'>
          <IconPlaceholder
            lucide='FilterIcon'
            tabler='IconFilter'
            hugeicons='FilterIcon'
            phosphor='FunnelIcon'
            remixicon='RiFilter3Line'
            className='size-3.5'
          />
          {title}
          {filter.length > 0 && (
            <Badge variant='outline' className='bg-card min-w-4.5 justify-center rounded-sm text-xs'>
              {filter.length}
            </Badge>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align='start' className='min-w-40'>
        <DropdownMenuGroup className='space-y-1'>
          <DropdownMenuLabel>Filter by {title.toLowerCase()}</DropdownMenuLabel>
          <DropdownMenuSeparator />
          {(Object.keys(options) as T[]).map(id => {
            const checked = filter.includes(id)

            return (
              <DropdownMenuCheckboxItem
                key={id}
                checked={checked}
                onCheckedChange={value => toggle(id, !!value)}
                onSelect={e => e.preventDefault()}
                className="justify-between pr-2 **:data-[slot='dropdown-menu-checkbox-item-indicator']:hidden"
              >
                <Badge className={cn('gap-1.5 font-normal', options[id].className)}>
                  {options[id].label}
                  <span className='tabular-nums'>{facets?.get(id) ?? 0}</span>
                </Badge>
                {checked && (
                  <IconPlaceholder
                    lucide='CheckIcon'
                    tabler='IconCheck'
                    hugeicons='Tick02Icon'
                    phosphor='CheckIcon'
                    remixicon='RiCheckLine'
                    className='size-3.5'
                  />
                )}
              </DropdownMenuCheckboxItem>
            )
          })}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

const validateTitle = (raw: string) => {
  if (!raw.trim()) return 'Issue name is required'
  if (raw.trim().length > 120) return 'Keep it under 120 characters'

  return undefined
}

const validateSprint = (raw: string) => {
  if (!raw.trim()) return 'Sprint is required'
  if (raw.trim().length > 24) return 'Keep it under 24 characters'

  return undefined
}

const validateEstimate = (raw: string) => {
  if (!raw.trim()) return 'Estimate is required'
  if (!/^\d{1,2}$/.test(raw.trim())) return 'Enter 0-99'

  return undefined
}

const facetFilterFn = (row: { getValue: <V>(columnId: string) => V }, columnId: string, filterValue: string[]) =>
  !filterValue?.length || filterValue.includes(row.getValue<string>(columnId))

const IssuesDatatable = ({ data, people }: { data: Issue[]; people: Assignee[] }) => {
  const [rows, setRows] = useState(data)
  const [expanded, setExpanded] = useState<ExpandedState>({ 'issue-103': true })

  const [sorting, setSorting] = useState<SortingState>([])
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({})
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>(INITIAL_COLUMN_VISIBILITY)
  const [columnOrder, setColumnOrder] = useState<ColumnOrderState>([])
  const [columnPinning, setColumnPinning] = useState<ColumnPinningState>({})
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 10 })

  // The select column only pins alongside a user-pinned-left column (so they scroll together as
  // a fixed group) and otherwise scrolls normally with the table body.
  const handleColumnPinningChange = (
    updater: ColumnPinningState | ((old: ColumnPinningState) => ColumnPinningState)
  ) => {
    setColumnPinning(prev => {
      const next = typeof updater === 'function' ? updater(prev) : updater
      const left = (next.left ?? []).filter(id => id !== 'select')

      return { ...next, left: left.length ? ['select', ...left] : [] }
    })
  }

  const columns = useMemo<ColumnDef<Issue>[]>(() => {
    const updateIssue = (id: string, patch: Partial<Issue>) =>
      setRows(previous => mapIssues(previous, id, item => ({ ...item, ...patch })))

    const addSubIssue = (parent: Issue) =>
      setRows(previous =>
        mapIssues(previous, parent.id, item => ({
          ...item,
          subIssues: [
            ...(item.subIssues ?? []),
            {
              id: crypto.randomUUID(),
              number: getMaxNumber(previous) + 1,
              title: '',
              assignees: [],
              priority: item.priority,
              sprint: item.sprint,
              status: 'todo',
              type: 'task',
              estimate: 1,
              labels: [],
              reporter: item.reporter,
              createdAt: new Date().toISOString(),
              isDraft: true
            }
          ]
        }))
      )

    const commitDraft = (id: string, title: string) => updateIssue(id, { title, isDraft: false })

    const discardDraft = (id: string) => setRows(previous => removeIssue(previous, id))

    return [
      {
        id: 'select',
        enableHiding: false,
        enableSorting: false,
        header: ({ table }) => (
          <Checkbox
            checked={table.getIsAllPageRowsSelected() || (table.getIsSomePageRowsSelected() && 'indeterminate')}
            onCheckedChange={value => table.toggleAllRowsSelected(!!value)}
            aria-label='Select all'
          />
        ),
        cell: ({ row }) => (
          <Checkbox
            checked={row.getIsSelected()}
            onCheckedChange={value => row.toggleSelected(!!value)}
            aria-label='Select row'
            className='pointer-events-none'
          />
        ),
        size: 48
      },
      {
        id: 'issue',
        accessorKey: 'title',
        filterFn: (row, _columnId, filterValue) => {
          const query = String(filterValue).toLowerCase()

          return row.original.title.toLowerCase().includes(query) || `#${row.original.number}`.includes(query)
        },
        header: ({ column, table }) => (
          <ColumnHeaderMenu
            column={column}
            table={table}
            title='Issue Name'
            movableColumnIds={MOVABLE_COLUMN_IDS}
            icon={
              <IconPlaceholder
                lucide='FileTextIcon'
                tabler='IconFileText'
                hugeicons='File02Icon'
                phosphor='FileTextIcon'
                remixicon='RiFileTextLine'
              />
            }
          />
        ),
        cell: ({ row }) => {
          const { original } = row
          const subIssues = original.subIssues ?? []
          const doneCount = subIssues.filter(item => item.status === 'done').length

          return (
            <div
              className='flex min-w-0 items-center gap-1'
              style={{ paddingLeft: `${row.depth * SUB_ISSUE_INDENT_PX}px` }}
            >
              {row.getCanExpand() ? (
                <Button
                  variant='ghost'
                  size='icon-xs'
                  className='text-muted-foreground shrink-0'
                  onClick={row.getToggleExpandedHandler()}
                  aria-expanded={row.getIsExpanded()}
                  aria-label={
                    row.getIsExpanded()
                      ? `Collapse sub-issues of #${original.number}`
                      : `Expand sub-issues of #${original.number}`
                  }
                >
                  {row.getIsExpanded() ? (
                    <IconPlaceholder
                      lucide='ChevronDownIcon'
                      tabler='IconChevronDown'
                      hugeicons='ArrowDown01Icon'
                      phosphor='CaretDownIcon'
                      remixicon='RiArrowDownSLine'
                      className='size-4'
                      aria-hidden='true'
                    />
                  ) : (
                    <IconPlaceholder
                      lucide='ChevronRightIcon'
                      tabler='IconChevronRight'
                      hugeicons='ArrowRight01Icon'
                      phosphor='CaretRightIcon'
                      remixicon='RiArrowRightSLine'
                      className='size-4'
                      aria-hidden='true'
                    />
                  )}
                </Button>
              ) : (
                <span className='size-6 shrink-0' aria-hidden='true' />
              )}
              <IssueStateIcon status={original.status} />
              <EditableCell
                autoEdit={original.isDraft}
                placeholder='Issue name'
                label={`issue ${original.number} name`}
                value={original.title}
                validate={validateTitle}
                onCommit={value =>
                  original.isDraft ? commitDraft(original.id, value) : updateIssue(original.id, { title: value })
                }
                onCancel={original.isDraft ? () => discardDraft(original.id) : undefined}
                className='font-medium'
              >
                <span className='text-muted-foreground shrink-0 font-normal tabular-nums'>#{original.number}</span>
                <span className='truncate'>{original.title}</span>
              </EditableCell>
              {subIssues.length > 0 && (
                <span className='text-muted-foreground shrink-0 text-xs tabular-nums'>
                  {doneCount}/{subIssues.length}
                </span>
              )}
              {!original.isDraft && row.depth < MAX_SUB_ISSUE_DEPTH && (
                <Button
                  variant='ghost'
                  size='icon-xs'
                  className='text-muted-foreground shrink-0 opacity-0 transition-opacity group-hover/row:opacity-100 focus-visible:opacity-100'
                  aria-label={`Add sub-issue to #${original.number}`}
                  onClick={() => {
                    addSubIssue(original)
                    row.toggleExpanded(true)
                  }}
                >
                  <IconPlaceholder
                    lucide='PlusIcon'
                    tabler='IconPlus'
                    hugeicons='PlusSignIcon'
                    phosphor='PlusIcon'
                    remixicon='RiAddLine'
                    className='size-4'
                    aria-hidden='true'
                  />
                </Button>
              )}
            </div>
          )
        },
        size: 380
      },
      {
        id: 'assignees',
        accessorFn: row => people.find(person => person.id === row.assignees[0])?.name ?? '',
        header: ({ column, table }) => (
          <ColumnHeaderMenu
            column={column}
            table={table}
            title='Assignees'
            movableColumnIds={MOVABLE_COLUMN_IDS}
            icon={
              <IconPlaceholder
                lucide='UsersIcon'
                tabler='IconUsers'
                hugeicons='UserMultiple03Icon'
                phosphor='UsersIcon'
                remixicon='RiGroupLine'
              />
            }
          />
        ),
        cell: ({ row }) => (
          <AssigneesCell
            label={`issue ${row.original.number} assignees`}
            people={people}
            value={row.original.assignees}
            onChange={value => updateIssue(row.original.id, { assignees: value })}
          />
        ),
        size: 170
      },
      {
        id: 'priority',
        accessorKey: 'priority',
        filterFn: facetFilterFn,
        sortingFn: (a, b) => PRIORITY_IDS.indexOf(a.original.priority) - PRIORITY_IDS.indexOf(b.original.priority),
        header: ({ column, table }) => (
          <ColumnHeaderMenu
            column={column}
            table={table}
            title='Priority'
            movableColumnIds={MOVABLE_COLUMN_IDS}
            icon={
              <IconPlaceholder
                lucide='FlagIcon'
                tabler='IconFlag'
                hugeicons='Flag02Icon'
                phosphor='FlagIcon'
                remixicon='RiFlagLine'
              />
            }
          />
        ),
        cell: ({ row }) => (
          <EnumSelect
            value={row.original.priority}
            label={`issue ${row.original.number} priority`}
            options={PRIORITIES}
            renderOption={renderPlainOption}
            onChange={value => updateIssue(row.original.id, { priority: value })}
            className='w-32'
          />
        ),
        size: 150
      },
      {
        id: 'sprint',
        accessorKey: 'sprint',
        header: ({ column, table }) => (
          <ColumnHeaderMenu
            column={column}
            table={table}
            title='Sprint'
            movableColumnIds={MOVABLE_COLUMN_IDS}
            icon={
              <IconPlaceholder
                lucide='CalendarIcon'
                tabler='IconCalendar'
                hugeicons='Calendar04Icon'
                phosphor='CalendarBlankIcon'
                remixicon='RiCalendarLine'
              />
            }
          />
        ),
        cell: ({ row }) => (
          <EditableCell
            label={`issue ${row.original.number} sprint`}
            value={row.original.sprint}
            validate={validateSprint}
            onCommit={value => updateIssue(row.original.id, { sprint: value })}
          >
            <Badge variant='outline' className='font-normal'>
              {row.original.sprint}
            </Badge>
          </EditableCell>
        ),
        size: 150
      },
      {
        id: 'status',
        accessorKey: 'status',
        filterFn: facetFilterFn,
        sortingFn: (a, b) => STATUS_IDS.indexOf(a.original.status) - STATUS_IDS.indexOf(b.original.status),
        header: ({ column, table }) => (
          <ColumnHeaderMenu
            column={column}
            table={table}
            title='Status'
            movableColumnIds={MOVABLE_COLUMN_IDS}
            icon={
              <IconPlaceholder
                lucide='CircleDotIcon'
                tabler='IconCircleDot'
                hugeicons='CircleIcon'
                phosphor='CircleIcon'
                remixicon='RiRecordCircleLine'
              />
            }
          />
        ),
        cell: ({ row }) => (
          <EnumSelect
            value={row.original.status}
            label={`issue ${row.original.number} status`}
            options={STATUSES}
            onChange={value => updateIssue(row.original.id, { status: value })}
            className='w-36'
          />
        ),
        size: 170
      },
      {
        id: 'type',
        accessorKey: 'type',
        filterFn: facetFilterFn,
        header: ({ column, table }) => (
          <ColumnHeaderMenu
            column={column}
            table={table}
            title='Type'
            movableColumnIds={MOVABLE_COLUMN_IDS}
            icon={
              <IconPlaceholder
                lucide='TagIcon'
                tabler='IconTag'
                hugeicons='Tag01Icon'
                phosphor='TagIcon'
                remixicon='RiPriceTag3Line'
              />
            }
          />
        ),
        cell: ({ row }) => (
          <EnumSelect
            value={row.original.type}
            label={`issue ${row.original.number} type`}
            options={TYPES}
            onChange={value => updateIssue(row.original.id, { type: value })}
            className='w-32'
          />
        ),
        size: 150
      },
      {
        id: 'estimate',
        accessorKey: 'estimate',
        header: ({ column, table }) => (
          <ColumnHeaderMenu
            column={column}
            table={table}
            title='Estimate'
            movableColumnIds={MOVABLE_COLUMN_IDS}
            icon={
              <IconPlaceholder
                lucide='GaugeIcon'
                tabler='IconAdjustmentsHorizontal'
                hugeicons='DashboardSpeed01Icon'
                phosphor='GaugeIcon'
                remixicon='RiDashboardLine'
              />
            }
          />
        ),
        cell: ({ row }) => (
          <EditableCell
            label={`issue ${row.original.number} estimate`}
            value={String(row.original.estimate)}
            validate={validateEstimate}
            onCommit={value => updateIssue(row.original.id, { estimate: Number(value) })}
          >
            <span className='truncate tabular-nums'>{row.original.estimate} pts</span>
          </EditableCell>
        ),
        size: 120
      },
      {
        id: 'dueDate',
        accessorFn: row => row.dueDate ?? '',
        header: ({ column, table }) => (
          <ColumnHeaderMenu
            column={column}
            table={table}
            title='Due Date'
            movableColumnIds={MOVABLE_COLUMN_IDS}
            icon={
              <IconPlaceholder
                lucide='CalendarClockIcon'
                tabler='IconCalendarClock'
                hugeicons='Calendar01Icon'
                phosphor='CalendarCheckIcon'
                remixicon='RiCalendarScheduleLine'
              />
            }
          />
        ),
        cell: ({ row }) => (
          <span className='text-muted-foreground block truncate px-2 text-sm'>
            {row.original.dueDate ? formatDate(row.original.dueDate) : '-'}
          </span>
        ),
        size: 140
      },
      {
        id: 'labels',
        accessorFn: row => row.labels.join(', '),
        header: ({ column, table }) => (
          <ColumnHeaderMenu
            column={column}
            table={table}
            title='Labels'
            movableColumnIds={MOVABLE_COLUMN_IDS}
            icon={
              <IconPlaceholder
                lucide='HashIcon'
                tabler='IconHash'
                hugeicons='HashtagIcon'
                phosphor='HashIcon'
                remixicon='RiHashtag'
              />
            }
          />
        ),
        cell: ({ row }) => {
          const { labels } = row.original

          if (!labels.length) return <span className='text-muted-foreground px-2 text-sm'>-</span>

          return (
            <div className='flex min-w-0 items-center gap-1 px-2'>
              {labels.slice(0, MAX_VISIBLE_LABELS).map(label => (
                <Badge key={label} variant='outline' className='min-w-0 shrink font-normal'>
                  <span className='truncate'>{label}</span>
                </Badge>
              ))}
              {labels.length > MAX_VISIBLE_LABELS && (
                <span className='text-muted-foreground shrink-0 text-xs'>+{labels.length - MAX_VISIBLE_LABELS}</span>
              )}
            </div>
          )
        },
        size: 190
      },
      {
        id: 'reporter',
        accessorFn: row => people.find(person => person.id === row.reporter)?.name ?? '',
        header: ({ column, table }) => (
          <ColumnHeaderMenu
            column={column}
            table={table}
            title='Reporter'
            movableColumnIds={MOVABLE_COLUMN_IDS}
            icon={
              <IconPlaceholder
                lucide='UserIcon'
                tabler='IconUser'
                hugeicons='UserIcon'
                phosphor='UserIcon'
                remixicon='RiUserLine'
              />
            }
          />
        ),
        cell: ({ row }) => (
          <ReporterCell
            label={`issue ${row.original.number} reporter`}
            people={people}
            value={row.original.reporter}
            onChange={value => updateIssue(row.original.id, { reporter: value })}
          />
        ),
        size: 180
      },
      {
        id: 'createdAt',
        accessorKey: 'createdAt',
        sortingFn: 'datetime',
        header: ({ column, table }) => (
          <ColumnHeaderMenu
            column={column}
            table={table}
            title='Created'
            movableColumnIds={MOVABLE_COLUMN_IDS}
            icon={
              <IconPlaceholder
                lucide='ClockIcon'
                tabler='IconClock'
                hugeicons='Clock01Icon'
                phosphor='ClockIcon'
                remixicon='RiTimeLine'
              />
            }
          />
        ),
        cell: ({ row }) => (
          <span className='text-muted-foreground block truncate px-2 text-sm'>
            {formatDate(row.original.createdAt)}
          </span>
        ),
        size: 140
      },
      {
        id: 'actions',
        enableHiding: false,
        enableSorting: false,
        header: () => <span className='text-muted-foreground block text-center'>Actions</span>,
        cell: ({ row }) => (
          <div className='flex justify-center'>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant='ghost' size='icon' aria-label='Issue actions'>
                  <IconPlaceholder
                    lucide='EllipsisVerticalIcon'
                    tabler='IconDotsVertical'
                    hugeicons='EllipsisVertical'
                    phosphor='DotsThreeVerticalIcon'
                    remixicon='RiMore2Line'
                    className='size-4.5'
                    aria-hidden='true'
                  />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align='end' className='w-44'>
                <DropdownMenuGroup>
                  <DropdownMenuItem onClick={() => toast.info('View details', { description: 'Demo only.' })}>
                    <IconPlaceholder
                      lucide='EyeIcon'
                      tabler='IconEye'
                      hugeicons='ViewIcon'
                      phosphor='EyeIcon'
                      remixicon='RiEyeLine'
                      className='size-4'
                    />
                    <span>View Details</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => {
                      navigator.clipboard.writeText(`#${row.original.number}`)
                      toast.success('Copied', { description: 'Issue number copied to clipboard.' })
                    }}
                  >
                    <IconPlaceholder
                      lucide='CopyIcon'
                      tabler='IconCopy'
                      hugeicons='Copy01Icon'
                      phosphor='CopyIcon'
                      remixicon='RiFileCopyLine'
                      className='size-4'
                    />
                    <span>Copy Number</span>
                  </DropdownMenuItem>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuGroup>
                  <DropdownMenuItem
                    variant='destructive'
                    onClick={() => setRows(prev => removeIssue(prev, row.original.id))}
                  >
                    <IconPlaceholder
                      lucide='Trash2Icon'
                      tabler='IconTrash'
                      hugeicons='Delete02Icon'
                      phosphor='TrashIcon'
                      remixicon='RiDeleteBinLine'
                      className='size-4'
                    />
                    <span>Delete</span>
                  </DropdownMenuItem>
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        ),
        size: 100
      }
    ]
  }, [people])

  const table = useReactTable({
    data: rows,
    columns,
    getRowId: row => row.id,
    enableRowSelection: true,
    enableColumnPinning: true,
    state: {
      sorting,
      rowSelection,
      columnFilters,
      columnVisibility,
      columnOrder,
      columnPinning,
      pagination,
      expanded
    },
    onSortingChange: setSorting,
    onRowSelectionChange: setRowSelection,
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    onColumnOrderChange: setColumnOrder,
    onColumnPinningChange: handleColumnPinningChange,
    onPaginationChange: setPagination,
    onExpandedChange: setExpanded,
    getSubRows: row => row.subIssues,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getExpandedRowModel: getExpandedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getFacetedRowModel: getFacetedRowModel(),
    getFacetedUniqueValues: getFacetedUniqueValues(),
    filterFromLeafRows: true,
    autoResetPageIndex: false,
    autoResetExpanded: false,
    enableSortingRemoval: false
  })

  const visibleRows = table.getRowModel().rows
  const dragRef = useRef<{ anchor: number; select: boolean; base: RowSelectionState } | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [today] = useState(() => new Date())

  useEffect(() => {
    if (!isDragging) return

    const stopDrag = () => {
      dragRef.current = null
      setIsDragging(false)
    }

    window.addEventListener('pointerup', stopDrag)
    window.addEventListener('pointercancel', stopDrag)

    return () => {
      window.removeEventListener('pointerup', stopDrag)
      window.removeEventListener('pointercancel', stopDrag)
    }
  }, [isDragging])

  const applyDragRange = (index: number) => {
    const drag = dragRef.current

    if (!drag) return

    const [from, to] = drag.anchor <= index ? [drag.anchor, index] : [index, drag.anchor]
    const next = { ...drag.base }

    visibleRows.slice(from, to + 1).forEach(item => {
      if (drag.select) next[item.id] = true
      else delete next[item.id]
    })

    setRowSelection(next)
  }

  const startDrag = (index: number) => {
    const target = visibleRows[index]

    if (!target) return

    dragRef.current = { anchor: index, select: !target.getIsSelected(), base: rowSelection }
    setIsDragging(true)
    applyDragRange(index)
  }

  const [cellRange, setCellRange] = useState<CellRange | null>(null)
  const [isExtending, setIsExtending] = useState(false)

  useEffect(() => {
    if (!isExtending) return

    const stopExtending = () => setIsExtending(false)

    window.addEventListener('pointerup', stopExtending)
    window.addEventListener('pointercancel', stopExtending)

    return () => {
      window.removeEventListener('pointerup', stopExtending)
      window.removeEventListener('pointercancel', stopExtending)
    }
  }, [isExtending])

  useEffect(() => {
    if (!cellRange) return

    const clearOnEscape = (event: { key: string }) => {
      if (event.key === 'Escape') setCellRange(null)
    }

    window.addEventListener('keydown', clearOnEscape)

    return () => window.removeEventListener('keydown', clearOnEscape)
  }, [cellRange])

  useEffect(() => {
    setCellRange(null)
  }, [sorting, columnFilters, columnOrder, columnVisibility, columnPinning, expanded, pagination])

  const rangeBounds = cellRange
    ? {
        firstRow: Math.min(cellRange.anchorRow, cellRange.endRow),
        lastRow: Math.max(cellRange.anchorRow, cellRange.endRow),
        firstCol: Math.min(cellRange.anchorCol, cellRange.endCol),
        lastCol: Math.max(cellRange.anchorCol, cellRange.endCol)
      }
    : null

  const startExtending = (rowIndex: number, colIndex: number, fromRangeHandle: boolean) => {
    setCellRange(
      fromRangeHandle && rangeBounds
        ? {
            anchorRow: rangeBounds.firstRow,
            anchorCol: rangeBounds.firstCol,
            endRow: rangeBounds.lastRow,
            endCol: rangeBounds.lastCol
          }
        : { anchorRow: rowIndex, anchorCol: colIndex, endRow: rowIndex, endCol: colIndex }
    )
    setIsExtending(true)
  }

  const extendTo = (rowIndex: number, colIndex: number) => {
    if (!isExtending) return

    setCellRange(previous => previous && { ...previous, endRow: rowIndex, endCol: colIndex })
  }

  const allIssues = useMemo(() => flattenIssues(rows).filter(item => !item.isDraft), [rows])
  const completedCount = allIssues.filter(item => item.status === 'done').length

  const openIssues = allIssues.filter(item => item.status !== 'done' && item.dueDate)
  const overdueCount = openIssues.filter(item => new Date(item.dueDate as string) < today).length

  const dueThisWeekCount = openIssues.filter(item => {
    const due = new Date(item.dueDate as string).getTime()

    return due >= today.getTime() && due - today.getTime() <= 7 * DAY_MS
  }).length

  const issueColumn = table.getColumn('issue')
  const filteredRows = table.getFilteredRowModel().rows

  const { pages, showLeftEllipsis, showRightEllipsis } = usePagination({
    currentPage: table.getState().pagination.pageIndex + 1,
    totalPages: table.getPageCount(),
    paginationItemsToDisplay: 3
  })

  const pageIndex = table.getState().pagination.pageIndex
  const pageSize = table.getState().pagination.pageSize
  const rangeStart = filteredRows.length === 0 ? 0 : pageIndex * pageSize + 1
  const rangeEnd = Math.min((pageIndex + 1) * pageSize, filteredRows.length)

  const pageCount = table.getPageCount()

  useEffect(() => {
    if (pageCount > 0 && pageIndex >= pageCount) table.setPageIndex(pageCount - 1)
  }, [pageCount, pageIndex, table])

  const searchQuery = (issueColumn?.getFilterValue() as string) ?? ''
  const hasActiveFilters = columnFilters.length > 0

  const clearFilters = () => table.resetColumnFilters()

  const addIssue = () => {
    if (rows.some(item => item.isDraft)) return

    setRows(previous => [
      {
        id: crypto.randomUUID(),
        number: getMaxNumber(previous) + 1,
        title: '',
        assignees: [],
        priority: 'medium',
        sprint: 'Unplanned',
        status: 'backlog',
        type: 'task',
        estimate: 1,
        labels: [],
        reporter: people[0]?.id ?? '',
        createdAt: new Date().toISOString(),
        isDraft: true
      },
      ...previous
    ])
    table.resetColumnFilters()
    table.setSorting([])
    table.setPageIndex(0)
  }

  return (
    <div className='w-full'>
      <div className='flex items-center justify-between gap-3 border-b p-4'>
        <div className='flex flex-col gap-0.5'>
          <span className='text-sm font-medium'>Backlog</span>
          <span className='text-muted-foreground text-xs'>
            {filteredRows.length} of {rows.length} issues
          </span>
        </div>

        <Button onClick={addIssue}>
          <IconPlaceholder
            lucide='PlusIcon'
            tabler='IconPlus'
            hugeicons='PlusSignIcon'
            phosphor='PlusIcon'
            remixicon='RiAddLine'
            className='size-4'
          />
          New issue
        </Button>
      </div>

      <div className='flex flex-wrap justify-between gap-3 border-b p-4 sm:items-center'>
        <div className='flex flex-wrap items-center gap-2'>
          <InputGroup className='w-50 sm:w-56'>
            <InputGroupAddon>
              <IconPlaceholder
                lucide='SearchIcon'
                tabler='IconSearch'
                hugeicons='SearchIcon'
                phosphor='MagnifyingGlassIcon'
                remixicon='RiSearchLine'
              />
            </InputGroupAddon>
            <InputGroupInput
              value={searchQuery}
              onChange={e => issueColumn?.setFilterValue(e.target.value || undefined)}
              placeholder='Search issues...'
            />
          </InputGroup>

          <FacetFilter column={table.getColumn('status')} title='Status' options={STATUSES} />
          <FacetFilter column={table.getColumn('priority')} title='Priority' options={PRIORITIES} />
          <FacetFilter column={table.getColumn('type')} title='Type' options={TYPES} />

          {hasActiveFilters && (
            <Button variant='outline' onClick={clearFilters}>
              Clear filters
            </Button>
          )}
        </div>

        <div className='flex items-center gap-2'>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant='outline' className='gap-1.5'>
                <IconPlaceholder
                  lucide='Columns3Icon'
                  tabler='IconLayoutColumns'
                  hugeicons='Layout3ColumnIcon'
                  phosphor='ColumnsIcon'
                  remixicon='RiLayoutColumnLine'
                  className='size-3.5'
                />
                View
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align='end' className='w-44'>
              <DropdownMenuGroup>
                <DropdownMenuLabel>Toggle columns</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {table
                  .getAllColumns()
                  .filter(col => col.getCanHide())
                  .map(col => (
                    <DropdownMenuCheckboxItem
                      key={col.id}
                      checked={col.getIsVisible()}
                      onCheckedChange={value => col.toggleVisibility(!!value)}
                      onSelect={e => e.preventDefault()}
                    >
                      {COLUMN_LABELS[col.id] ?? col.id}
                    </DropdownMenuCheckboxItem>
                  ))}
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant='outline' className='gap-1.5'>
                <IconPlaceholder
                  lucide='EllipsisIcon'
                  tabler='IconDots'
                  hugeicons='MoreHorizontalCircle01Icon'
                  phosphor='DotsThreeIcon'
                  remixicon='RiMoreLine'
                  className='size-3.5'
                />
                Actions
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align='end' className='w-44'>
              <DropdownMenuItem onClick={() => toast.info('Export CSV', { description: 'Demo only.' })}>
                <IconPlaceholder
                  lucide='FileTextIcon'
                  tabler='IconFileText'
                  hugeicons='File02Icon'
                  phosphor='FileTextIcon'
                  remixicon='RiFileTextLine'
                  className='size-4'
                />
                Export CSV
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => toast.info('Refresh', { description: 'Demo only.' })}>
                <IconPlaceholder
                  lucide='RefreshCwIcon'
                  tabler='IconRefresh'
                  hugeicons='RefreshIcon'
                  phosphor='ArrowsClockwiseIcon'
                  remixicon='RiRefreshLine'
                  className='size-4'
                />
                Refresh
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => toast.info('View settings', { description: 'Demo only.' })}>
                <IconPlaceholder
                  lucide='SettingsIcon'
                  tabler='IconSettings'
                  hugeicons='Settings01Icon'
                  phosphor='GearIcon'
                  remixicon='RiSettings3Line'
                  className='size-4'
                />
                View settings
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <div className={cn('max-h-150 overflow-y-auto border-b', (isDragging || isExtending) && 'select-none')}>
        <UiTable className='table-fixed' style={{ width: table.getTotalSize(), minWidth: '100%' }}>
          <TableHeader className='sticky top-0 z-10'>
            {table.getHeaderGroups().map(headerGroup => (
              <TableRow key={headerGroup.id} className='hover:bg-transparent'>
                {headerGroup.headers.map((header, index) => {
                  // The first right-pinned column already draws its own left-edge divider (via
                  // getPinningStyles' box-shadow), so the scrollable column right before it must
                  // skip its own generic border-r here - otherwise the two lines stack up at that
                  // one seam, the only place a non-pinned column sits directly next to a pinned one.
                  const nextIsRightPinned = headerGroup.headers[index + 1]?.column.getIsPinned() === 'right'

                  return (
                    <TableHead
                      key={header.id}
                      style={{ width: `${header.getSize()}px`, ...getPinningStyles(header.column, table) }}
                      className={cn(
                        'bg-card text-muted-foreground h-10 px-2 last:pr-4',
                        header.column.id === 'select' && 'px-4',

                        // A pinned column's own box-shadow already draws its dividers, so the
                        // generic per-column border is skipped here to avoid a doubled-up line
                        // at the seam (this includes the select column, which pins silently
                        // alongside it and relies on the pinned column's own left-edge line
                        // rather than drawing one of its own).
                        !header.column.getIsPinned() && !nextIsRightPinned && 'border-r last:border-r-0',
                        header.column.getIsPinned() && 'bg-card'
                      )}
                    >
                      {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                    </TableHead>
                  )
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.length ? (
              table.getRowModel().rows.map((row, rowIndex) => {
                const cells = row.getVisibleCells()
                const isSelected = row.getIsSelected()
                const isBlockStart = isSelected && !visibleRows[rowIndex - 1]?.getIsSelected()
                const isBlockEnd = isSelected && !visibleRows[rowIndex + 1]?.getIsSelected()

                return (
                  <TableRow
                    key={row.id}
                    data-state={isSelected && 'selected'}
                    className={cn(row.original.isDraft && 'bg-muted/30')}
                  >
                    {cells.map((cell, index) => {
                      const nextIsRightPinned = cells[index + 1]?.column.getIsPinned() === 'right'
                      const isSelectCell = cell.column.id === 'select'
                      const isRangeCell = !NON_RANGE_COLUMN_IDS.includes(cell.column.id)

                      const inRange =
                        isRangeCell &&
                        rangeBounds !== null &&
                        rowIndex >= rangeBounds.firstRow &&
                        rowIndex <= rangeBounds.lastRow &&
                        index >= rangeBounds.firstCol &&
                        index <= rangeBounds.lastCol

                      const isHandleCell =
                        inRange && rowIndex === rangeBounds?.lastRow && index === rangeBounds?.lastCol

                      return (
                        <TableCell
                          key={cell.id}
                          style={{ width: `${cell.column.getSize()}px`, ...getPinningStyles(cell.column, table) }}
                          onPointerDown={
                            isSelectCell
                              ? event => event.button === 0 && startDrag(rowIndex)
                              : isRangeCell
                                ? event =>
                                    event.button === 0 &&
                                    setCellRange({
                                      anchorRow: rowIndex,
                                      anchorCol: index,
                                      endRow: rowIndex,
                                      endCol: index
                                    })
                                : undefined
                          }
                          onPointerEnter={
                            isSelectCell
                              ? () => applyDragRange(rowIndex)
                              : isRangeCell
                                ? () => extendTo(rowIndex, index)
                                : undefined
                          }
                          className={cn(
                            'group/cell relative h-12 px-2 first:pl-4 last:pr-4',
                            'before:pointer-events-none before:absolute before:inset-0 before:z-10 before:border-transparent',
                            'after:pointer-events-none after:absolute after:inset-0 after:z-10 after:border-transparent',
                            cell.column.getIsPinned() && 'bg-card',
                            !cell.column.getIsPinned() && !nextIsRightPinned && 'border-r last:border-r-0',
                            isSelectCell && 'cursor-pointer select-none',
                            inRange && 'before:border-foreground before:bg-foreground/5',
                            inRange && rowIndex === rangeBounds?.firstRow && 'before:border-t',
                            inRange && rowIndex === rangeBounds?.lastRow && 'before:border-b',
                            inRange && index === rangeBounds?.firstCol && 'before:border-l',
                            inRange && index === rangeBounds?.lastCol && 'before:border-r',
                            isSelected && 'after:border-foreground first:after:border-l last:after:border-r',
                            isBlockStart && 'after:border-t',
                            isBlockEnd && 'after:border-b'
                          )}
                        >
                          {flexRender(cell.column.columnDef.cell, cell.getContext())}
                          {isRangeCell && (
                            <span
                              aria-hidden='true'
                              onPointerDown={event => {
                                event.stopPropagation()
                                event.preventDefault()
                                startExtending(rowIndex, index, isHandleCell)
                              }}
                              className={cn(
                                'border-background bg-foreground absolute -right-1 -bottom-1 z-30 size-2 cursor-crosshair border max-sm:hidden',
                                isHandleCell ? 'block' : 'hidden group-hover/cell:block'
                              )}
                            />
                          )}
                        </TableCell>
                      )
                    })}
                  </TableRow>
                )
              })
            ) : (
              <TableRow className='hover:bg-transparent'>
                <TableCell colSpan={columns.length} className='h-24 text-center'>
                  No issues found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </UiTable>
      </div>

      <div className='text-muted-foreground flex items-center justify-between gap-3 border-b px-4 py-2 text-xs max-sm:flex-col max-sm:items-start'>
        <p>
          <span className='text-foreground font-medium tabular-nums'>{completedCount}</span> of {allIssues.length}{' '}
          issues completed
        </p>
        <p className='flex items-center gap-2'>
          <span className={cn('tabular-nums', overdueCount > 0 && 'text-destructive')}>{overdueCount} overdue</span>
          <span className='bg-muted-foreground/40 size-1 rounded-full' aria-hidden='true' />
          <span className='tabular-nums'>{dueThisWeekCount} due this week</span>
        </p>
      </div>

      <div className='flex items-center justify-between gap-3 px-4 py-3 max-sm:flex-col'>
        <div className='flex items-center gap-2'>
          <span className='text-muted-foreground text-sm whitespace-nowrap'>Rows per page</span>
          <Select value={`${pageSize}`} onValueChange={value => table.setPageSize(Number(value))}>
            <SelectTrigger className={cn('input-sm w-17.5', hideDefaultTriggerIcon)}>
              <SelectValue />
              <TriggerIcon />
            </SelectTrigger>
            <SelectContent position='popper' className='min-w-17.5'>
              <SelectGroup>
                {PAGE_SIZE_ITEMS.map(item => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>

        <div className='flex items-center gap-4 sm:gap-6'>
          <p className='text-muted-foreground text-sm whitespace-nowrap'>
            {rangeStart}-{rangeEnd} of {filteredRows.length}
          </p>

          <div className='flex items-center gap-1.5'>
            <Button
              className='disabled:pointer-events-none disabled:opacity-50'
              variant='ghost'
              size='icon-sm'
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage()}
              aria-label='Go to previous page'
            >
              <IconPlaceholder
                lucide='ChevronLeftIcon'
                tabler='IconChevronLeft'
                hugeicons='ArrowLeft01Icon'
                phosphor='CaretLeftIcon'
                remixicon='RiArrowLeftSLine'
                aria-hidden='true'
              />
            </Button>

            {showLeftEllipsis && <span className='text-muted-foreground px-1 text-sm'>...</span>}

            {pages.map(page => {
              const isActive = page === table.getState().pagination.pageIndex + 1

              return (
                <Button
                  key={page}
                  size='icon-sm'
                  variant={isActive ? 'secondary' : 'ghost'}
                  onClick={() => table.setPageIndex(page - 1)}
                  aria-current={isActive ? 'page' : undefined}
                >
                  {page}
                </Button>
              )
            })}

            {showRightEllipsis && <span className='text-muted-foreground px-1 text-sm'>...</span>}

            <Button
              className='disabled:pointer-events-none disabled:opacity-50'
              variant='ghost'
              size='icon-sm'
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage()}
              aria-label='Go to next page'
            >
              <IconPlaceholder
                lucide='ChevronRightIcon'
                tabler='IconChevronRight'
                hugeicons='ArrowRight01Icon'
                phosphor='CaretRightIcon'
                remixicon='RiArrowRightSLine'
                aria-hidden='true'
              />
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default IssuesDatatable
