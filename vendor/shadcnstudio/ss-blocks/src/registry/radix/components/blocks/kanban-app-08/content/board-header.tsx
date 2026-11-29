'use client'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import {
  stageDotTones,
  type WorkstreamColumn
} from '@/components/shadcn-studio/blocks/kanban-app-08/content/board-configs'

// Util Imports
import { cn } from '@/lib/utils'

interface BoardHeaderProps {
  allCollapsed: boolean
  onToggleCollapseAll: () => void
}

export function BoardHeader({ allCollapsed, onToggleCollapseAll }: BoardHeaderProps) {
  return (
    <div className='flex flex-col gap-1 p-3 2xl:px-6'>
      <div className='flex flex-col items-start gap-3 sm:flex-row sm:items-center'>
        <div className='flex flex-col'>
          <span className='truncate text-lg font-semibold'>Workstreams</span>
          <span className='text-muted-foreground text-sm'>
            Three lanes across four stages — drag any card between cells.
          </span>
        </div>

        <Button className='sm:ml-auto' onClick={onToggleCollapseAll}>
          {allCollapsed ? 'Expand all' : 'Collapse all'}
        </Button>
      </div>
    </div>
  )
}

interface ColumnHeaderRowProps {
  columns: WorkstreamColumn[]
  countByColumn: Record<string, number>
  onAddCard: (columnId: string) => void
  onRenameColumn: (columnId: string) => void
  onDeleteColumn: (columnId: string) => void
}

export function ColumnHeaderRow({
  columns,
  countByColumn,
  onAddCard,
  onRenameColumn,
  onDeleteColumn
}: ColumnHeaderRowProps) {
  return (
    <Card className='bg-muted p-0'>
      <div className='grid grid-cols-[repeat(4,minmax(14rem,1fr))] gap-3 p-3 2xl:px-6'>
        {columns.map(column => (
          <ColumnHeaderCell
            key={column.id}
            column={column}
            count={countByColumn[column.id] ?? 0}
            onAdd={() => onAddCard(column.id)}
            onRename={() => onRenameColumn(column.id)}
            onDelete={() => onDeleteColumn(column.id)}
          />
        ))}
      </div>
    </Card>
  )
}

function ColumnHeaderCell({
  column,
  count,
  onAdd,
  onRename,
  onDelete
}: {
  column: WorkstreamColumn
  count: number
  onAdd: () => void
  onRename: () => void
  onDelete: () => void
}) {
  return (
    <Card className='min-w-56 flex-row items-center justify-between gap-2 px-3 py-2 shadow-none'>
      <div className='flex items-center gap-2'>
        <span className={cn('size-2 shrink-0 rounded-full', stageDotTones[column.tone])} />
        <span className='truncate text-sm font-medium'>{column.title}</span>
        <Badge variant='outline'>{count}</Badge>
      </div>

      <div className='flex items-center gap-1'>
        <Button
          size='icon-sm'
          variant='ghost'
          aria-label={`Add card to ${column.title}`}
          className='text-muted-foreground'
          onClick={onAdd}
        >
          <IconPlaceholder
            lucide='PlusIcon'
            tabler='IconPlus'
            hugeicons='PlusSignIcon'
            phosphor='PlusIcon'
            remixicon='RiAddLine'
            className='size-3.5'
          />
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button size='icon-sm' variant='ghost' aria-label={`${column.title} column actions`}>
              <IconPlaceholder
                lucide='EllipsisVerticalIcon'
                tabler='IconDotsVertical'
                hugeicons='MoreVerticalCircle01Icon'
                phosphor='DotsThreeVerticalIcon'
                remixicon='RiMore2Line'
                className='size-3.5'
              />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align='end' className='w-44'>
            <DropdownMenuItem onClick={onRename}>
              <IconPlaceholder
                lucide='PencilIcon'
                tabler='IconPencil'
                hugeicons='Edit03Icon'
                phosphor='PencilIcon'
                remixicon='RiPencilLine'
              />
              Rename column
            </DropdownMenuItem>
            <DropdownMenuItem variant='destructive' onClick={onDelete}>
              <IconPlaceholder
                lucide='Trash2Icon'
                tabler='IconTrash'
                hugeicons='Delete02Icon'
                phosphor='TrashIcon'
                remixicon='RiDeleteBinLine'
              />
              Delete column
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </Card>
  )
}
