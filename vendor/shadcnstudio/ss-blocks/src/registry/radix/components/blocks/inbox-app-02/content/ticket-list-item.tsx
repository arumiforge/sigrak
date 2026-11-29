// Component Imports
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { StatusBadge } from '@/components/shadcn-studio/blocks/inbox-app-02/content/ticket-badges'

// Type Imports
import type { Requester, Ticket } from '@/components/shadcn-studio/blocks/inbox-app-02/inbox-app-02'

// Util Imports
import {
  fromNow,
  ticketPriorityDotClass,
  ticketPriorityLabel,
  ticketTypeLabel
} from '@/components/shadcn-studio/blocks/inbox-app-02/inbox-app-02'
import { cn } from '@/lib/utils'

type Props = {
  ticket: Ticket
  requester?: Requester
  isActive: boolean
  onSelect: (id: string) => void
}

const TicketListItem = ({ ticket, requester, isActive, onSelect }: Props) => (
  <li>
    <Button
      variant='ghost'
      onClick={() => onSelect(ticket.id)}
      aria-current={isActive ? true : undefined}
      className={cn(
        'hover:bg-muted/60 h-auto w-full min-w-0 flex-col items-stretch justify-start gap-2 rounded-lg border border-transparent p-3 text-left whitespace-normal',
        isActive && 'border-primary/30 bg-primary/5 hover:bg-primary/5'
      )}
    >
      <div className='flex min-w-0 items-center gap-2'>
        <Avatar size='sm'>
          {requester?.avatar && <AvatarImage src={requester.avatar} alt={requester.name} />}
          <AvatarFallback delayMs={requester?.avatar ? 300 : undefined} className='text-[10px]'>
            {requester?.initials ?? '?'}
          </AvatarFallback>
        </Avatar>
        <span className='min-w-0 flex-1 truncate text-sm font-medium'>{requester?.name ?? 'Unknown'}</span>
        <span className='text-muted-foreground shrink-0 text-[11px] font-normal' suppressHydrationWarning>
          {fromNow(ticket.updatedAt)}
        </span>
      </div>

      <div className='min-w-0'>
        <p className='truncate text-sm font-medium'>{ticket.subject}</p>
        <p className='text-muted-foreground line-clamp-1 text-xs font-normal'>{ticket.description}</p>
      </div>

      <div className='flex flex-wrap items-center gap-2'>
        <StatusBadge status={ticket.status} />
        <span className='text-muted-foreground flex items-center gap-1 text-[11px] font-normal'>
          <span className={cn('size-1.5 shrink-0 rounded-full', ticketPriorityDotClass[ticket.priority])} />
          {ticketPriorityLabel[ticket.priority]}
        </span>
        <span className='text-muted-foreground text-[11px] font-normal'>· {ticketTypeLabel[ticket.type]}</span>
      </div>
    </Button>
  </li>
)

export default TicketListItem
