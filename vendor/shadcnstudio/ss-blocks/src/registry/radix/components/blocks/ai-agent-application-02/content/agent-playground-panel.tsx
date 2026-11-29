'use client'

// React Imports
import { useEffect, useRef, useState } from 'react'

// Type Imports
import type { PlaygroundMessage } from '@/components/shadcn-studio/blocks/ai-agent-application-02/ai-agent-application-02'

// Component Imports
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

const TypingDots = () => (
  <div className='flex items-center gap-1 py-1' aria-label='Agent is typing'>
    {[0, 150, 300].map(delay => (
      <span
        key={delay}
        className='bg-muted-foreground/50 size-1.5 animate-bounce rounded-full'
        style={{ animationDelay: `${delay}ms` }}
      />
    ))}
  </div>
)

const AgentAvatar = () => (
  <div className='bg-primary/10 text-primary flex size-8 shrink-0 items-center justify-center rounded-full'>
    <IconPlaceholder
      lucide='SparklesIcon'
      tabler='IconSparkles'
      hugeicons='SparklesIcon'
      phosphor='SparkleIcon'
      remixicon='RiSparkling2Line'
      className='size-4'
    />
  </div>
)

const UserAvatar = () => (
  <div className='bg-muted text-muted-foreground flex size-8 shrink-0 items-center justify-center rounded-full'>
    <IconPlaceholder
      lucide='UserIcon'
      tabler='IconUser'
      hugeicons='User02Icon'
      phosphor='UserIcon'
      remixicon='RiUserLine'
      className='size-4'
    />
  </div>
)

type AgentPlaygroundPanelProps = {
  agentName: string
  messages: PlaygroundMessage[]
  isTyping: boolean
  suggestedQuestions: string[]
  onSend: (text: string) => void
  onReset: () => void
}

const AgentPlaygroundPanel = ({
  agentName,
  messages,
  isTyping,
  suggestedQuestions,
  onSend,
  onReset
}: AgentPlaygroundPanelProps) => {
  const [input, setInput] = useState('')
  const endRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messages, isTyping])

  const showSuggestions = messages.length <= 1 && !isTyping

  const handleSend = () => {
    if (!input.trim() || isTyping) return

    onSend(input)
    setInput('')
  }

  return (
    <div className='flex h-full min-h-0 w-full flex-col'>
      <div className='hidden h-12 shrink-0 items-center gap-2.5 border-b px-4 lg:flex'>
        <AgentAvatar />
        <div className='min-w-0 flex-1'>
          <p className='truncate text-sm font-semibold'>{agentName}</p>
          <p className='text-muted-foreground truncate text-xs'>Preview · answers from your Knowledge Base</p>
        </div>
      </div>

      <div className='min-h-0 flex-1 overflow-y-auto'>
        <div className='flex flex-col gap-4 p-4'>
          {messages.map(message =>
            message.role === 'user' ? (
              <div key={message.id} className='flex items-start justify-end gap-2.5'>
                <div className='bg-primary text-primary-foreground max-w-[85%] rounded-2xl rounded-tr-sm px-3.5 py-2 text-sm'>
                  {message.content}
                </div>
                <UserAvatar />
              </div>
            ) : (
              <div key={message.id} className='flex items-start gap-2.5'>
                <AgentAvatar />
                <div className='max-w-[85%] min-w-0 space-y-2'>
                  <div className='bg-muted rounded-2xl rounded-tl-sm px-3.5 py-2 text-sm whitespace-pre-wrap'>
                    {message.content}
                  </div>
                </div>
              </div>
            )
          )}

          {isTyping && (
            <div className='flex items-start gap-2.5'>
              <AgentAvatar />
              <div className='bg-muted rounded-2xl rounded-tl-sm px-3.5 py-2'>
                <TypingDots />
              </div>
            </div>
          )}

          {showSuggestions && suggestedQuestions.length > 0 && (
            <div className='space-y-2 pt-1'>
              <p className='text-muted-foreground px-1 text-xs font-medium'>Try asking about</p>
              <div className='flex flex-col items-start gap-2'>
                {suggestedQuestions.map(question => (
                  <Button
                    key={question}
                    variant='outline'
                    size='sm'
                    className='h-auto max-w-full justify-start gap-2 py-2 text-left font-normal whitespace-normal'
                    onClick={() => onSend(question)}
                  >
                    <IconPlaceholder
                      lucide='SparklesIcon'
                      tabler='IconSparkles'
                      hugeicons='SparklesIcon'
                      phosphor='SparkleIcon'
                      remixicon='RiSparkling2Line'
                      className='text-muted-foreground size-4 shrink-0'
                    />
                    <span className='truncate'>{question}</span>
                  </Button>
                ))}
              </div>
            </div>
          )}

          <div ref={endRef} />
        </div>
      </div>

      <div className='shrink-0 border-t p-3'>
        <div className='flex items-center gap-2'>
          <Button
            variant='ghost'
            size='icon'
            className='text-muted-foreground shrink-0'
            onClick={onReset}
            disabled={messages.length <= 1 && !isTyping}
            aria-label='Reset conversation'
          >
            <IconPlaceholder
              lucide='RotateCcwIcon'
              tabler='IconRotate'
              hugeicons='UndoIcon'
              phosphor='ArrowCounterClockwiseIcon'
              remixicon='RiResetLeftLine'
              className='size-4'
            />
          </Button>
          <Input
            value={input}
            onChange={event => setInput(event.target.value)}
            onKeyDown={event => {
              if (event.key === 'Enter' && !event.shiftKey) {
                event.preventDefault()
                handleSend()
              }
            }}
            placeholder={`Ask ${agentName} a question…`}
            className='input-lg flex-1'
          />
          <Button
            size='icon-lg'
            className='shrink-0'
            onClick={handleSend}
            disabled={!input.trim() || isTyping}
            aria-label='Send'
          >
            <IconPlaceholder
              lucide='ArrowUpIcon'
              tabler='IconArrowUp'
              hugeicons='ArrowUp02Icon'
              phosphor='ArrowUpIcon'
              remixicon='RiArrowUpLine'
              className='size-4'
            />
          </Button>
        </div>
        <p className='text-muted-foreground mt-2 text-center text-[11px]'>
          Answers come from your published Knowledge Base.
        </p>
      </div>
    </div>
  )
}

export default AgentPlaygroundPanel
