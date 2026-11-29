'use client'

// Component Imports
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { KanbanItem, KanbanItemHandle } from '@/components/ui/kanban-component'
import {
  categoryTones,
  progressTones,
  type FeatureAssignee,
  type FeatureCard as FeatureCardData,
  type StageTone
} from '@/components/shadcn-studio/blocks/kanban-app-07/content/feature-configs'

// Util Imports
import { cn } from '@/lib/utils'

interface FeatureCardProps {
  card: FeatureCardData
  assignee?: FeatureAssignee
  stageTone: StageTone
  isOverlay?: boolean
  onOpen?: () => void
}

export function FeatureCard({ card, assignee, stageTone, isOverlay, onOpen }: FeatureCardProps) {
  const cardBody = (
    <Card className={cn('gap-0 py-0 shadow-none', isOverlay && 'rotate-1 shadow-xl')}>
      <CardContent
        className={cn('flex flex-col gap-2.5 p-3', !isOverlay && onOpen && 'cursor-pointer')}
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
          <div className='flex items-center gap-1.5'>
            <Avatar className='size-5'>
              {assignee?.avatar && <AvatarImage src={assignee.avatar} alt={assignee.name} loading='lazy' />}
              <AvatarFallback className='text-xs'>{assignee?.initials ?? '—'}</AvatarFallback>
            </Avatar>
            <span className='text-muted-foreground truncate text-xs'>{assignee?.name ?? 'Unassigned'}</span>
          </div>

          <Badge variant='secondary' className={cn('shrink-0', categoryTones[card.categoryTone])}>
            {card.category}
          </Badge>
        </div>

        <div className='flex flex-col gap-0.5'>
          <span className='truncate text-sm font-semibold'>{card.title}</span>
          <span className='text-muted-foreground truncate text-xs'>{card.description}</span>
        </div>

        <span className='text-muted-foreground/80 text-xs'>{card.meta}</span>

        <div className='flex flex-col gap-1.5'>
          <Progress
            value={card.progress}
            className={cn('**:data-[slot=progress-track]:h-1.5', progressTones[stageTone])}
          />

          <span className='text-muted-foreground text-xs'>
            {card.progressLabel} · {card.progress}%
          </span>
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
