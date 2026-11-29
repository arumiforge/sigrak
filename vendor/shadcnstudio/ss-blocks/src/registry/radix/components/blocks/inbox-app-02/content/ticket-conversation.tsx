'use client'

// React Imports
import { useEffect, useMemo, useRef, useState } from 'react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'

// Type Imports
import type { Agent, Requester, Ticket } from '@/components/shadcn-studio/blocks/inbox-app-02/inbox-app-02'

// Util Imports
import { formatTicketDateTime, ticketChannelLabel } from '@/components/shadcn-studio/blocks/inbox-app-02/inbox-app-02'
import { cn } from '@/lib/utils'

type ComposerMode = 'reply' | 'note'

type Entry = {
  id: string
  name: string
  initials: string
  avatar?: string
  createdAt: string
  content: string
  isOwn: boolean
  isNote: boolean
}

type TicketConversationProps = {
  ticket: Ticket
  requester?: Requester
  agents: Agent[]
  onSendComment: (content: string, mode: ComposerMode) => void
}

const TicketConversation = ({ ticket, requester, agents, onSendComment }: TicketConversationProps) => {
  const [value, setValue] = useState('')
  const [mode, setMode] = useState<ComposerMode>('reply')

  const requesterName = requester?.name ?? 'Unknown'
  const requesterInitials = requester?.initials ?? '?'

  const entries = useMemo<Entry[]>(() => {
    const opening: Entry = {
      id: `${ticket.id}-description`,
      name: requesterName,
      initials: requesterInitials,
      avatar: requester?.avatar,
      createdAt: ticket.createdAt,
      content: ticket.description,
      isOwn: false,
      isNote: false
    }

    const comments = ticket.comments.map<Entry>(comment => {
      if (comment.authorType === 'requester') {
        return {
          id: comment.id,
          name: requesterName,
          initials: requesterInitials,
          avatar: requester?.avatar,
          createdAt: comment.createdAt,
          content: comment.content,
          isOwn: false,
          isNote: false
        }
      }

      const agent = agents.find(a => a.id === comment.authorId)

      return {
        id: comment.id,
        name: agent?.name ?? 'Agent',
        initials: agent?.initials ?? 'AG',
        avatar: agent?.avatar,
        createdAt: comment.createdAt,
        content: comment.content,
        isOwn: true,
        isNote: comment.authorType === 'note'
      }
    })

    return [opening, ...comments]
  }, [ticket, agents, requester, requesterName, requesterInitials])

  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: 'end' })
  }, [ticket.id, entries.length])

  const canSend = value.trim().length > 0

  const handleSend = () => {
    if (!canSend) return

    onSendComment(value, mode)
    setValue('')
  }

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) {
      event.preventDefault()
      handleSend()
    }
  }

  return (
    <div className='flex min-h-0 min-w-0 flex-1 flex-col'>
      <ScrollArea className='min-h-0 flex-1 [&>[data-slot=scroll-area-viewport]>div]:block!'>
        <div className='flex flex-col gap-4 p-4'>
          <div className='flex items-center gap-3 py-1'>
            <span className='bg-border h-px flex-1' />
            <span className='text-muted-foreground text-xs whitespace-nowrap' suppressHydrationWarning>
              Opened via {ticketChannelLabel[ticket.channel]} · {formatTicketDateTime(ticket.createdAt)}
            </span>
            <span className='bg-border h-px flex-1' />
          </div>

          {entries.map(entry => (
            <div key={entry.id} className={cn('flex items-end gap-2', entry.isOwn ? 'flex-row-reverse' : 'flex-row')}>
              <Avatar size='sm'>
                {entry.avatar && <AvatarImage src={entry.avatar} alt={entry.name} />}
                <AvatarFallback delayMs={entry.avatar ? 300 : undefined} className='text-xs'>
                  {entry.initials}
                </AvatarFallback>
              </Avatar>
              <div className={cn('flex max-w-[85%] min-w-0 flex-col gap-1', entry.isOwn ? 'items-end' : 'items-start')}>
                {entry.isNote ? (
                  <div className='w-fit max-w-full rounded-xl border border-amber-400/40 bg-amber-50 px-3 py-2 dark:bg-amber-500/10'>
                    <p className='text-xs font-medium'>
                      {entry.name} <span className='text-muted-foreground'>· Internal note</span>
                    </p>
                    <p className='mt-1 max-w-full text-sm break-all whitespace-pre-wrap'>{entry.content}</p>
                  </div>
                ) : (
                  <div
                    className={cn(
                      'w-fit max-w-full rounded-2xl px-3.5 py-2.5 text-sm',
                      entry.isOwn ? 'bg-primary text-primary-foreground rounded-br-sm' : 'bg-muted rounded-bl-sm'
                    )}
                  >
                    <p className='max-w-full break-all whitespace-pre-wrap'>{entry.content}</p>
                  </div>
                )}
                <p className='text-muted-foreground px-1 text-[11px]' suppressHydrationWarning>
                  {formatTicketDateTime(entry.createdAt)}
                </p>
              </div>
            </div>
          ))}
          <div ref={bottomRef} />
        </div>
      </ScrollArea>

      <div className='flex shrink-0 flex-col gap-2 p-4'>
        <div
          className={cn(
            'focus-within:ring-primary/30 focus-within:border-primary/30 rounded-xl border transition-colors focus-within:ring-2',
            mode === 'note' &&
              'border-amber-400/50 bg-amber-50/60 focus-within:border-amber-400/30 focus-within:ring-amber-400/30 dark:bg-amber-500/5'
          )}
        >
          <Tabs value={mode} onValueChange={next => setMode(next as ComposerMode)} className='px-2 pt-2'>
            <TabsList>
              <TabsTrigger value='reply'>Reply</TabsTrigger>
              <TabsTrigger value='note'>Note</TabsTrigger>
            </TabsList>
          </Tabs>

          <Textarea
            value={value}
            onChange={event => setValue(event.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={mode === 'note' ? 'Add an internal note for your team…' : 'Write a reply…'}
            className='max-h-25 min-h-10 resize-none border-0 bg-transparent shadow-none focus-visible:ring-0 md:min-h-18 dark:bg-transparent'
          />

          <div className='flex items-center justify-end gap-2 p-2'>
            <span className='text-muted-foreground hidden text-[11px] sm:inline'>⌘↵ to send</span>
            <Button onClick={handleSend} disabled={!canSend}>
              <IconPlaceholder
                lucide='SendIcon'
                tabler='IconSend'
                hugeicons='SentIcon'
                phosphor='PaperPlaneTiltIcon'
                remixicon='RiSendPlaneLine'
              />
              {mode === 'note' ? 'Add note' : 'Reply'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default TicketConversation
