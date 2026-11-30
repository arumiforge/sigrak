import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  closestCenter,
  useSensor,
  useSensors,
  type Announcements,
  type DragEndEvent,
} from '@dnd-kit/core'
import { restrictToParentElement, restrictToVerticalAxis } from '@dnd-kit/modifiers'
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { Icon } from '~/components/icon'
import { Button } from '~/components/ui/button'
import { Checkbox } from '~/components/ui/checkbox'
import { Hint } from '~/components/ui/tooltip'
import { useT } from '~/lib/i18n'
import { cn } from '~/lib/utils'
import { moveId, moveIdTo, orderedIds, type ViewState } from './table_state'
import type { DataColumn } from './types'

type Props<Row> = {
  columns: DataColumn<Row>[]
  state: ViewState
  lockedIds: string[]
  onChange: (update: Pick<ViewState, 'order' | 'hidden' | 'pinned'>) => void
  onReset: () => void
}

/**
 * The Kolom panel (interaction-patterns.md: show or hide, reorder by
 * drag or "Geser ke kiri/kanan", pin): a sortable list on dnd-kit
 * (studio `datatable-drag-and-drop`, `components/sortable`) with the
 * keyboard sensor and Indonesian announcements, a 200 ms press before
 * a touch drag, and buttons that do the same without dragging
 * (WCAG 2.5.7).
 */
export function ColumnSettings<Row>({ columns, state, lockedIds, onChange, onReset }: Props<Row>) {
  const t = useT()
  const ids = orderedIds(
    columns.map((column) => column.id),
    state.order
  )
  const byId = new Map(columns.map((column) => [column.id, column]))
  const hidden = new Set(state.hidden ?? [])
  const pinned = state.pinned ?? []
  const name = (id: string | number) => byId.get(String(id))?.header ?? String(id)
  const position = (id: string | number) => ids.indexOf(String(id)) + 1

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  )

  const announcements: Announcements = {
    onDragStart: ({ active }) => t('table.columns.dnd_picked', { column: name(active.id) }),
    onDragOver: ({ active, over }) =>
      over
        ? t('table.columns.dnd_over', {
            column: name(active.id),
            position: position(over.id),
            total: ids.length,
          })
        : undefined,
    onDragEnd: ({ active, over }) =>
      t('table.columns.dnd_dropped', {
        column: name(active.id),
        position: position(over?.id ?? active.id),
        total: ids.length,
      }),
    onDragCancel: ({ active }) => t('table.columns.dnd_cancelled', { column: name(active.id) }),
  }

  const setOrder = (order: string[]) => onChange({ order, hidden: state.hidden, pinned })

  const onDragEnd = (event: DragEndEvent) => {
    if (!event.over || event.active.id === event.over.id) return
    setOrder(moveIdTo(ids, String(event.active.id), String(event.over.id)))
  }

  return (
    <div className="space-y-3">
      <p className="text-xs text-muted-foreground">{t('table.columns.order_hint')}</p>
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        modifiers={[restrictToVerticalAxis, restrictToParentElement]}
        onDragEnd={onDragEnd}
        accessibility={{
          announcements,
          screenReaderInstructions: { draggable: t('table.columns.dnd_instructions') },
        }}
      >
        <SortableContext items={ids} strategy={verticalListSortingStrategy}>
          <ul className="space-y-1" aria-label={t('table.columns.title')}>
            {ids.map((id, index) => {
              const column = byId.get(id)!
              const locked = lockedIds.includes(id) || column.hideable === false
              return (
                <ColumnRow
                  key={id}
                  id={id}
                  label={column.header}
                  visible={locked || !hidden.has(id)}
                  locked={locked}
                  pinned={pinned.includes(id)}
                  first={index === 0}
                  last={index === ids.length - 1}
                  onVisible={(visible) =>
                    onChange({
                      order: state.order,
                      pinned,
                      hidden: visible ? [...hidden].filter((item) => item !== id) : [...hidden, id],
                    })
                  }
                  onMove={(delta) => setOrder(moveId(ids, id, delta))}
                  onPin={(pin) =>
                    onChange({
                      order: state.order,
                      hidden: state.hidden,
                      pinned: pin
                        ? [...pinned, id].slice(-3)
                        : pinned.filter((item) => item !== id),
                    })
                  }
                />
              )
            })}
          </ul>
        </SortableContext>
      </DndContext>
      <div className="flex flex-wrap gap-2 border-t pt-3">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => onChange({ order: state.order, pinned, hidden: [] })}
        >
          {t('table.columns.show_all')}
        </Button>
        <Button type="button" variant="ghost" size="sm" onClick={onReset}>
          {t('table.columns.reset')}
        </Button>
      </div>
    </div>
  )
}

function ColumnRow({
  id,
  label,
  visible,
  locked,
  pinned,
  first,
  last,
  onVisible,
  onMove,
  onPin,
}: {
  id: string
  label: string
  visible: boolean
  locked: boolean
  pinned: boolean
  first: boolean
  last: boolean
  onVisible: (visible: boolean) => void
  onMove: (delta: -1 | 1) => void
  onPin: (pin: boolean) => void
}) {
  const t = useT()
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id })
  const checkboxId = `column-visible-${id}`

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={cn(
        'flex items-center gap-1 rounded-md bg-popover pe-1',
        isDragging &&
          'relative z-10 rotate-1 shadow-lg ring-1 ring-primary/40 motion-reduce:rotate-0'
      )}
      data-testid="column-setting"
    >
      <button
        type="button"
        ref={setActivatorNodeRef}
        className="inline-flex size-9 shrink-0 cursor-grab touch-none items-center justify-center rounded-md text-muted-foreground hover:bg-accent active:cursor-grabbing"
        aria-label={t('table.columns.drag', { column: label })}
        {...attributes}
        {...listeners}
      >
        <Icon name="drag-handle" size={18} />
      </button>
      <Checkbox
        id={checkboxId}
        checked={visible}
        disabled={locked}
        onCheckedChange={(next) => onVisible(next === true)}
      />
      <label htmlFor={checkboxId} className="min-w-0 flex-1 cursor-pointer truncate ps-2 text-sm">
        {label}
      </label>
      <Hint label={pinned ? t('table.columns.unpin') : t('table.columns.pin')}>
        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          aria-pressed={pinned}
          aria-label={`${pinned ? t('table.columns.unpin') : t('table.columns.pin')}: ${label}`}
          onClick={() => onPin(!pinned)}
          className={cn(pinned && 'text-primary')}
        >
          <Icon name="pin" size={16} active={pinned} />
        </Button>
      </Hint>
      <Hint label={t('table.columns.move_left')}>
        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          disabled={first}
          aria-label={t('table.columns.move_left_named', { column: label })}
          onClick={() => onMove(-1)}
        >
          <Icon name="arrow-up" size={16} />
        </Button>
      </Hint>
      <Hint label={t('table.columns.move_right')}>
        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          disabled={last}
          aria-label={t('table.columns.move_right_named', { column: label })}
          onClick={() => onMove(1)}
        >
          <Icon name="arrow-down" size={16} />
        </Button>
      </Hint>
    </li>
  )
}
