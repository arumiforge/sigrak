'use client'

// Component Imports
import { Button } from '@/components/ui/button'
import { SidebarTrigger } from '@/components/ui/sidebar'
import AgentComposer from '@/components/shadcn-studio/blocks/ai-agent-application-01/content/agent-composer'
import MessageList from '@/components/shadcn-studio/blocks/ai-agent-application-01/content/message-list'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

// Type Imports
import type { AgentComposerProps } from '@/components/shadcn-studio/blocks/ai-agent-application-01/content/agent-composer'
import type {
  AppUser,
  ChatMessage
} from '@/components/shadcn-studio/blocks/ai-agent-application-01/ai-agent-application-01'

export type ChatViewProps = {
  variant: 'chat' | 'temporary'
  title?: string
  messages: ChatMessage[]
  currentUser: AppUser
  isAssistantTyping: boolean
  composerProps: Pick<AgentComposerProps, 'agents' | 'selectedAgentId' | 'onSelectAgent' | 'onSend'>
  onNewChat?: () => void
  onExitTemporary?: () => void
  onClearTemp?: () => void
}

const ChatView = (props: ChatViewProps) => {
  const {
    variant,
    title,
    messages,
    currentUser,
    isAssistantTyping,
    composerProps,
    onNewChat,
    onExitTemporary,
    onClearTemp
  } = props

  // Vars
  const hasMessages = messages.length > 0
  const threadId = variant === 'temporary' ? 'temporary-chat' : (title ?? 'chat')
  const showComposerOnly = variant === 'temporary' && !hasMessages

  return (
    <div className='flex h-full min-h-0 flex-col overflow-hidden'>
      <div className='flex flex-wrap items-center justify-between gap-2 px-3 py-2.5 sm:px-4 sm:py-3'>
        <div className='flex min-w-0 items-center gap-2'>
          <SidebarTrigger />
          {variant === 'chat' && <p className='text-foreground min-w-0 truncate text-sm font-medium'>{title}</p>}
          {variant === 'temporary' && (
            <span className='text-muted-foreground flex items-center gap-1.5 text-sm'>
              <IconPlaceholder
                lucide='ClockIcon'
                tabler='IconClock'
                hugeicons='ClockIcon'
                phosphor='ClockIcon'
                remixicon='RiTimeLine'
                className='size-3.5'
              />
              Temporary chat
            </span>
          )}
        </div>

        <div className='flex items-center gap-2'>
          {variant === 'chat' && (
            <Button variant='outline' size='sm' onClick={onNewChat}>
              <IconPlaceholder
                lucide='CirclePlusIcon'
                tabler='IconCirclePlus'
                hugeicons='AddCircleIcon'
                phosphor='PlusCircleIcon'
                remixicon='RiAddCircleLine'
                className='size-3.5'
              />
              New chat
            </Button>
          )}

          {variant === 'temporary' && (
            <>
              {hasMessages && (
                <Button variant='outline' size='sm' className='gap-1.5' onClick={onClearTemp}>
                  <IconPlaceholder
                    lucide='RotateCcwIcon'
                    tabler='IconRotate'
                    hugeicons='UndoIcon'
                    phosphor='ArrowCounterClockwiseIcon'
                    remixicon='RiResetLeftLine'
                    className='size-3.5'
                  />
                  Clear
                </Button>
              )}
              <Button variant='outline' size='sm' onClick={onExitTemporary}>
                Exit temporary chat
              </Button>
            </>
          )}
        </div>
      </div>

      {showComposerOnly ? (
        <div className='flex min-h-0 flex-1 flex-col justify-center gap-8'>
          <div className='flex flex-col items-center gap-4 px-6 text-center'>
            <h1 className='text-3xl font-semibold'>Temporary chat</h1>
            <p className='text-muted-foreground max-w-lg text-base'>
              This chat won&apos;t appear in your history and won&apos;t be used to improve future replies.
            </p>
          </div>
          <div className='mx-auto w-full max-w-4xl px-4'>
            <AgentComposer {...composerProps} placeholder='Type here' showModePills={false} />
          </div>
        </div>
      ) : (
        <>
          <div className='relative flex min-h-0 flex-1'>
            <MessageList
              threadId={threadId}
              messages={messages}
              currentUser={currentUser}
              isAssistantTyping={isAssistantTyping}
            />
            <div className='from-background pointer-events-none absolute inset-x-0 top-0 z-10 h-12 bg-linear-to-b to-transparent' />
          </div>

          <div className='p-3 pt-0 sm:p-6'>
            <div className='mx-auto max-w-4xl'>
              <AgentComposer
                {...composerProps}
                placeholder={variant === 'temporary' ? 'Type here' : 'Message your AI agent...'}
                showModePills={false}
              />
            </div>
          </div>
        </>
      )}
    </div>
  )
}

export default ChatView
