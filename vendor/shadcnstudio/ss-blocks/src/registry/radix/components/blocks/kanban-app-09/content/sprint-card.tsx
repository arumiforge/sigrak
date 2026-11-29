'use client'

// Component Imports
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { KanbanItem, KanbanItemHandle } from '@/components/ui/kanban-component'
import type {
  SprintCardData,
  SprintMember
} from '@/components/shadcn-studio/blocks/kanban-app-09/content/board-configs'

// Util Imports
import { cn } from '@/lib/utils'

interface SprintCardProps {
  card: SprintCardData
  assignee?: SprintMember
  isOverlay?: boolean
  onOpen?: () => void
}

export function SprintCard({ card, assignee, isOverlay, onOpen }: SprintCardProps) {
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
        <div className='flex items-center justify-between gap-2'>
          <span className='text-muted-foreground truncate text-xs tabular-nums'>{card.identifier}</span>

          {card.blocked && (
            <Badge
              variant='secondary'
              className={cn('shrink-0 gap-1', 'border-destructive/30 bg-destructive/10 text-destructive')}
            >
              <span className='bg-destructive size-1.5 rounded-full' />
              Blocked
            </Badge>
          )}
        </div>

        <span className='truncate text-sm font-semibold'>{card.title}</span>

        <div className='flex items-center justify-between gap-2'>
          <Badge variant='secondary' className='tabular-nums'>
            {card.points}
          </Badge>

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
