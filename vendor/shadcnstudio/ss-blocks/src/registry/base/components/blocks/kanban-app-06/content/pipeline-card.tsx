'use client'

// React Imports
import type { ComponentProps } from 'react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Card, CardContent } from '@/components/ui/card'
import { KanbanItem, KanbanItemHandle } from '@/components/ui/kanban-component'
import { Rating } from '@/components/ui/rating'
import {
  tagMeta,
  formatCompactCurrency,
  formatDate,
  type PipelineDeal
} from '@/components/shadcn-studio/blocks/kanban-app-06/content/pipeline-configs'

// Util Imports
import { cn } from '@/lib/utils'

function getInitials(name: string) {
  return name
    .split(' ')
    .map(part => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()
}

interface PipelineCardProps extends Omit<ComponentProps<typeof KanbanItem>, 'value' | 'children'> {
  deal: PipelineDeal
  isOverlay?: boolean
  onOpen?: () => void
}

export function PipelineCard({ deal, isOverlay, onOpen, className, ...props }: PipelineCardProps) {
  // Vars
  const tag = tagMeta[deal.tag]

  const cardBody = (
    <Card className={cn('gap-0 py-0 shadow-none', isOverlay && 'rotate-1 shadow-xl')}>
      <CardContent
        className={cn('flex flex-col gap-3 p-4', !isOverlay && onOpen && 'cursor-pointer')}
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
        <div className='flex items-center gap-2'>
          <Avatar size='sm' className='shrink-0 rounded-sm bg-transparent *:rounded-sm after:border-0'>
            {deal.companyLogo && <AvatarImage src={deal.companyLogo} alt={deal.name} className='object-contain' />}
            <AvatarFallback className='bg-muted text-muted-foreground rounded-sm'>
              {getInitials(deal.name)}
            </AvatarFallback>
          </Avatar>
          <span className='flex-1 truncate text-base font-semibold'>{deal.name}</span>
          <span className={cn('shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium', tag.className)}>
            {tag.label}
          </span>
        </div>

        <div className='flex items-center gap-2 text-sm'>
          <IconPlaceholder
            lucide='DollarSignIcon'
            tabler='IconCurrencyDollar'
            hugeicons='Dollar02Icon'
            phosphor='CurrencyDollarIcon'
            remixicon='RiMoneyDollarCircleLine'
            className='text-muted-foreground/70 size-4 shrink-0'
          />
          {deal.amount ? (
            <span className='shrink-0 font-semibold tabular-nums'>{formatCompactCurrency(deal.amount)}</span>
          ) : null}
          {deal.description && <span className='text-muted-foreground truncate'>{deal.description}</span>}
        </div>

        <div className='flex items-center gap-2 text-sm'>
          <IconPlaceholder
            lucide='CalendarIcon'
            tabler='IconCalendar'
            hugeicons='Calendar04Icon'
            phosphor='CalendarBlankIcon'
            remixicon='RiCalendarLine'
            className='text-muted-foreground/70 size-4 shrink-0'
          />
          {deal.nextStep && <span className='truncate'>{deal.nextStep}</span>}
          {deal.nextStepDate && (
            <span className='text-muted-foreground ml-auto shrink-0'>{formatDate(deal.nextStepDate)}</span>
          )}
        </div>

        {deal.ownerName && (
          <div className='flex items-center gap-2 text-sm'>
            <IconPlaceholder
              lucide='UserRoundIcon'
              tabler='IconUserCircle'
              hugeicons='UserCircleIcon'
              phosphor='UserCircleIcon'
              remixicon='RiUserLine'
              className='text-muted-foreground/70 size-4 shrink-0'
            />
            <Avatar className='size-5'>
              {deal.ownerAvatar && <AvatarImage src={deal.ownerAvatar} alt={deal.ownerName} loading='lazy' />}
              <AvatarFallback className='text-xs'>{deal.ownerName.slice(0, 2)}</AvatarFallback>
            </Avatar>
            <span className='truncate'>{deal.ownerName}</span>
          </div>
        )}

        {deal.rating != null && (
          <div className='flex items-center gap-2'>
            <IconPlaceholder
              lucide='StarIcon'
              tabler='IconStar'
              hugeicons='StarIcon'
              phosphor='StarIcon'
              remixicon='RiStarLine'
              className='text-muted-foreground/70 size-4 shrink-0'
            />
            <Rating value={deal.rating} readOnly precision={0.5} size={18} variant='yellow' />
          </div>
        )}

        <div className='flex items-center justify-between gap-2 border-t pt-3'>
          <div className='text-muted-foreground flex items-center gap-3 text-sm'>
            <span className='flex items-center gap-1.5'>
              <IconPlaceholder
                lucide='PaperclipIcon'
                tabler='IconPaperclip'
                hugeicons='AttachmentIcon'
                phosphor='PaperclipIcon'
                remixicon='RiAttachment2'
                className='size-4'
              />
              {deal.attachments ?? 0}
            </span>
            <span className='flex items-center gap-1.5'>
              <IconPlaceholder
                lucide='ListChecksIcon'
                tabler='IconListCheck'
                hugeicons='CheckmarkSquare04Icon'
                phosphor='CheckSquareIcon'
                remixicon='RiCheckboxLine'
                className='size-4'
              />
              {deal.checklist ?? 0}
            </span>
            <span className='flex items-center gap-1.5'>
              <IconPlaceholder
                lucide='MessageSquareIcon'
                tabler='IconMessage'
                hugeicons='Comment02Icon'
                phosphor='ChatIcon'
                remixicon='RiChat4Line'
                className='size-4'
              />
              {deal.comments ?? 0}
            </span>
          </div>

          {deal.dueLabel && (
            <span className='text-muted-foreground flex shrink-0 items-center gap-1.5 text-sm'>
              <IconPlaceholder
                lucide='ClockIcon'
                tabler='IconClock'
                hugeicons='Clock01Icon'
                phosphor='ClockIcon'
                remixicon='RiTimeLine'
                className='size-4'
              />
              {deal.dueLabel}
            </span>
          )}
        </div>
      </CardContent>
    </Card>
  )

  return (
    <KanbanItem value={deal.id} className={cn('rounded-xl', className)} {...props}>
      {isOverlay ? cardBody : <KanbanItemHandle className='block cursor-grab'>{cardBody}</KanbanItemHandle>}
    </KanbanItem>
  )
}
