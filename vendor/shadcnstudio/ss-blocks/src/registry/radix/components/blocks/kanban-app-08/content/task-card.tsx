'use client'

// Component Imports
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { KanbanItem, KanbanItemHandle } from '@/components/ui/kanban-component'
import {
  tagTones,
  type WorkstreamCard,
  type WorkstreamMember
} from '@/components/shadcn-studio/blocks/kanban-app-08/content/board-configs'

// Util Imports
import { cn } from '@/lib/utils'

interface TaskCardProps {
  card: WorkstreamCard
  assignee?: WorkstreamMember
  isOverlay?: boolean
  onOpen?: () => void
}

export function TaskCard({ card, assignee, isOverlay, onOpen }: TaskCardProps) {
  const cardBody = (
    <Card className={cn('gap-0 py-0 shadow-none', isOverlay && 'rotate-1 shadow-xl')}>
      <CardContent
        className={cn('flex flex-col gap-2 p-3', !isOverlay && onOpen && 'cursor-pointer')}
        onClick={!isOverlay && onOpen ? onOpen : undefined}
        onKeyDown={
          !isOverlay && onOpen
            ? e => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  onOpen()
                }
              }
            : undefined
        }
        role={!isOverlay && onOpen ? 'button' : undefined}
        tabIndex={!isOverlay && onOpen ? 0 : undefined}
      >
        <Badge variant='secondary' className={cn('w-fit', tagTones[card.tagTone])}>
          {card.tag}
        </Badge>

        <span className='truncate text-sm font-semibold'>{card.title}</span>

        <div className='flex items-center justify-between gap-2'>
          <span className='text-muted-foreground truncate text-xs tabular-nums'>
            {card.identifier} · {card.points} pts
          </span>

          <Avatar className='size-5 shrink-0'>
            {assignee?.avatar && <AvatarImage src={assignee.avatar} alt={assignee.name} loading='lazy' />}
            <AvatarFallback className='text-xs'>{assignee?.initials ?? '—'}</AvatarFallback>
          </Avatar>
        </div>
      </CardContent>
    </Card>
  )

  return (
    <KanbanItem value={card.id} className='rounded-xl'>
      {isOverlay ? cardBody : <KanbanItemHandle className='block cursor-grab'>{cardBody}</KanbanItemHandle>}
    </KanbanItem>
  )
}
