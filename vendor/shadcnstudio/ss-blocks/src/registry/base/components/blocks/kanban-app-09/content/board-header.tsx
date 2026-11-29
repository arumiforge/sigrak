'use client'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { Progress } from '@/components/ui/progress'
import { Separator } from '@/components/ui/separator'
import {
  progressTones,
  stageDotTones,
  type SprintColumn
} from '@/components/shadcn-studio/blocks/kanban-app-09/content/board-configs'

// Util Imports
import { cn } from '@/lib/utils'

interface BoardHeaderProps {
  committedPts: number
  acceptedPts: number
  burnedPct: number
  remainingPts: number
}

export function BoardHeader({ committedPts, acceptedPts, burnedPct, remainingPts }: BoardHeaderProps) {
  return (
    <div className='flex flex-col gap-4 p-3 2xl:px-6'>
      <div className='flex flex-col'>
        <span className='truncate text-lg font-semibold'>Release 4.6</span>
        <span className='text-muted-foreground text-sm'>
          12 Oct – 26 Oct · Code freeze in 3 days. Columns show points against release capacity.
        </span>
      </div>

      <Card className='p-6 shadow-none'>
        <CardContent className='p-0'>
          <div className='flex gap-5 max-sm:flex-col'>
            <StatCard label='Committed' value={`${committedPts}`} icon='TicketIcon' />
            <Separator className='sm:hidden' />
            <Separator orientation='vertical' className='hidden sm:block' />
            <StatCard label='Accepted' value={`${acceptedPts}`} icon='CircleCheckIcon' />
            <Separator className='sm:hidden' />
            <Separator orientation='vertical' className='hidden sm:block' />
            <StatCard label='Remaining' value={`${remainingPts}`} icon='ListChecksIcon' />
            <Separator className='sm:hidden' />
            <Separator orientation='vertical' className='hidden sm:block' />
            <StatCard label='Burned' value={`${burnedPct}%`} icon='TrendingUpIcon' />
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

function StatCard({
  label,
  value,
  icon
}: {
  label: string
  value: string
  icon: 'TicketIcon' | 'CircleCheckIcon' | 'TrendingUpIcon' | 'ListChecksIcon'
}) {
  return (
    <div className='flex flex-1 items-center justify-between gap-4'>
      <div>
        <span className='text-foreground block text-2xl font-medium tabular-nums'>{value}</span>
        <span className='text-muted-foreground text-sm'>{label}</span>
      </div>

      <div className='bg-muted flex size-10 shrink-0 items-center justify-center rounded-lg'>
        {icon === 'TicketIcon' && (
          <IconPlaceholder
            lucide='TicketIcon'
            tabler='IconTicket'
            hugeicons='TicketIcon'
            phosphor='TicketIcon'
            remixicon='RiTicketLine'
            className='text-foreground size-6'
          />
        )}
        {icon === 'CircleCheckIcon' && (
          <IconPlaceholder
            lucide='CircleCheckIcon'
            tabler='IconCircleCheck'
            hugeicons='CheckmarkCircle02Icon'
            phosphor='CheckCircleIcon'
            remixicon='RiCheckboxCircleLine'
            className='text-foreground size-6'
          />
        )}
        {icon === 'TrendingUpIcon' && (
          <IconPlaceholder
            lucide='TrendingUpIcon'
            tabler='IconTrendingUp'
            hugeicons='TradeUpIcon'
            phosphor='TrendUpIcon'
            remixicon='RiArrowUpLine'
            className='text-foreground size-6'
          />
        )}
        {icon === 'ListChecksIcon' && (
          <IconPlaceholder
            lucide='ListChecksIcon'
            tabler='IconListCheck'
            hugeicons='CheckmarkSquare04Icon'
            phosphor='CheckSquareIcon'
            remixicon='RiCheckboxLine'
            className='text-foreground size-6'
          />
        )}
      </div>
    </div>
  )
}

interface ColumnHeaderRowProps {
  columns: SprintColumn[]
  pointsByColumn: Record<string, number>
  totalPoints: number
  onAddCard: (columnId: string) => void
  onChangeColumnColor: (columnId: string) => void
  onDeleteColumn: (columnId: string) => void
}

export function ColumnHeaderRow({
  columns,
  pointsByColumn,
  totalPoints,
  onAddCard,
  onChangeColumnColor,
  onDeleteColumn
}: ColumnHeaderRowProps) {
  return (
    <div className='grid grid-cols-[repeat(4,minmax(14rem,1fr))] gap-3 px-3 pt-3 2xl:px-6'>
      {columns.map(column => (
        <ColumnHeaderCell
          key={column.id}
          column={column}
          points={pointsByColumn[column.id] ?? 0}
          totalPoints={totalPoints}
          onAdd={() => onAddCard(column.id)}
          onChangeColor={() => onChangeColumnColor(column.id)}
          onDelete={() => onDeleteColumn(column.id)}
        />
      ))}
    </div>
  )
}

function ColumnHeaderCell({
  column,
  points,
  totalPoints,
  onAdd,
  onChangeColor,
  onDelete
}: {
  column: SprintColumn
  points: number
  totalPoints: number
  onAdd: () => void
  onChangeColor: () => void
  onDelete: () => void
}) {
  const progress = totalPoints ? Math.round((points / totalPoints) * 100) : 0

  return (
    <div className='flex min-w-56 flex-col gap-1.5'>
      <div className='flex items-center justify-between gap-2'>
        <div className='flex items-center gap-2'>
          <span className={cn('size-2 shrink-0 rounded-full', stageDotTones[column.tone])} />
          <span className='truncate text-sm font-medium'>{column.title}</span>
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
            <DropdownMenuTrigger
              render={<Button size='icon-sm' variant='ghost' aria-label={`${column.title} column actions`} />}
            >
              <IconPlaceholder
                lucide='EllipsisVerticalIcon'
                tabler='IconDotsVertical'
                hugeicons='MoreVerticalCircle01Icon'
                phosphor='DotsThreeVerticalIcon'
                remixicon='RiMore2Line'
                className='size-3.5'
              />
            </DropdownMenuTrigger>
            <DropdownMenuContent align='end' className='w-44'>
              <DropdownMenuItem onClick={onChangeColor}>
                <IconPlaceholder
                  lucide='PaletteIcon'
                  tabler='IconPalette'
                  hugeicons='PaintBoardIcon'
                  phosphor='PaletteIcon'
                  remixicon='RiPaletteLine'
                />
                Change colour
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
      </div>

      <div className='flex flex-col gap-1'>
        <Badge variant='outline' className='w-fit font-normal'>
          {points} / {totalPoints} pts
        </Badge>
        <Progress value={progress} className={cn('**:data-[slot=progress-track]:h-1.5', progressTones[column.tone])} />
      </div>
    </div>
  )
}
