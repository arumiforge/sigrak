'use client'

// React Imports
import { useRef, useState } from 'react'

// Component Imports
import {
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  AttachmentGroup,
  AttachmentMedia,
  AttachmentTitle
} from '@/components/ui/attachment'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { Textarea } from '@/components/ui/textarea'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

// Type Imports
import type {
  AiAgent,
  MessageAttachment
} from '@/components/shadcn-studio/blocks/ai-agent-application-01/ai-agent-application-01'

// Util Imports
import { cn } from '@/lib/utils'

type PendingAttachment = {
  id: string
  file: File
  previewUrl: string
  type: 'image' | 'file'
}

const composerModes = [
  {
    id: 'reasoning',
    label: 'Reasoning',
    icon: (
      <IconPlaceholder
        lucide='BrainCircuitIcon'
        tabler='IconBrain'
        hugeicons='AiBrain04Icon'
        phosphor='HeadCircuitIcon'
        remixicon='RiBrainLine'
        className='size-3.5'
      />
    )
  },
  {
    id: 'deep-research',
    label: 'Deep research',
    icon: (
      <IconPlaceholder
        lucide='TelescopeIcon'
        tabler='IconTelescope'
        hugeicons='Telescope01Icon'
        phosphor='BinocularsIcon'
        remixicon='RiBinocularsLine'
        className='size-3.5'
      />
    )
  },
  {
    id: 'image-generation',
    label: 'Image generation',
    icon: (
      <IconPlaceholder
        lucide='ImageIcon'
        tabler='IconPhoto'
        hugeicons='Image02Icon'
        phosphor='ImageIcon'
        remixicon='RiImageLine'
        className='size-3.5'
      />
    )
  }
]

const formatFileSize = (bytes: number) => {
  if (bytes < 1024) {
    return `${bytes} B`
  }

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`
  }

  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export type AgentComposerProps = {
  agents: AiAgent[]
  selectedAgentId: string
  onSelectAgent: (id: string) => void
  onSend: (content: string, attachments?: MessageAttachment[]) => void
  placeholder?: string
  showModePills?: boolean
}

const AgentComposer = (props: AgentComposerProps) => {
  const {
    agents,
    selectedAgentId,
    onSelectAgent,
    onSend,
    placeholder = 'What can I do for you?',
    showModePills = true
  } = props

  // States
  const [inputValue, setInputValue] = useState('')
  const [pendingAttachments, setPendingAttachments] = useState<PendingAttachment[]>([])
  const [activeModeIds, setActiveModeIds] = useState<string[]>([])

  // Refs
  const fileInputRef = useRef<HTMLInputElement>(null)
  const attachmentIdRef = useRef(0)

  // Vars
  const selectedAgent = agents.find(agent => agent.id === selectedAgentId) ?? agents[0]
  const canSend = inputValue.trim().length > 0 || pendingAttachments.length > 0

  const handleToggleMode = (id: string) => {
    setActiveModeIds(current => (current.includes(id) ? current.filter(modeId => modeId !== id) : [...current, id]))
  }

  const handleAttachClick = () => {
    fileInputRef.current?.click()
  }

  const handleFilesSelected = (files: File[]) => {
    const nextAttachments = files.map(file => {
      attachmentIdRef.current += 1

      return {
        id: `attachment-${attachmentIdRef.current}`,
        file,
        previewUrl: URL.createObjectURL(file),
        type: file.type.startsWith('image/') ? ('image' as const) : ('file' as const)
      }
    })

    setPendingAttachments(current => [...current, ...nextAttachments])
  }

  const handleRemoveAttachment = (id: string) => {
    setPendingAttachments(current => {
      const removed = current.find(attachment => attachment.id === id)

      if (removed) {
        URL.revokeObjectURL(removed.previewUrl)
      }

      return current.filter(attachment => attachment.id !== id)
    })
  }

  const handleSend = () => {
    if (!canSend) {
      return
    }

    const attachments: MessageAttachment[] = pendingAttachments.map(attachment => ({
      id: attachment.id,
      name: attachment.file.name,
      size: formatFileSize(attachment.file.size),
      type: attachment.type,
      url: attachment.previewUrl
    }))

    onSend(inputValue.trim(), attachments.length > 0 ? attachments : undefined)
    setInputValue('')
    setPendingAttachments([])
  }

  return (
    <div className='border-border bg-muted w-full rounded-xl border p-2 shadow-lg'>
      {pendingAttachments.length > 0 && (
        <AttachmentGroup className='mb-3'>
          {pendingAttachments.map(attachment => {
            const isImage = attachment.type === 'image'

            return (
              <Attachment
                key={attachment.id}
                size='sm'
                orientation={isImage ? 'vertical' : 'horizontal'}
                className={cn(isImage && 'w-auto focus-within:ring-0 has-data-[slot=attachment-media]:p-1')}
              >
                <AttachmentMedia
                  variant={isImage ? 'image' : 'icon'}
                  className={cn(isImage && 'group-data-[size=sm]/attachment:w-20')}
                >
                  {isImage ? (
                    <img src={attachment.previewUrl} alt={attachment.file.name} />
                  ) : (
                    <IconPlaceholder
                      lucide='FileIcon'
                      tabler='IconFile'
                      hugeicons='FileEmpty02Icon'
                      phosphor='FileIcon'
                      remixicon='RiFile3Line'
                    />
                  )}
                </AttachmentMedia>

                {!isImage && (
                  <AttachmentContent>
                    <AttachmentTitle>{attachment.file.name}</AttachmentTitle>
                    <AttachmentDescription>{formatFileSize(attachment.file.size)}</AttachmentDescription>
                  </AttachmentContent>
                )}

                <AttachmentActions
                  className={cn(
                    isImage &&
                      'group-data-[orientation=vertical]/attachment:-top-1.5 group-data-[orientation=vertical]/attachment:-right-1.5'
                  )}
                >
                  <AttachmentAction
                    onClick={() => handleRemoveAttachment(attachment.id)}
                    aria-label={`Remove ${attachment.file.name}`}
                    className={cn(isImage && 'bg-background hover:bg-background size-5 rounded-full shadow-sm')}
                  >
                    <IconPlaceholder
                      lucide='XIcon'
                      tabler='IconX'
                      hugeicons='Cancel01Icon'
                      phosphor='XIcon'
                      remixicon='RiCloseLine'
                      className={isImage ? 'size-3' : undefined}
                    />
                  </AttachmentAction>
                </AttachmentActions>
              </Attachment>
            )
          })}
        </AttachmentGroup>
      )}

      <Textarea
        placeholder={placeholder}
        value={inputValue}
        onChange={e => setInputValue(e.target.value)}
        onKeyDown={e => {
          if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault()
            handleSend()
          }
        }}
        className='bg-card border-border focus-visible:border-border max-h-45 min-h-26 resize-none px-2.5 py-2 shadow-none focus-visible:ring-0'
        rows={2}
      />

      <div className='mt-4 flex flex-wrap items-center justify-between gap-3'>
        <div className='flex flex-wrap items-center gap-2'>
          <Button
            variant='outline'
            size='icon-sm'
            aria-label='Attach file'
            onClick={handleAttachClick}
            className='hover:bg-background'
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

          {showModePills && (
            <>
              <div className='hidden items-center gap-2 sm:flex'>
                {composerModes.map(mode => {
                  const isActive = activeModeIds.includes(mode.id)

                  return (
                    <Button
                      key={mode.id}
                      variant='outline'
                      size='sm'
                      onClick={() => handleToggleMode(mode.id)}
                      className={cn(
                        'hover:bg-background text-sm',
                        isActive &&
                          'border-primary/40 bg-primary/10 text-primary hover:text-primary hover:bg-primary/10'
                      )}
                    >
                      {mode.icon}
                      {mode.label}
                    </Button>
                  )
                })}
              </div>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant='outline'
                    size='icon-sm'
                    aria-label='Response tools'
                    className={cn(
                      'hover:bg-background sm:hidden',
                      activeModeIds.length > 0 && 'border-primary/40 bg-primary/10 text-primary'
                    )}
                  >
                    <IconPlaceholder
                      lucide='SlidersHorizontalIcon'
                      tabler='IconAdjustmentsHorizontal'
                      hugeicons='Settings02Icon'
                      phosphor='SlidersHorizontalIcon'
                      remixicon='RiEqualizerLine'
                      className='size-4'
                    />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align='start' className='w-56'>
                  {composerModes.map(mode => {
                    const isActive = activeModeIds.includes(mode.id)

                    return (
                      <DropdownMenuCheckboxItem
                        key={mode.id}
                        checked={isActive}
                        onCheckedChange={() => handleToggleMode(mode.id)}
                        className='gap-2'
                      >
                        {mode.icon}
                        {mode.label}
                      </DropdownMenuCheckboxItem>
                    )
                  })}
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          )}
        </div>

        <div className='flex items-center gap-1'>
          <DropdownMenu>
            <DropdownMenuTrigger className='text-foreground bg-background flex h-7 items-center gap-2 rounded-md px-3 text-sm'>
              <span className='bg-primary/10 text-primary flex size-4 items-center justify-center rounded-full'>
                <span className='[&>svg]:size-2.5'>{selectedAgent.icon}</span>
              </span>
              {selectedAgent.name}
              <IconPlaceholder
                lucide='ChevronDownIcon'
                tabler='IconChevronDown'
                hugeicons='ArrowDown01Icon'
                phosphor='CaretDownIcon'
                remixicon='RiArrowDownSLine'
                className='size-3.5 opacity-60'
              />
            </DropdownMenuTrigger>
            <DropdownMenuContent align='end' className='w-64'>
              {agents.map((agent, index) => (
                <DropdownMenuItem
                  key={`${agent.id}-${index}`}
                  onClick={() => onSelectAgent(agent.id)}
                  className='gap-2.5'
                >
                  {agent.icon}
                  <span className='flex flex-1 flex-col'>
                    <span className='text-sm'>{agent.name}</span>
                    <span className='text-muted-foreground text-xs'>{agent.description}</span>
                  </span>
                  {agent.id === selectedAgentId && (
                    <IconPlaceholder
                      lucide='CheckIcon'
                      tabler='IconCheck'
                      hugeicons='Tick02Icon'
                      phosphor='CheckIcon'
                      remixicon='RiCheckLine'
                      className='size-4'
                    />
                  )}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          <Button size='icon-sm' disabled={!canSend} onClick={handleSend} aria-label='Send message'>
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
      </div>

      <input
        ref={fileInputRef}
        type='file'
        multiple
        accept='image/*,.pdf,.doc,.docx,.txt,.zip,.csv,.json'
        className='sr-only'
        tabIndex={-1}
        aria-hidden
        onChange={event => {
          const files = Array.from(event.target.files ?? [])

          if (files.length > 0) {
            handleFilesSelected(files)
          }

          event.target.value = ''
        }}
      />
    </div>
  )
}

export default AgentComposer
