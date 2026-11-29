// Type Imports
import type { TicketStatus } from '@/components/shadcn-studio/blocks/inbox-app-02/inbox-app-02'

// Util Imports
import {
  ticketStatusBadgeClass,
  ticketStatusDotClass,
  ticketStatusLabel
} from '@/components/shadcn-studio/blocks/inbox-app-02/inbox-app-02'
import { cn } from '@/lib/utils'

export const StatusBadge = ({ status, className }: { status: TicketStatus; className?: string }) => (
  <span
    className={cn(
      'inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium',
      ticketStatusBadgeClass[status],
      className
    )}
  >
    {ticketStatusLabel[status]}
  </span>
)

export const StatusDot = ({ status, className }: { status: TicketStatus; className?: string }) => (
  <span
    role='img'
    aria-label={ticketStatusLabel[status]}
    title={ticketStatusLabel[status]}
    className={cn('size-2.5 shrink-0 rounded-full', ticketStatusDotClass[status], className)}
  />
)
