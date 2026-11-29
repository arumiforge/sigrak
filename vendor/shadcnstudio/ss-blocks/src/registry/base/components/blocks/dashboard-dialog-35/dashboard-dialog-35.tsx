'use client'

// React Imports
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type ClipboardEvent,
  type KeyboardEvent,
  type ReactElement,
  type ReactNode
} from 'react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Avatar, AvatarBadge, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { InputGroup, InputGroupAddon, InputGroupTextarea } from '@/components/ui/input-group'
import { Kbd } from '@/components/ui/kbd'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'

// Util Imports
import { cn } from '@/lib/utils'

type Role = 'user' | 'assistant'

type Feedback = 'up' | 'down' | null

type Attachment = {
  id: string
  name: string
  size: number
  previewUrl?: string
}

type ChatMessage = {
  id: string
  role: Role
  content: string
  time: string
  feedback: Feedback
  attachments: Attachment[]
}

type ModelOption = {
  id: string
  label: string
  hint: string
  icon: ReactNode
}

type SuggestedPrompt = {
  id: string
  title: string
  prompt: string
  icon: ReactNode
}

const MODELS: ModelOption[] = [
  {
    id: 'fast',
    label: 'Fast',
    hint: 'Quick answers',
    icon: (
      <IconPlaceholder
        lucide='ZapIcon'
        tabler='IconBolt'
        hugeicons='FlashIcon'
        phosphor='LightningIcon'
        remixicon='RiFlashlightLine'
        className='size-4'
      />
    )
  },
  {
    id: 'balanced',
    label: 'Balanced',
    hint: 'Best for most tasks',
    icon: (
      <IconPlaceholder
        lucide='SparklesIcon'
        tabler='IconSparkles'
        hugeicons='SparklesIcon'
        phosphor='SparkleIcon'
        remixicon='RiSparkling2Line'
        className='size-4'
      />
    )
  },
  {
    id: 'deep',
    label: 'Deep',
    hint: 'Thorough analysis',
    icon: (
      <IconPlaceholder
        lucide='BrainIcon'
        tabler='IconBrain'
        hugeicons='AiBrain01Icon'
        phosphor='BrainIcon'
        remixicon='RiBrainLine'
        className='size-4'
      />
    )
  }
]

const SUGGESTED_PROMPTS: SuggestedPrompt[] = [
  {
    id: 'rollback',
    title: 'Roll back a release',
    prompt: 'How do I roll back the last production deploy?',
    icon: (
      <IconPlaceholder
        lucide='RocketIcon'
        tabler='IconRocket'
        hugeicons='Rocket01Icon'
        phosphor='RocketIcon'
        remixicon='RiRocketLine'
        className='size-4'
      />
    )
  },
  {
    id: 'build',
    title: 'Fix a failing build',
    prompt: 'My build is failing on the install step. What should I check?',
    icon: (
      <IconPlaceholder
        lucide='BugIcon'
        tabler='IconBug'
        hugeicons='Bug01Icon'
        phosphor='BugIcon'
        remixicon='RiBugLine'
        className='size-4'
      />
    )
  },
  {
    id: 'env',
    title: 'Manage env variables',
    prompt: 'What is the best way to manage environment variables per branch?',
    icon: (
      <IconPlaceholder
        lucide='TerminalIcon'
        tabler='IconTerminal2'
        hugeicons='ComputerTerminal01Icon'
        phosphor='TerminalIcon'
        remixicon='RiTerminalBoxLine'
        className='size-4'
      />
    )
  },
  {
    id: 'summary',
    title: 'Summarize deploy logs',
    prompt: 'Summarize the logs from my latest deployment.',
    icon: (
      <IconPlaceholder
        lucide='FileTextIcon'
        tabler='IconFileText'
        hugeicons='File02Icon'
        phosphor='FileTextIcon'
        remixicon='RiFileTextLine'
        className='size-4'
      />
    )
  }
]

const MAX_LENGTH = 500
const STREAM_STEP = 3
const STREAM_INTERVAL_MS = 18
const THINKING_DELAY_MS = 800
const MAX_ATTACHMENTS = 4
const MAX_FILE_SIZE = 10 * 1024 * 1024

const formatFileSize = (bytes: number) => {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`

  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

const buildReply = (prompt: string, modelId: string, attachments: Attachment[]) => {
  const text = prompt.toLowerCase()
  const attachmentLabel = attachments.length === 1 ? attachments[0].name : `${attachments.length} files`

  let reply =
    attachments.length > 0
      ? `I have looked through ${attachmentLabel}. Nothing in it looks like a blocker, though I would double-check the environment values and the build step mentioned near the top.\n\nTell me what you want to focus on and I will go deeper.`
      : 'I can help with that. Share the project name or a link to the deployment and I will look at the build output, environment and recent commits for you.'

  if (text.includes('roll')) {
    reply =
      'Open Deployments, pick the last healthy release and choose Promote to production.\n\nThe previous build is served instantly, no rebuild is required. You can also run `launchpad rollback` from the CLI.'
  } else if (text.includes('build') || text.includes('fail')) {
    reply =
      'Most install failures come from three places:\n\n1. A lockfile that is out of sync with package.json\n2. A Node version that differs from your local setup\n3. A private package missing its auth token\n\nPaste the first error from the log and I will point to the exact cause.'
  } else if (text.includes('env')) {
    reply =
      'Keep shared values in the Production scope and override only what changes in the Preview scope.\n\nBranch-specific values can be set per branch, and secrets stay encrypted and hidden after saving.'
  } else if (text.includes('log') || text.includes('summar')) {
    reply =
      'Latest deployment, summarized:\n\n• Install finished in 38s\n• Build finished in 1m 04s with no warnings\n• 2 serverless functions deployed to the primary region\n\nEverything looks healthy.'
  }

  if (modelId === 'deep') {
    reply += '\n\nI also checked related deployments from the past week and found no regressions.'
  }

  if (modelId === 'fast') {
    reply = reply.split('\n\n')[0]
  }

  return reply
}

const getTimeLabel = () => new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })

const AssistantAvatar = ({ className, children }: { className?: string; children?: ReactNode }) => (
  <Avatar className={className}>
    <AvatarFallback className='from-primary to-primary/70 text-primary-foreground bg-linear-to-br'>
      <IconPlaceholder
        lucide='SparklesIcon'
        tabler='IconSparkles'
        hugeicons='SparklesIcon'
        phosphor='SparkleIcon'
        remixicon='RiSparkling2Line'
        className='size-4'
      />
    </AvatarFallback>
    {children}
  </Avatar>
)

const TypingIndicator = () => (
  <div className='flex items-end gap-2'>
    <AssistantAvatar />
    <div
      role='status'
      aria-label='Assistant is typing'
      className='bg-muted flex items-center gap-1 rounded-2xl rounded-bl-md px-4 py-3.5'
    >
      {[0, 1, 2].map(dot => (
        <span
          key={dot}
          style={{ animationDelay: `${dot * 150}ms` }}
          className='bg-muted-foreground/60 size-1.5 animate-bounce rounded-full'
        />
      ))}
    </div>
  </div>
)

type Props = {
  trigger: ReactElement
  defaultOpen?: boolean
  className?: string
}

const ChatAssistantSheet = ({ defaultOpen = false, trigger, className }: Props) => {
  // States
  const [open, setOpen] = useState(defaultOpen)
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [modelId, setModelId] = useState('balanced')
  const [isThinking, setIsThinking] = useState(false)
  const [streamingId, setStreamingId] = useState<string | null>(null)
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [pendingAttachments, setPendingAttachments] = useState<Attachment[]>([])
  const [inputError, setInputError] = useState<string | null>(null)

  // Vars
  const isBusy = isThinking || streamingId !== null
  const trimmedInput = input.trim()
  const canSend = trimmedInput.length > 0 || pendingAttachments.length > 0
  const lastAssistantId = [...messages].reverse().find(message => message.role === 'assistant')?.id
  const activeModel = MODELS.find(model => model.id === modelId)

  // Refs
  const scrollRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const thinkingTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const streamTimer = useRef<ReturnType<typeof setInterval> | null>(null)
  const copyTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const previewUrls = useRef(new Set<string>())
  const idCounter = useRef(0)

  const nextId = () => {
    idCounter.current += 1

    return `message-${idCounter.current}`
  }

  const clearTimers = useCallback(() => {
    if (thinkingTimer.current) clearTimeout(thinkingTimer.current)
    if (streamTimer.current) clearInterval(streamTimer.current)

    thinkingTimer.current = null
    streamTimer.current = null
  }, [])

  const stopGenerating = () => {
    clearTimers()
    setIsThinking(false)
    setStreamingId(null)
  }

  const generateReply = (prompt: string, attachments: Attachment[]) => {
    const reply = buildReply(prompt, modelId, attachments)

    setIsThinking(true)

    thinkingTimer.current = setTimeout(() => {
      const replyId = nextId()
      let cursor = 0

      setIsThinking(false)
      setStreamingId(replyId)
      setMessages(prev => [
        ...prev,
        { id: replyId, role: 'assistant', content: '', time: getTimeLabel(), feedback: null, attachments: [] }
      ])

      streamTimer.current = setInterval(() => {
        cursor = Math.min(cursor + STREAM_STEP, reply.length)

        setMessages(prev =>
          prev.map(message => (message.id === replyId ? { ...message, content: reply.slice(0, cursor) } : message))
        )

        if (cursor >= reply.length) {
          clearTimers()
          setStreamingId(null)
        }
      }, STREAM_INTERVAL_MS)
    }, THINKING_DELAY_MS)
  }

  const addFiles = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return

    const files = Array.from(fileList)
    const withinSize = files.filter(file => file.size <= MAX_FILE_SIZE)
    const room = MAX_ATTACHMENTS - pendingAttachments.length
    const accepted = withinSize.slice(0, Math.max(room, 0))

    if (accepted.length < files.length) {
      setInputError(
        withinSize.length < files.length
          ? `Files must be smaller than ${formatFileSize(MAX_FILE_SIZE)}.`
          : `You can attach up to ${MAX_ATTACHMENTS} files per message.`
      )
    } else {
      setInputError(null)
    }

    const next = accepted.map<Attachment>(file => {
      const previewUrl = file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined

      if (previewUrl) previewUrls.current.add(previewUrl)

      return { id: nextId(), name: file.name, size: file.size, previewUrl }
    })

    setPendingAttachments(prev => [...prev, ...next])
  }

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    addFiles(event.target.files)
    event.target.value = ''
  }

  const handlePaste = (event: ClipboardEvent<HTMLTextAreaElement>) => {
    if (event.clipboardData.files.length === 0) return

    event.preventDefault()
    addFiles(event.clipboardData.files)
  }

  const removeAttachment = (attachment: Attachment) => {
    if (attachment.previewUrl) {
      URL.revokeObjectURL(attachment.previewUrl)
      previewUrls.current.delete(attachment.previewUrl)
    }

    setPendingAttachments(prev => prev.filter(item => item.id !== attachment.id))
    setInputError(null)
  }

  const releaseAttachments = () => {
    previewUrls.current.forEach(url => URL.revokeObjectURL(url))
    previewUrls.current.clear()
    setPendingAttachments([])
    setInputError(null)
  }

  const sendMessage = (text: string, attachments: Attachment[] = pendingAttachments) => {
    const content = text.trim()

    if ((!content && attachments.length === 0) || isBusy) return

    setMessages(prev => [
      ...prev,
      { id: nextId(), role: 'user', content, time: getTimeLabel(), feedback: null, attachments }
    ])
    setInput('')
    setPendingAttachments([])
    setInputError(null)
    generateReply(content, attachments)
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      sendMessage(input)
    }
  }

  const regenerate = () => {
    if (isBusy) return

    const lastUserMessage = [...messages].reverse().find(message => message.role === 'user')

    if (!lastUserMessage) return

    setMessages(prev => prev.filter(message => message.id !== lastAssistantId))
    generateReply(lastUserMessage.content, lastUserMessage.attachments)
  }

  const copyMessage = async (message: ChatMessage) => {
    try {
      await navigator.clipboard.writeText(message.content)
    } catch {
      return
    }

    setCopiedId(message.id)

    if (copyTimer.current) clearTimeout(copyTimer.current)

    copyTimer.current = setTimeout(() => setCopiedId(null), 1600)
  }

  const setFeedback = (id: string, feedback: Exclude<Feedback, null>) => {
    setMessages(prev =>
      prev.map(message =>
        message.id === id ? { ...message, feedback: message.feedback === feedback ? null : feedback } : message
      )
    )
  }

  const clearChat = () => {
    stopGenerating()
    releaseAttachments()
    setMessages([])
    setInput('')
    textareaRef.current?.focus()
  }

  const handleOpenChange = (isOpen: boolean) => {
    if (!isOpen) {
      stopGenerating()
      releaseAttachments()
      setMessages([])
      setInput('')
      setModelId('balanced')
    }

    setOpen(isOpen)
  }

  useEffect(() => {
    const urls = previewUrls.current

    return () => {
      clearTimers()
      urls.forEach(url => URL.revokeObjectURL(url))

      if (copyTimer.current) clearTimeout(copyTimer.current)
    }
  }, [clearTimers])

  useEffect(() => {
    const container = scrollRef.current

    if (container) container.scrollTo({ top: container.scrollHeight, behavior: 'smooth' })
  }, [messages, isThinking])

  return (
    <Sheet open={open} onOpenChange={handleOpenChange}>
      <SheetTrigger render={trigger} onClick={() => setOpen(true)} />
      <SheetContent className={cn('gap-0 p-0 data-[side=right]:w-full data-[side=right]:sm:max-w-md', className)}>
        <SheetHeader className='from-muted/60 shrink-0 gap-4 border-b bg-linear-to-b to-transparent px-5 pt-5 pb-4'>
          <div className='flex items-center gap-3'>
            <AssistantAvatar className='size-11'>
              <AvatarBadge className='bg-green-600' />
            </AssistantAvatar>
            <div className='space-y-0.5'>
              <SheetTitle className='text-base font-semibold'>Launchpad Assistant</SheetTitle>
              <SheetDescription className='truncate text-xs'>
                Ask about deploys, logs and pipeline errors.
              </SheetDescription>
            </div>
          </div>

          <div className='flex items-center justify-between gap-3'>
            <p className='text-muted-foreground flex items-center gap-1.5 text-xs'>
              <span className='size-1.5 rounded-full bg-green-600' />
              Online · replies in seconds
            </p>
            <Button
              variant='ghost'
              size='sm'
              className='text-destructive hover:bg-destructive/10 hover:text-destructive'
              onClick={clearChat}
              disabled={messages.length === 0 && !isBusy}
            >
              <IconPlaceholder
                lucide='Trash2Icon'
                tabler='IconTrash'
                hugeicons='Delete02Icon'
                phosphor='TrashIcon'
                remixicon='RiDeleteBinLine'
                className='size-3.5'
              />
              Clear chat
            </Button>
          </div>
        </SheetHeader>

        <div ref={scrollRef} className='min-h-0 flex-1 space-y-5 overflow-y-auto p-5' aria-live='polite'>
          {messages.length === 0 && !isThinking ? (
            <div className='flex h-full flex-col items-center justify-center gap-6 text-center'>
              <div className='space-y-3'>
                <AssistantAvatar className='mx-auto size-12' />
                <div className='space-y-1'>
                  <p className='text-base font-semibold'>How can I help today?</p>
                  <p className='text-muted-foreground text-sm'>Pick a suggestion or type your own question below.</p>
                </div>
              </div>
              <div className='grid w-full gap-2 sm:grid-cols-2'>
                {SUGGESTED_PROMPTS.map(suggestion => (
                  <Button
                    key={suggestion.id}
                    type='button'
                    variant='outline'
                    onClick={() => sendMessage(suggestion.prompt)}
                    className='h-auto justify-start gap-2.5 rounded-xl p-3 text-start text-sm font-medium whitespace-normal'
                  >
                    <span className='bg-muted text-muted-foreground group-hover/button:bg-background group-hover/button:text-foreground flex size-8 shrink-0 items-center justify-center rounded-lg transition-colors'>
                      {suggestion.icon}
                    </span>
                    {suggestion.title}
                  </Button>
                ))}
              </div>
            </div>
          ) : (
            <>
              {messages.map(message =>
                message.role === 'user' ? (
                  <div key={message.id} className='flex flex-col items-end gap-1'>
                    {message.attachments.length > 0 && (
                      <div className='flex max-w-[85%] flex-wrap justify-end gap-1.5'>
                        {message.attachments.map(attachment =>
                          attachment.previewUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              key={attachment.id}
                              src={attachment.previewUrl}
                              alt={attachment.name}
                              className='size-24 rounded-xl border object-cover'
                            />
                          ) : (
                            <span
                              key={attachment.id}
                              className='bg-muted flex max-w-48 items-center gap-2 rounded-xl border px-3 py-2 text-xs'
                            >
                              <IconPlaceholder
                                lucide='FileIcon'
                                tabler='IconFile'
                                hugeicons='File02Icon'
                                phosphor='FileIcon'
                                remixicon='RiFile3Line'
                                className='text-muted-foreground size-4 shrink-0'
                              />
                              <span className='truncate font-medium'>{attachment.name}</span>
                            </span>
                          )
                        )}
                      </div>
                    )}
                    {message.content && (
                      <div className='bg-primary text-primary-foreground max-w-[85%] rounded-2xl rounded-br-md px-4 py-2.5 text-sm leading-relaxed whitespace-pre-wrap shadow-xs'>
                        {message.content}
                      </div>
                    )}
                    <span className='text-muted-foreground px-1 text-xs'>{message.time}</span>
                  </div>
                ) : (
                  <div key={message.id} className='flex items-end gap-2'>
                    <AssistantAvatar />
                    <div className='flex max-w-[85%] flex-col items-start gap-1'>
                      <div className='bg-muted rounded-2xl rounded-bl-md px-4 py-2.5 text-sm leading-relaxed whitespace-pre-wrap'>
                        {message.content}
                        {streamingId === message.id && (
                          <span className='bg-foreground/70 ms-0.5 inline-block h-3.5 w-0.5 animate-pulse align-middle' />
                        )}
                      </div>
                      <div className='flex items-center gap-0.5 px-1'>
                        <span className='text-muted-foreground me-1 text-xs'>{message.time}</span>
                        {streamingId !== message.id && (
                          <>
                            <Button
                              variant='ghost'
                              size='icon-xs'
                              className='text-muted-foreground'
                              aria-label='Copy response'
                              onClick={() => copyMessage(message)}
                            >
                              {copiedId === message.id ? (
                                <IconPlaceholder
                                  lucide='CheckIcon'
                                  tabler='IconCheck'
                                  hugeicons='Tick02Icon'
                                  phosphor='CheckIcon'
                                  remixicon='RiCheckLine'
                                  className='size-3.5 text-green-600 dark:text-green-400'
                                />
                              ) : (
                                <IconPlaceholder
                                  lucide='CopyIcon'
                                  tabler='IconCopy'
                                  hugeicons='CopyIcon'
                                  phosphor='CopyIcon'
                                  remixicon='RiFileCopyLine'
                                  className='size-3.5'
                                />
                              )}
                            </Button>
                            <Button
                              variant='ghost'
                              size='icon-xs'
                              className={cn('text-muted-foreground', message.feedback === 'up' && 'text-foreground')}
                              aria-label='Good response'
                              aria-pressed={message.feedback === 'up'}
                              onClick={() => setFeedback(message.id, 'up')}
                            >
                              <IconPlaceholder
                                lucide='ThumbsUpIcon'
                                tabler='IconThumbUp'
                                hugeicons='ThumbsUpIcon'
                                phosphor='ThumbsUpIcon'
                                remixicon='RiThumbUpLine'
                                className={cn('size-3.5', message.feedback === 'up' && 'fill-current')}
                              />
                            </Button>
                            <Button
                              variant='ghost'
                              size='icon-xs'
                              className={cn('text-muted-foreground', message.feedback === 'down' && 'text-foreground')}
                              aria-label='Bad response'
                              aria-pressed={message.feedback === 'down'}
                              onClick={() => setFeedback(message.id, 'down')}
                            >
                              <IconPlaceholder
                                lucide='ThumbsDownIcon'
                                tabler='IconThumbDown'
                                hugeicons='ThumbsDownIcon'
                                phosphor='ThumbsDownIcon'
                                remixicon='RiThumbDownLine'
                                className={cn('size-3.5', message.feedback === 'down' && 'fill-current')}
                              />
                            </Button>
                            {message.id === lastAssistantId && (
                              <Button
                                variant='ghost'
                                size='icon-xs'
                                className='text-muted-foreground'
                                aria-label='Regenerate response'
                                disabled={isBusy}
                                onClick={regenerate}
                              >
                                <IconPlaceholder
                                  lucide='RefreshCwIcon'
                                  tabler='IconRefresh'
                                  hugeicons='RefreshIcon'
                                  phosphor='ArrowClockwiseIcon'
                                  remixicon='RiRefreshLine'
                                  className='size-3.5'
                                />
                              </Button>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                )
              )}
              {isThinking && <TypingIndicator />}
            </>
          )}
        </div>

        <div className='bg-muted/30 shrink-0 border-t p-4'>
          <InputGroup className='bg-background border-input h-auto flex-col items-stretch rounded-2xl shadow-xs'>
            {pendingAttachments.length > 0 && (
              <InputGroupAddon align='block-start'>
                <ul className='flex w-full flex-wrap gap-2' aria-label='Attached files'>
                  {pendingAttachments.map(attachment => (
                    <li
                      key={attachment.id}
                      className='bg-muted/60 group relative flex max-w-full items-center gap-2 rounded-xl border p-1.5'
                    >
                      {attachment.previewUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={attachment.previewUrl} alt='' className='size-9 shrink-0 rounded-lg object-cover' />
                      ) : (
                        <span className='bg-background text-muted-foreground flex size-9 shrink-0 items-center justify-center rounded-lg border'>
                          <IconPlaceholder
                            lucide='FileIcon'
                            tabler='IconFile'
                            hugeicons='File02Icon'
                            phosphor='FileIcon'
                            remixicon='RiFile3Line'
                            className='size-4'
                          />
                        </span>
                      )}
                      <span>
                        <span className='block max-w-32 truncate text-xs font-medium'>{attachment.name}</span>
                        <span className='text-muted-foreground block text-xs'>{formatFileSize(attachment.size)}</span>
                      </span>
                      <Button
                        type='button'
                        variant='outline'
                        size='icon-xs'
                        aria-label={`Remove ${attachment.name}`}
                        onClick={() => removeAttachment(attachment)}
                        className='text-muted-foreground absolute inset-e-1.5 top-1.5 size-5 rounded-full'
                      >
                        <IconPlaceholder
                          lucide='XIcon'
                          tabler='IconX'
                          hugeicons='Cancel01Icon'
                          phosphor='XIcon'
                          remixicon='RiCloseLine'
                          className='size-3'
                        />
                      </Button>
                    </li>
                  ))}
                </ul>
              </InputGroupAddon>
            )}
            <InputGroupTextarea
              ref={textareaRef}
              value={input}
              maxLength={MAX_LENGTH}
              rows={1}
              placeholder='Ask anything about your deployments…'
              aria-label='Message'
              onChange={event => setInput(event.target.value)}
              onKeyDown={handleKeyDown}
              onPaste={handlePaste}
              className='max-h-32 min-h-11 px-4 pt-3 pb-1 text-sm'
            />
            <input
              ref={fileInputRef}
              type='file'
              multiple
              accept='image/*,.pdf,.txt,.md,.json,.csv,.log'
              className='sr-only'
              tabIndex={-1}
              aria-hidden='true'
              onChange={handleFileChange}
            />
            <InputGroupAddon align='block-end' className='justify-between gap-2 px-2.5 pb-2.5'>
              <div className='flex items-center gap-1'>
                <Button
                  variant='ghost'
                  size='icon-sm'
                  className='text-muted-foreground rounded-full'
                  aria-label='Attach file or image'
                  title='Attach file or image'
                  disabled={pendingAttachments.length >= MAX_ATTACHMENTS}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <IconPlaceholder
                    lucide='PaperclipIcon'
                    tabler='IconPaperclip'
                    hugeicons='AttachmentIcon'
                    phosphor='PaperclipIcon'
                    remixicon='RiAttachment2'
                    className='size-4'
                  />
                </Button>
                <Button
                  variant='ghost'
                  size='icon-sm'
                  className='text-muted-foreground cursor-pointer rounded-full'
                  aria-label='Voice input'
                >
                  <IconPlaceholder
                    lucide='MicIcon'
                    tabler='IconMicrophone'
                    hugeicons='Mic01Icon'
                    phosphor='MicrophoneIcon'
                    remixicon='RiMicLine'
                    className='size-4'
                  />
                </Button>
                <DropdownMenu>
                  <DropdownMenuTrigger
                    render={
                      <Button
                        variant='ghost'
                        size='sm'
                        className='text-muted-foreground hover:text-foreground gap-1.5 rounded-full px-2.5'
                        aria-label='Change response mode'
                        disabled={isBusy}
                      >
                        {activeModel?.icon}
                        <span className='text-xs font-medium'>{activeModel?.label}</span>
                        <IconPlaceholder
                          lucide='ChevronDownIcon'
                          tabler='IconChevronDown'
                          hugeicons='ArrowDown01Icon'
                          phosphor='CaretDownIcon'
                          remixicon='RiArrowDownSLine'
                          className='size-3.5'
                        />
                      </Button>
                    }
                  />
                  <DropdownMenuContent side='top' align='start' className='w-60'>
                    <DropdownMenuRadioGroup value={modelId} onValueChange={value => setModelId(String(value))}>
                      {MODELS.map(model => (
                        <DropdownMenuRadioItem key={model.id} value={model.id} className='group/model-item gap-3 py-2'>
                          <span className='bg-muted text-muted-foreground group-focus/model-item:bg-background group-focus/model-item:border-border group-data-highlighted/model-item:bg-background group-data-highlighted/model-item:border-border flex size-8 shrink-0 items-center justify-center rounded-lg border border-transparent transition-colors'>
                            {model.icon}
                          </span>
                          <span className='flex flex-col'>
                            <span className='text-sm font-medium'>{model.label}</span>
                            <span className='text-muted-foreground text-xs'>{model.hint}</span>
                          </span>
                        </DropdownMenuRadioItem>
                      ))}
                    </DropdownMenuRadioGroup>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
              <div className='flex shrink-0 items-center gap-2'>
                <span
                  className={cn(
                    'text-muted-foreground text-xs tabular-nums',
                    input.length >= MAX_LENGTH - 50 && 'text-destructive'
                  )}
                >
                  {input.length}/{MAX_LENGTH}
                </span>
                {isBusy ? (
                  <Button size='icon-sm' variant='outline' className='rounded-full' onClick={stopGenerating}>
                    <IconPlaceholder
                      lucide='SquareIcon'
                      tabler='IconSquare'
                      hugeicons='SquareIcon'
                      phosphor='SquareIcon'
                      remixicon='RiSquareLine'
                      className='size-3 fill-current'
                    />
                    <span className='sr-only'>Stop generating</span>
                  </Button>
                ) : (
                  <Button
                    size='icon-sm'
                    className='rounded-full'
                    disabled={!canSend}
                    onClick={() => sendMessage(input)}
                  >
                    <IconPlaceholder
                      lucide='ArrowUpIcon'
                      tabler='IconArrowUp'
                      hugeicons='ArrowUp02Icon'
                      phosphor='ArrowUpIcon'
                      remixicon='RiArrowUpLine'
                      className='size-4'
                    />
                    <span className='sr-only'>Send message</span>
                  </Button>
                )}
              </div>
            </InputGroupAddon>
          </InputGroup>
          {inputError && (
            <p role='alert' className='text-destructive mt-2 text-xs'>
              {inputError}
            </p>
          )}
          <p className='text-muted-foreground mt-2 text-center text-xs'>
            <Kbd>Enter</Kbd> to send · <Kbd>Shift + Enter</Kbd> for a new line · {activeModel?.label} mode. Responses
            may be inaccurate.
          </p>
        </div>
      </SheetContent>
    </Sheet>
  )
}

export default ChatAssistantSheet
