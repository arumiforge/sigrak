/* eslint-disable react-hooks/rules-of-hooks */
'use client'

import * as React from 'react'

import type { CSSProperties, ReactNode } from 'react'
import { createContext, useCallback, useContext, useLayoutEffect, useMemo, useRef, useState } from 'react'

import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'

import type {
  CollisionDetection,
  DragEndEvent,
  DragOverEvent,
  DragStartEvent,
  DropAnimation,
  Modifiers,
  UniqueIdentifier,
  DraggableAttributes,
  DraggableSyntheticListeners
} from '@dnd-kit/core'

import {
  closestCenter,
  DndContext,
  DragOverlay,
  KeyboardSensor,
  MeasuringStrategy,
  MouseSensor,
  pointerWithin,
  TouchSensor,
  useSensor,
  useSensors,
  defaultDropAnimationSideEffects
} from '@dnd-kit/core'

import {
  arrayMove,
  defaultAnimateLayoutChanges,
  rectSortingStrategy,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
  type AnimateLayoutChanges
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { createPortal } from 'react-dom'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'

import { cn } from '@/lib/utils'

// Stable module-level constants — never recreated, won't trigger dnd-kit effects
const measuringConfig = {
  droppable: { strategy: MeasuringStrategy.Always }
}

const mouseActivationConstraint = { distance: 10 }
const touchActivationConstraint = { delay: 250, tolerance: 5 }

interface KanbanContextProps<T> {
  columns: Record<string, T[]>
  setColumns: (columns: Record<string, T[]>) => void
  getItemId: (item: T) => string
  columnIds: string[]
  activeId: UniqueIdentifier | null
  setActiveId: (id: UniqueIdentifier | null) => void
  findContainer: (id: UniqueIdentifier) => string | undefined
  isColumn: (id: UniqueIdentifier) => boolean
  modifiers?: Modifiers
}

const KanbanContext = createContext<KanbanContextProps<any>>({
  columns: {},
  setColumns: () => {},
  getItemId: () => '',
  columnIds: [],
  activeId: null,
  setActiveId: () => {},
  findContainer: () => undefined,
  isColumn: () => false,
  modifiers: undefined
})

const ColumnContext = createContext<{
  attributes: DraggableAttributes
  listeners: DraggableSyntheticListeners | undefined
  isDragging?: boolean
  disabled?: boolean
}>({
  attributes: {} as DraggableAttributes,
  listeners: undefined,
  isDragging: false,
  disabled: false
})

const ItemContext = createContext<{
  listeners: DraggableSyntheticListeners | undefined
  isDragging?: boolean
  disabled?: boolean
}>({
  listeners: undefined,
  isDragging: false,
  disabled: false
})

const IsOverlayContext = createContext(false)

const animateLayoutChanges: AnimateLayoutChanges = args => defaultAnimateLayoutChanges({ ...args, wasDragging: true })

const dropAnimationConfig: DropAnimation = {
  sideEffects: defaultDropAnimationSideEffects({
    styles: { active: { opacity: '0.4' } }
  })
}

export interface KanbanMoveEvent {
  event: DragEndEvent
  activeContainer: string
  activeIndex: number
  overContainer: string
  overIndex: number
}

export interface KanbanRootProps<T> extends Omit<useRender.ComponentProps<'div'>, 'children'> {
  value: Record<string, T[]>
  onValueChange: (value: Record<string, T[]>) => void
  getItemValue: (item: T) => string
  children: ReactNode
  onMove?: (event: KanbanMoveEvent) => void
  modifiers?: Modifiers
}

function Kanban<T>({
  value,
  onValueChange,
  getItemValue,
  children,
  className,
  render,
  onMove,
  modifiers,
  ...props
}: KanbanRootProps<T>) {
  const columns = value
  const setColumns = onValueChange
  const [activeId, setActiveId] = useState<UniqueIdentifier | null>(null)
  const dndContextId = React.useId()

  // Refs so all callbacks read the latest values without being recreated on every render.
  // This breaks the cascade: columns change → callbacks recreate → DndContext re-registers → loop.
  const columnsRef = useRef(columns)

  columnsRef.current = columns

  const getItemValueRef = useRef(getItemValue)

  getItemValueRef.current = getItemValue

  const onMoveRef = useRef(onMove)

  onMoveRef.current = onMove

  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: mouseActivationConstraint }),
    useSensor(TouchSensor, { activationConstraint: touchActivationConstraint }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  )

  const columnIds = useMemo(() => Object.keys(columns), [columns])

  // isColumn only depends on columnIds (the keys, not the item arrays). Column keys don't
  // change when items are moved, so columnIds array values are stable during drags.
  const isColumn = useCallback((id: UniqueIdentifier) => columnIds.includes(id as string), [columnIds])

  // findContainer reads columnsRef so it doesn't need columns or getItemValue in its deps.
  const findContainer = useCallback(
    (id: UniqueIdentifier) => {
      if (isColumn(id)) return id as string
      const cols = columnsRef.current
      const getId = getItemValueRef.current

      return Object.keys(cols).find(key => cols[key].some(item => getId(item) === id))
    },
    [isColumn]
  )

  // Prefer the pointer's physical position over center-to-center distance so empty
  // columns are reliably detected and insertion ordering stays precise.
  const collisionDetection = useCallback<CollisionDetection>(
    args => {
      if (isColumn(args.active.id)) {
        return closestCenter({
          ...args,
          droppableContainers: args.droppableContainers.filter(container => isColumn(container.id))
        })
      }

      const pointerIntersections = pointerWithin(args)

      if (pointerIntersections.length > 0) {
        const itemHit = pointerIntersections.find(({ id }) => !isColumn(id))

        return itemHit ? [itemHit] : pointerIntersections.slice(0, 1)
      }

      return closestCenter(args)
    },
    [isColumn]
  )

  const handleDragStart = useCallback((event: DragStartEvent) => {
    setActiveId(event.active.id)
  }, [])

  // RAF refs throttle onDragOver: we only process the latest event per animation frame.
  // This prevents React from receiving dozens of setState calls per frame during rapid drags,
  // which is what causes "Maximum update depth exceeded".
  const dragOverRafRef = useRef<number | null>(null)
  const pendingDragOverRef = useRef<DragOverEvent | null>(null)

  const handleDragOver = useCallback(
    (event: DragOverEvent) => {
      if (onMoveRef.current) return

      // Always capture the latest event; only one RAF runs at a time.
      pendingDragOverRef.current = event
      if (dragOverRafRef.current !== null) return

      dragOverRafRef.current = requestAnimationFrame(() => {
        dragOverRafRef.current = null
        const latestEvent = pendingDragOverRef.current

        pendingDragOverRef.current = null
        if (!latestEvent) return

        const { active, over } = latestEvent

        if (!over) return

        const cols = columnsRef.current

        // Column reordering is live — reorder the column order itself as you drag over another column.
        if (isColumn(active.id)) {
          const keys = Object.keys(cols)
          const activeIndex = keys.indexOf(active.id as string)
          const overIndex = keys.indexOf(over.id as string)

          if (activeIndex === -1 || overIndex === -1 || activeIndex === overIndex) return

          const newOrder = arrayMove(keys, activeIndex, overIndex)
          const newColumns: Record<string, T[]> = {}

          newOrder.forEach(key => {
            newColumns[key] = cols[key]
          })

          setColumns(newColumns)

          return
        }

        const getId = getItemValueRef.current
        const activeContainer = findContainer(active.id)
        const overContainer = findContainer(over.id)

        if (!activeContainer || !overContainer) return

        // Same-column reordering is shown live by dnd-kit's own sortable transforms — no
        // state mutation needed until drop (handled in handleDragEnd).
        if (activeContainer === overContainer) return

        // Cross-column moves ARE committed live here, so the item visually lands in the
        // hovered column immediately and keeps reordering live as you keep dragging within it.
        const activeItems = cols[activeContainer]
        const overItems = cols[overContainer]
        const activeIndex = activeItems.findIndex((item: T) => getId(item) === active.id)

        if (activeIndex === -1) return

        let overIndex = overItems.findIndex((item: T) => getId(item) === over.id)

        if (isColumn(over.id) || overIndex === -1) {
          overIndex = overItems.length
        }

        const movedItem = activeItems[activeIndex]

        setColumns({
          ...cols,
          [activeContainer]: activeItems.filter((item: T) => getId(item) !== active.id),
          [overContainer]: [...overItems.slice(0, overIndex), movedItem, ...overItems.slice(overIndex)]
        })
      })
    },
    [findContainer, isColumn, setColumns]
  )

  const flushPendingDragOver = useCallback(() => {
    if (dragOverRafRef.current !== null) {
      cancelAnimationFrame(dragOverRafRef.current)
      dragOverRafRef.current = null
    }

    pendingDragOverRef.current = null
  }, [])

  const handleDragCancel = useCallback(() => {
    flushPendingDragOver()
    setActiveId(null)
  }, [flushPendingDragOver])

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      flushPendingDragOver()

      const { active, over } = event

      setActiveId(null)

      if (!over) return

      if (onMoveRef.current && !isColumn(active.id)) {
        const cols = columnsRef.current
        const getId = getItemValueRef.current
        const activeContainer = findContainer(active.id)
        const overContainer = findContainer(over.id)

        if (activeContainer && overContainer) {
          const activeIndex = cols[activeContainer].findIndex((item: T) => getId(item) === active.id)

          const overIndex = isColumn(over.id)
            ? cols[overContainer].length
            : cols[overContainer].findIndex((item: T) => getId(item) === over.id)

          onMoveRef.current({ event, activeContainer, activeIndex, overContainer, overIndex })
        }

        return
      }

      // Column reordering is committed live in handleDragOver.
      if (isColumn(active.id)) return

      // Cross-column moves are already committed live in handleDragOver — only the final
      // same-column reorder is left to commit here.
      const cols = columnsRef.current
      const getId = getItemValueRef.current
      const activeContainer = findContainer(active.id)
      const overContainer = findContainer(over.id)

      if (!activeContainer || !overContainer || activeContainer !== overContainer) return

      const items = cols[activeContainer]
      const activeIndex = items.findIndex((item: T) => getId(item) === active.id)
      let overIndex = items.findIndex((item: T) => getId(item) === over.id)

      // A drop in the column's empty space (gap between cards, or below the last
      // card) resolves `over` to the column itself rather than a specific card —
      // treat that as "move to the end" instead of silently discarding the drop.
      if (isColumn(over.id) || overIndex === -1) {
        overIndex = items.length - 1
      }

      if (activeIndex === -1 || overIndex === -1 || activeIndex === overIndex) return

      setColumns({
        ...cols,
        [activeContainer]: arrayMove(items, activeIndex, overIndex)
      })
    },
    [findContainer, isColumn, setColumns, flushPendingDragOver]
  )

  // Stable getItemId wrapper so context consumers don't re-render when the parent
  // passes a new inline arrow function reference.
  const stableGetItemId = useCallback((item: T) => getItemValueRef.current(item), [])

  const contextValue = useMemo(
    () => ({
      columns,
      setColumns,
      getItemId: stableGetItemId,
      columnIds,
      activeId,
      setActiveId,
      findContainer,
      isColumn,
      modifiers
    }),
    [columns, setColumns, stableGetItemId, columnIds, activeId, findContainer, isColumn, modifiers]
  )

  const defaultProps = {
    'data-slot': 'kanban',
    'data-dragging': activeId !== null,
    className: cn(activeId !== null && 'cursor-grabbing!', className),
    children
  }

  return (
    <KanbanContext.Provider value={contextValue}>
      <DndContext
        id={dndContextId}
        sensors={sensors}
        modifiers={modifiers}
        collisionDetection={collisionDetection}
        measuring={measuringConfig}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
        onDragCancel={handleDragCancel}
      >
        {useRender({
          defaultTagName: 'div',
          render,
          props: mergeProps<'div'>(defaultProps, props)
        })}
      </DndContext>
    </KanbanContext.Provider>
  )
}

export type KanbanBoardProps = useRender.ComponentProps<'div'>

function KanbanBoard({ className, render, ...props }: KanbanBoardProps) {
  const { columnIds } = useContext(KanbanContext)

  const defaultProps = {
    'data-slot': 'kanban-board',
    className: cn('grid auto-rows-fr gap-4 sm:grid-cols-3', className),
    children: props.children
  }

  return (
    <SortableContext items={columnIds} strategy={rectSortingStrategy}>
      {useRender({
        defaultTagName: 'div',
        render,
        props: mergeProps<'div'>(defaultProps, props)
      })}
    </SortableContext>
  )
}

export interface KanbanColumnProps extends useRender.ComponentProps<'div'> {
  value: string
  disabled?: boolean
}

function KanbanColumn({ value, className, render, disabled, ...props }: KanbanColumnProps) {
  const isOverlay = useContext(IsOverlayContext)

  const {
    setNodeRef,
    transform,
    transition,
    attributes,
    listeners,
    isDragging: isSortableDragging
  } = useSortable({
    id: value,
    disabled: disabled || isOverlay,
    animateLayoutChanges
  })

  if (isOverlay) {
    const defaultProps = {
      'data-slot': 'kanban-column',
      'data-value': value,
      'data-dragging': true,
      className: cn('group/kanban-column flex flex-col', className),
      children: props.children
    }

    return (
      <ColumnContext.Provider
        value={{
          attributes: {} as DraggableAttributes,
          listeners: undefined,
          isDragging: true,
          disabled: false
        }}
      >
        {useRender({
          defaultTagName: 'div',
          render,
          props: mergeProps<'div'>(defaultProps, props)
        })}
      </ColumnContext.Provider>
    )
  }

  const { activeId, isColumn } = useContext(KanbanContext)
  const isColumnDragging = activeId ? isColumn(activeId) : false

  const style = {
    transition,
    transform: CSS.Transform.toString(transform)
  } as CSSProperties

  const defaultProps = {
    'data-slot': 'kanban-column',
    'data-value': value,
    'data-dragging': isSortableDragging,
    'data-disabled': disabled,
    ref: setNodeRef,
    style,
    className: cn(
      'group/kanban-column flex flex-col',
      isSortableDragging && 'z-50 opacity-50',
      disabled && 'opacity-50',
      className
    ),
    children: props.children
  }

  return (
    <ColumnContext.Provider value={{ attributes, listeners, isDragging: isColumnDragging, disabled }}>
      {useRender({
        defaultTagName: 'div',
        render,
        props: mergeProps<'div'>(defaultProps, props)
      })}
    </ColumnContext.Provider>
  )
}

export interface KanbanColumnHandleProps extends useRender.ComponentProps<'div'> {
  cursor?: boolean
}

function KanbanColumnHandle({ className, render, cursor = true, ...props }: KanbanColumnHandleProps) {
  const { attributes, listeners, isDragging, disabled } = useContext(ColumnContext)

  const defaultProps = {
    'data-slot': 'kanban-column-handle',
    'data-dragging': isDragging,
    'data-disabled': disabled,
    suppressHydrationWarning: true,
    ...attributes,
    ...listeners,
    className: cn(
      'opacity-0 transition-opacity group-hover/kanban-column:opacity-100',
      cursor && (isDragging ? 'cursor-grabbing!' : 'cursor-grab!'),
      className
    ),
    children: props.children
  }

  return useRender({
    defaultTagName: 'div',
    render,
    props: mergeProps<'div'>(defaultProps, props)
  })
}

export interface KanbanItemProps extends useRender.ComponentProps<'div'> {
  value: string
  disabled?: boolean
}

function KanbanItem({ value, className, render, disabled, ...props }: KanbanItemProps) {
  const isOverlay = useContext(IsOverlayContext)

  const {
    setNodeRef,
    transform,
    transition,
    attributes,
    listeners,
    isDragging: isSortableDragging
  } = useSortable({
    id: value,
    disabled: disabled || isOverlay,
    animateLayoutChanges
  })

  if (isOverlay) {
    const defaultProps = {
      'data-slot': 'kanban-item',
      'data-value': value,
      'data-dragging': true,
      className: cn(className),
      children: props.children
    }

    return (
      <ItemContext.Provider value={{ listeners: undefined, isDragging: true, disabled: false }}>
        {useRender({
          defaultTagName: 'div',
          render,
          props: mergeProps<'div'>(defaultProps, props)
        })}
      </ItemContext.Provider>
    )
  }

  const { activeId, isColumn } = useContext(KanbanContext)
  const isItemDragging = activeId ? !isColumn(activeId) : false

  const style = {
    transition,
    transform: CSS.Transform.toString(transform)
  } as CSSProperties

  const defaultProps = {
    'data-slot': 'kanban-item',
    'data-value': value,
    'data-dragging': isSortableDragging,
    'data-disabled': disabled,
    suppressHydrationWarning: true,
    ref: setNodeRef,
    style,
    ...attributes,
    ...listeners,
    className: cn(isSortableDragging && 'z-50 opacity-50', disabled && 'opacity-50', className),
    children: props.children
  }

  return (
    <ItemContext.Provider value={{ listeners, isDragging: isItemDragging, disabled }}>
      {useRender({
        defaultTagName: 'div',
        render,
        props: mergeProps<'div'>(defaultProps, props)
      })}
    </ItemContext.Provider>
  )
}

export interface KanbanItemHandleProps extends useRender.ComponentProps<'div'> {
  cursor?: boolean
}

function KanbanItemHandle({ className, render, cursor = true, ...props }: KanbanItemHandleProps) {
  const { listeners, isDragging, disabled } = useContext(ItemContext)

  const defaultProps = {
    'data-slot': 'kanban-item-handle',
    'data-dragging': isDragging,
    'data-disabled': disabled,
    ...listeners,
    className: cn(cursor && (isDragging ? 'cursor-grabbing!' : 'cursor-grab!'), className),
    children: props.children
  }

  return useRender({
    defaultTagName: 'div',
    render,
    props: mergeProps<'div'>(defaultProps, props)
  })
}

export interface KanbanColumnContentProps extends useRender.ComponentProps<'div'> {
  value: string

  items?: string[]
}

function KanbanColumnContent({ value, render, items, ...props }: KanbanColumnContentProps) {
  const { columns, getItemId } = useContext(KanbanContext)

  const itemIds = useMemo(() => items ?? columns[value]?.map(getItemId) ?? [], [items, columns, getItemId, value])

  const defaultProps = {
    'data-slot': 'kanban-column-content',
    children: props.children
  }

  return (
    <SortableContext items={itemIds} strategy={verticalListSortingStrategy}>
      {useRender({
        defaultTagName: 'div',
        render,
        props: mergeProps<'div'>(defaultProps, props)
      })}
    </SortableContext>
  )
}

export interface KanbanOverlayProps extends Omit<React.ComponentProps<typeof DragOverlay>, 'children'> {
  children?: ReactNode | ((params: { value: UniqueIdentifier; variant: 'column' | 'item' }) => ReactNode)
}

function KanbanOverlay({ children, className, ...props }: KanbanOverlayProps) {
  const { activeId, isColumn, modifiers } = useContext(KanbanContext)
  const [mounted, setMounted] = useState(false)

  useLayoutEffect(() => setMounted(true), [])

  const variant = activeId ? (isColumn(activeId) ? 'column' : 'item') : 'item'

  const content =
    activeId && children ? (typeof children === 'function' ? children({ value: activeId, variant }) : children) : null

  if (!mounted) return null

  return createPortal(
    <DragOverlay
      dropAnimation={dropAnimationConfig}
      modifiers={modifiers}
      className={cn('z-50', activeId && 'cursor-grabbing', className)}
      {...props}
    >
      <IsOverlayContext.Provider value={true}>{content}</IsOverlayContext.Provider>
    </DragOverlay>,
    document.body
  )
}

export interface KanbanAddColumnProps {
  onAdd: (title: string) => void
  validate?: (title: string) => string | undefined
}

function KanbanAddColumn({ onAdd, validate }: KanbanAddColumnProps) {
  const [open, setOpen] = useState(false)
  const [value, setValue] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  const trimmed = value.trim()
  const error = trimmed && validate ? validate(trimmed) : undefined

  function handleOpen() {
    setOpen(true)
    setTimeout(() => inputRef.current?.focus(), 0)
  }

  function handleConfirm() {
    if (!trimmed) return
    if (validate?.(trimmed)) return

    onAdd(trimmed)
    setValue('')
    setOpen(false)
  }

  function handleCancel() {
    setValue('')
    setOpen(false)
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') handleConfirm()
    if (e.key === 'Escape') handleCancel()
  }

  if (!open) {
    return (
      <button
        type='button'
        data-slot='kanban-add-column'
        onClick={handleOpen}
        className='border-border text-muted-foreground hover:border-border/80 hover:bg-muted/50 hover:text-foreground flex h-9 w-64 shrink-0 items-center gap-2 rounded-lg border border-dashed bg-transparent px-3 text-sm transition-colors'
      >
        <IconPlaceholder
          lucide='PlusIcon'
          tabler='IconPlus'
          hugeicons='PlusSignIcon'
          phosphor='PlusIcon'
          remixicon='RiAddLine'
          className='size-4'
        />
        Add New Column
      </button>
    )
  }

  return (
    <Card data-slot='kanban-add-column' className='bg-muted h-fit shrink-0 py-4'>
      <CardContent className='flex flex-col gap-2.5 px-4'>
        <Input
          ref={inputRef}
          value={value}
          onChange={e => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder='Add Column Title...'
          className='bg-card'
          aria-invalid={!!error}
          autoFocus
        />
        {error && <p className='text-destructive text-xs'>{error}</p>}
        <div className='flex items-center gap-1.5'>
          <Button size='sm' onClick={handleConfirm} disabled={!trimmed || !!error}>
            Add
          </Button>
          <Button size='sm' variant='outline' onClick={handleCancel}>
            Cancel
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

export interface KanbanAddItemProps {
  onAdd: (title: string) => void
}

function KanbanAddItem({ onAdd }: KanbanAddItemProps) {
  const [open, setOpen] = useState(false)
  const [value, setValue] = useState('')
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  function handleOpen() {
    setOpen(true)
    setTimeout(() => textareaRef.current?.focus(), 0)
  }

  function handleConfirm() {
    const trimmed = value.trim()

    if (trimmed) {
      onAdd(trimmed)
    }

    setValue('')
    setOpen(false)
  }

  function handleCancel() {
    setValue('')
    setOpen(false)
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleConfirm()
    }

    if (e.key === 'Escape') handleCancel()
  }

  if (!open) {
    return (
      <button
        type='button'
        data-slot='kanban-add-item'
        onClick={handleOpen}
        className='text-muted-foreground hover:bg-muted hover:text-foreground flex w-full items-center gap-1.5 rounded-md px-2 py-1.5 text-sm transition-colors'
      >
        <IconPlaceholder
          lucide='PlusIcon'
          tabler='IconPlus'
          hugeicons='PlusSignIcon'
          phosphor='PlusIcon'
          remixicon='RiAddLine'
          className='size-3.5'
        />
        Add New Item
      </button>
    )
  }

  return (
    <div data-slot='kanban-add-item' className='flex flex-col gap-2'>
      <Textarea
        autoFocus
        ref={textareaRef}
        value={value}
        onChange={e => setValue(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder='Add Content...'
        className='bg-card'
      />
      <div className='flex items-center gap-1.5'>
        <Button size='sm' onClick={handleConfirm}>
          Add card
        </Button>
        <Button size='sm' variant='outline' onClick={handleCancel}>
          Cancel
        </Button>
      </div>
    </div>
  )
}

export {
  Kanban,
  KanbanBoard,
  KanbanColumn,
  KanbanColumnHandle,
  KanbanItem,
  KanbanItemHandle,
  KanbanColumnContent,
  KanbanOverlay,
  KanbanAddColumn,
  KanbanAddItem
}
