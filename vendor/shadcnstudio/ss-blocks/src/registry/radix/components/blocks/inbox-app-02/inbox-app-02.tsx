'use client'

// React Imports
import { useEffect, useState } from 'react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle
} from '@/components/ui/alert-dialog'
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
import TicketConversation from '@/components/shadcn-studio/blocks/inbox-app-02/content/ticket-conversation'
import TicketDialog from '@/components/shadcn-studio/blocks/inbox-app-02/content/ticket-dialog'
import TicketEmptyState from '@/components/shadcn-studio/blocks/inbox-app-02/content/ticket-empty-state'
import TicketHeader from '@/components/shadcn-studio/blocks/inbox-app-02/content/ticket-header'
import TicketListPanel from '@/components/shadcn-studio/blocks/inbox-app-02/content/ticket-list-panel'
import TicketProperties from '@/components/shadcn-studio/blocks/inbox-app-02/content/ticket-properties'

// Util Imports
import { cn } from '@/lib/utils'

export type TicketStatus = 'open' | 'in_progress' | 'on_hold' | 'resolved' | 'closed'

export type TicketPriority = 'low' | 'medium' | 'high' | 'urgent'

export type TicketType = 'question' | 'incident' | 'problem' | 'task' | 'feature_request'

export type TicketChannel = 'email' | 'chat' | 'phone' | 'web' | 'social'

export type TicketCommentAuthorType = 'agent' | 'requester' | 'note'

export type Requester = {
  id: string
  name: string
  initials: string
  email: string
  company?: string
  avatar?: string
}

export type Agent = {
  id: string
  name: string
  initials: string
  avatar?: string
}

export type TicketComment = {
  id: string
  authorId: string
  authorType: TicketCommentAuthorType
  content: string
  createdAt: string
}

export type Ticket = {
  id: string
  number: number
  subject: string
  description: string
  requesterId: string
  status: TicketStatus
  priority: TicketPriority
  type: TicketType
  channel: TicketChannel
  assigneeId: string | null
  tags: string[]
  createdAt: string
  updatedAt: string
  dueAt: string | null
  comments: TicketComment[]
}

export const ticketStatusLabel: Record<TicketStatus, string> = {
  open: 'Open',
  in_progress: 'In progress',
  on_hold: 'On hold',
  resolved: 'Resolved',
  closed: 'Closed'
}

export const ticketPriorityLabel: Record<TicketPriority, string> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
  urgent: 'Urgent'
}

export const ticketTypeLabel: Record<TicketType, string> = {
  question: 'Question',
  incident: 'Incident',
  problem: 'Problem',
  task: 'Task',
  feature_request: 'Feature request'
}

export const ticketChannelLabel: Record<TicketChannel, string> = {
  email: 'Email',
  chat: 'Chat',
  phone: 'Phone',
  web: 'Web',
  social: 'Social'
}

export const ticketStatusBadgeClass: Record<TicketStatus, string> = {
  open: 'bg-blue-500/15 text-blue-600 dark:text-blue-400',
  in_progress: 'bg-amber-500/15 text-amber-600 dark:text-amber-400',
  on_hold: 'bg-muted-foreground/15 text-muted-foreground',
  resolved: 'bg-green-500/15 text-green-600 dark:text-green-400',
  closed: 'bg-muted-foreground/15 text-muted-foreground'
}

export const ticketStatusDotClass: Record<TicketStatus, string> = {
  open: 'bg-blue-500',
  in_progress: 'bg-amber-500',
  on_hold: 'bg-muted-foreground',
  resolved: 'bg-green-500',
  closed: 'bg-muted-foreground'
}

export const ticketPriorityDotClass: Record<TicketPriority, string> = {
  low: 'bg-muted-foreground',
  medium: 'bg-blue-500',
  high: 'bg-amber-500',
  urgent: 'bg-red-500'
}

export const ticketStatusOptions = (Object.keys(ticketStatusLabel) as TicketStatus[]).map(value => ({
  label: ticketStatusLabel[value],
  value
}))

export const ticketPriorityOptions = (Object.keys(ticketPriorityLabel) as TicketPriority[]).map(value => ({
  label: ticketPriorityLabel[value],
  value
}))

export const ticketTypeOptions = (Object.keys(ticketTypeLabel) as TicketType[]).map(value => ({
  label: ticketTypeLabel[value],
  value
}))

export const ticketChannelOptions = (Object.keys(ticketChannelLabel) as TicketChannel[]).map(value => ({
  label: ticketChannelLabel[value],
  value
}))

export const isOverdue = (dueAt: string | null, status: TicketStatus): boolean =>
  Boolean(dueAt) && new Date(dueAt as string).getTime() < Date.now() && status !== 'resolved' && status !== 'closed'

export const formatTicketDate = (iso: string): string =>
  new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })

export const formatTicketDateTime = (iso: string): string => {
  const date = new Date(iso)

  return `${formatTicketDate(iso)} · ${date.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })}`
}

export const fromNow = (iso: string): string => {
  const date = new Date(iso)
  const minutes = Math.round((Date.now() - date.getTime()) / 60_000)

  if (minutes < 1) return 'Now'
  if (minutes < 60) return `${minutes}m`

  const hours = Math.floor(minutes / 60)

  if (hours < 24) return `${hours}h`

  const days = Math.floor(hours / 24)

  if (days < 7) return `${days}d`

  return formatTicketDate(iso)
}

export const matchesTicketQuery = (ticket: Ticket, requester: Requester | undefined, query: string): boolean => {
  const q = query.trim().toLowerCase()

  if (!q) return true

  return (
    ticket.subject.toLowerCase().includes(q) ||
    String(ticket.number).includes(q) ||
    (requester?.name.toLowerCase().includes(q) ?? false) ||
    (requester?.email.toLowerCase().includes(q) ?? false)
  )
}

const useMediaQuery = (query: string) => {
  const [matches, setMatches] = useState(false)

  useEffect(() => {
    const mql = window.matchMedia(query)
    const onChange = () => setMatches(mql.matches)

    onChange()
    mql.addEventListener('change', onChange)

    return () => mql.removeEventListener('change', onChange)
  }, [query])

  return matches
}

let commentCounter = 0

export interface Inbox02Props {
  tickets: Ticket[]
  requesters: Requester[]
  agents: Agent[]
  currentAgentId: string
  knownTags: string[]
  className?: string
}

const Inbox02 = ({
  tickets: initialTickets,
  requesters,
  agents,
  currentAgentId,
  knownTags,
  className
}: Inbox02Props) => {
  const [tickets, setTickets] = useState<Ticket[]>(initialTickets)

  const [selectedId, setSelectedId] = useState<string | null>(
    () => [...initialTickets].sort((a, b) => b.number - a.number)[0]?.id ?? null
  )

  const [showThreadOnMobile, setShowThreadOnMobile] = useState(false)

  const [isDetailsOpen, setIsDetailsOpen] = useState(true)
  const [detailsSheet, setDetailsSheet] = useState(false)
  const [dialogMode, setDialogMode] = useState<'create' | 'edit' | null>(null)
  const [deleteOpen, setDeleteOpen] = useState(false)

  const detailsIsColumn = useMediaQuery('(min-width: 1280px)')

  const ticket = tickets.find(t => t.id === selectedId) ?? tickets[0] ?? null

  const updateTicket = (id: string, updater: (ticket: Ticket) => Ticket) => {
    setTickets(current => current.map(t => (t.id === id ? updater(t) : t)))
  }

  const handleSelect = (id: string) => {
    setSelectedId(id)
    setShowThreadOnMobile(true)
  }

  const handleToggleDetails = () => (detailsIsColumn ? setIsDetailsOpen(open => !open) : setDetailsSheet(open => !open))

  const handleDelete = () => {
    if (!ticket) return

    const remaining = tickets.filter(t => t.id !== ticket.id)

    setTickets(remaining)
    setSelectedId(remaining[0]?.id ?? null)
    setDeleteOpen(false)
  }

  const handleAddComment = (content: string, mode: 'reply' | 'note') => {
    if (!ticket || !content.trim()) return

    commentCounter += 1

    const comment: TicketComment = {
      id: `local-comment-${ticket.id}-${commentCounter}`,
      authorId: currentAgentId,
      authorType: mode === 'note' ? 'note' : 'agent',
      content,
      createdAt: new Date().toISOString()
    }

    updateTicket(ticket.id, t => ({ ...t, comments: [...t.comments, comment], updatedAt: comment.createdAt }))
  }

  const handleStatusChange = (status: TicketStatus) => ticket && updateTicket(ticket.id, t => ({ ...t, status }))

  const handlePriorityChange = (priority: TicketPriority) =>
    ticket && updateTicket(ticket.id, t => ({ ...t, priority }))

  const handleTypeChange = (type: TicketType) => ticket && updateTicket(ticket.id, t => ({ ...t, type }))

  const handleAssigneeChange = (assigneeId: string | null) =>
    ticket && updateTicket(ticket.id, t => ({ ...t, assigneeId }))

  const handleDueAtChange = (dueAt: string | null) => ticket && updateTicket(ticket.id, t => ({ ...t, dueAt }))

  const handleAddTag = (tag: string) =>
    ticket && updateTicket(ticket.id, t => (t.tags.includes(tag) ? t : { ...t, tags: [...t.tags, tag] }))

  const handleRemoveTag = (tag: string) =>
    ticket && updateTicket(ticket.id, t => ({ ...t, tags: t.tags.filter(tg => tg !== tag) }))

  const requester = requesters.find(r => r.id === ticket?.requesterId)

  return (
    <section className={cn('p-3', className)}>
      <div className='h-[calc(100dvh-2rem)] min-h-200'>
        <div className='bg-card flex h-full w-full flex-col overflow-hidden rounded-lg border'>
          <div className='flex h-14 shrink-0 items-center gap-3 border-b px-4'>
            <h1 className='text-base font-semibold'>Tickets</h1>
            <div className='ml-auto'>
              <Button size='lg' className='max-sm:size-8' onClick={() => setDialogMode('create')}>
                <IconPlaceholder
                  lucide='PlusIcon'
                  tabler='IconPlus'
                  hugeicons='PlusSignIcon'
                  phosphor='PlusIcon'
                  remixicon='RiAddLine'
                />
                <span className='max-sm:hidden'>New ticket</span>
              </Button>
            </div>
          </div>

          <div className='flex min-h-0 flex-1'>
            <div
              className={cn(
                'flex min-h-0 w-full shrink-0 flex-col border-r md:w-70 lg:w-96 xl:w-110',
                showThreadOnMobile && 'max-md:hidden'
              )}
            >
              <TicketListPanel
                tickets={tickets}
                requesters={requesters}
                selectedId={ticket?.id ?? null}
                onSelect={handleSelect}
              />
            </div>

            <div className={cn('flex min-h-0 min-w-0 flex-1 flex-col', !showThreadOnMobile && 'max-md:hidden')}>
              {ticket ? (
                <>
                  <TicketHeader
                    ticket={ticket}
                    onBack={() => setShowThreadOnMobile(false)}
                    onToggleDetails={handleToggleDetails}
                    onEdit={() => setDialogMode('edit')}
                    onDelete={() => setDeleteOpen(true)}
                  />
                  <TicketConversation
                    ticket={ticket}
                    requester={requester}
                    agents={agents}
                    onSendComment={handleAddComment}
                  />
                </>
              ) : (
                <TicketEmptyState />
              )}
            </div>

            {detailsIsColumn ? (
              ticket && (
                <div
                  className={cn(
                    'min-h-0 shrink-0 overflow-hidden border-l transition-[width] duration-300 ease-out',
                    isDetailsOpen ? 'w-80' : 'w-0'
                  )}
                >
                  <TicketProperties
                    ticket={ticket}
                    requester={requester}
                    agents={agents}
                    knownTags={knownTags}
                    onStatusChange={handleStatusChange}
                    onPriorityChange={handlePriorityChange}
                    onTypeChange={handleTypeChange}
                    onAssigneeChange={handleAssigneeChange}
                    onDueAtChange={handleDueAtChange}
                    onAddTag={handleAddTag}
                    onRemoveTag={handleRemoveTag}
                  />
                </div>
              )
            ) : (
              <Sheet open={detailsSheet && Boolean(ticket)} onOpenChange={setDetailsSheet}>
                <SheetContent side='right' className='w-80 p-0' showCloseButton={false}>
                  <SheetTitle className='sr-only'>Ticket details</SheetTitle>
                  <SheetDescription className='sr-only'>
                    View and manage status, priority, type, assignee, due date and tags.
                  </SheetDescription>
                  {ticket && (
                    <TicketProperties
                      ticket={ticket}
                      requester={requester}
                      agents={agents}
                      knownTags={knownTags}
                      onStatusChange={handleStatusChange}
                      onPriorityChange={handlePriorityChange}
                      onTypeChange={handleTypeChange}
                      onAssigneeChange={handleAssigneeChange}
                      onDueAtChange={handleDueAtChange}
                      onAddTag={handleAddTag}
                      onRemoveTag={handleRemoveTag}
                    />
                  )}
                </SheetContent>
              </Sheet>
            )}
          </div>
        </div>
      </div>

      <TicketDialog
        mode={dialogMode}
        ticket={dialogMode === 'edit' ? ticket : null}
        requester={dialogMode === 'edit' ? requester : undefined}
        agents={agents}
        onOpenChange={open => !open && setDialogMode(null)}
      />

      {ticket && (
        <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete ticket</AlertDialogTitle>
              <AlertDialogDescription>
                This will permanently remove &ldquo;{ticket.subject}&rdquo;. This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction variant='destructive' onClick={handleDelete}>
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}
    </section>
  )
}

export default Inbox02
