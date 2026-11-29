'use client'

// React Imports
import { useState } from 'react'
import type { ReactNode } from 'react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command'
import { Input } from '@/components/ui/input'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import PresenceAvatar from '@/components/shadcn-studio/blocks/inbox-app-01/content/presence-avatar'

// Type Imports
import type {
  Contact,
  Conversation,
  ConversationPriority,
  ConversationStatus,
  TeamInbox,
  Teammate
} from '@/components/shadcn-studio/blocks/inbox-app-01/inbox-app-01'

// Util Imports
import {
  channelLabel,
  presenceLabel,
  priorityLabel,
  statusLabel
} from '@/components/shadcn-studio/blocks/inbox-app-01/inbox-app-01'

const UNASSIGNED = 'unassigned'
const NO_TEAM = 'none'

const PRIORITIES: ConversationPriority[] = ['none', 'low', 'medium', 'high', 'urgent']
const STATUSES: ConversationStatus[] = ['open', 'snoozed', 'closed']
const COPILOT_PROMPTS = ['Summarize this conversation', 'Draft a reply', 'What is the customer asking for?']

const Attr = ({ label, value }: { label: string; value: string }) => (
  <div className='flex items-center justify-between gap-2 px-1'>
    <span className='text-muted-foreground text-xs'>{label}</span>
    <span className='max-w-[60%] truncate text-xs font-medium'>{value}</span>
  </div>
)

const ManageRow = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className='flex items-center justify-between gap-2'>
    <span className='text-muted-foreground text-xs'>{label}</span>
    <div className='w-44'>{children}</div>
  </div>
)

const DetailsSection = ({
  title,
  defaultOpen = false,
  children
}: {
  title: string
  defaultOpen?: boolean
  children: ReactNode
}) => (
  <Collapsible defaultOpen={defaultOpen} className='space-y-2'>
    <CollapsibleTrigger
      render={
        <Button variant='ghost' size='sm' className='group/section h-7 w-full justify-between bg-transparent! px-1'>
          <span className='text-sm font-medium'>{title}</span>
          <IconPlaceholder
            lucide='ChevronDownIcon'
            tabler='IconChevronDown'
            hugeicons='ArrowDown01Icon'
            phosphor='CaretDownIcon'
            remixicon='RiArrowDownSLine'
            className='size-4 transition-transform group-aria-expanded/section:rotate-180'
          />
        </Button>
      }
    />
    <CollapsibleContent className='space-y-2'>{children}</CollapsibleContent>
  </Collapsible>
)

const LinkRow = ({ label }: { label: string }) => (
  <div className='flex items-center justify-between gap-2 px-1'>
    <span className='text-muted-foreground flex items-center gap-2 text-xs'>
      <IconPlaceholder
        lucide='LinkIcon'
        tabler='IconLink'
        hugeicons='Link01Icon'
        phosphor='LinkIcon'
        remixicon='RiLinksLine'
        className='size-3.5'
      />
      {label}
    </span>
    <Button variant='ghost' size='icon-xs' aria-label={`Add ${label}`}>
      <IconPlaceholder
        lucide='PlusIcon'
        tabler='IconPlus'
        hugeicons='PlusSignIcon'
        phosphor='PlusIcon'
        remixicon='RiAddLine'
      />
    </Button>
  </div>
)

const TagEditor = ({
  tags,
  knownTags,
  onAdd,
  onRemove
}: {
  tags: string[]
  knownTags: string[]
  onAdd: (tag: string) => void
  onRemove: (tag: string) => void
}) => {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')

  const available = knownTags.filter(tag => !tags.includes(tag))
  const trimmed = query.trim()
  const canCreate = trimmed.length > 0 && !knownTags.some(tag => tag.toLowerCase() === trimmed.toLowerCase())

  const add = (tag: string) => {
    onAdd(tag)
    setQuery('')
    setOpen(false)
  }

  return (
    <div className='flex flex-wrap items-center gap-1'>
      {tags.map(tag => (
        <Badge key={tag} variant='outline' className='h-6 gap-0.5 pr-0.5 text-xs'>
          {tag}
          <Button
            variant='ghost'
            size='icon-sm'
            className='rounded-full'
            aria-label={`Remove ${tag}`}
            onClick={() => onRemove(tag)}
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
        </Badge>
      ))}

      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger
          render={
            <Button
              variant='outline'
              size='sm'
              className='hover:bg-primary/10 h-6 gap-1 rounded-full border-dashed px-2 text-xs font-normal'
            >
              <IconPlaceholder
                lucide='PlusIcon'
                tabler='IconPlus'
                hugeicons='PlusSignIcon'
                phosphor='PlusIcon'
                remixicon='RiAddLine'
                className='size-3'
              />
              Add
            </Button>
          }
        />
        <PopoverContent align='start' className='w-56 p-0'>
          <Command>
            <CommandInput placeholder='Search or create…' value={query} onValueChange={setQuery} />
            <CommandList>
              {available.length === 0 && !canCreate && <CommandEmpty>No tags found.</CommandEmpty>}
              {available.length > 0 && (
                <CommandGroup heading='Tags'>
                  {available.map(tag => (
                    <CommandItem key={tag} value={tag} onSelect={() => add(tag)}>
                      {tag}
                    </CommandItem>
                  ))}
                </CommandGroup>
              )}
              {canCreate && (
                <CommandGroup>
                  <CommandItem value={trimmed} onSelect={() => add(trimmed)}>
                    <IconPlaceholder
                      lucide='PlusIcon'
                      tabler='IconPlus'
                      hugeicons='PlusSignIcon'
                      phosphor='PlusIcon'
                      remixicon='RiAddLine'
                      className='size-3.5'
                    />
                    Create &ldquo;{trimmed}&rdquo;
                  </CommandItem>
                </CommandGroup>
              )}
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    </div>
  )
}

type DetailsPanelProps = {
  conversation: Conversation
  contacts: Contact[]
  teammates: Teammate[]
  teamInboxes: TeamInbox[]
  knownTags: string[]
  onAssign: (id: string | null) => void
  onTeamInboxChange: (id: string | null) => void
  onPriorityChange: (priority: ConversationPriority) => void
  onStatusChange: (status: ConversationStatus) => void
  onSpamToggle: () => void
  onAddTag: (tag: string) => void
  onRemoveTag: (tag: string) => void
}

const DetailsPanel = ({
  conversation,
  contacts,
  teammates,
  teamInboxes,
  knownTags,
  onAssign,
  onTeamInboxChange,
  onPriorityChange,
  onStatusChange,
  onSpamToggle,
  onAddTag,
  onRemoveTag
}: DetailsPanelProps) => {
  const contact = contacts.find(c => c.id === conversation.contactId)

  const assigneeItems = [
    { label: 'Unassigned', value: UNASSIGNED },
    ...teammates.map(teammate => ({ label: teammate.name, value: teammate.id }))
  ]

  const teamItems = [
    { label: 'No team inbox', value: NO_TEAM },
    ...teamInboxes.map(t => ({ label: t.name, value: t.id }))
  ]

  const priorityItems = PRIORITIES.map(p => ({ label: priorityLabel[p], value: p }))
  const statusItems = STATUSES.map(s => ({ label: statusLabel[s], value: s }))

  const sharedFiles = conversation.messages.flatMap(message => message.attachments ?? [])

  return (
    <aside className='bg-sidebar flex h-full w-80 shrink-0 flex-col border-l'>
      <Tabs defaultValue='details' className='flex min-h-0 flex-1 flex-col'>
        <div className='flex h-14 shrink-0 items-center border-b px-3'>
          <TabsList>
            <TabsTrigger value='details'>Details</TabsTrigger>
            <TabsTrigger value='copilot'>Copilot</TabsTrigger>
          </TabsList>
        </div>

        <ScrollArea className='min-h-0 flex-1'>
          <TabsContent value='details' className='m-0 space-y-4 p-4'>
            <div className='flex flex-col items-center gap-2 py-2 text-center'>
              <PresenceAvatar
                size='lg'
                src={contact?.avatar}
                alt={contact?.name ?? 'Unknown'}
                initials={contact?.initials ?? '?'}
                status={contact?.status}
              />
              <div>
                <p className='text-sm font-semibold'>{contact?.name ?? 'Unknown'}</p>
                <p className='text-muted-foreground text-xs'>
                  {contact?.status ? presenceLabel[contact.status] : contact?.email}
                </p>
              </div>
              <Button variant='outline' size='sm' className='hover:bg-primary/10'>
                View contact
              </Button>
            </div>

            <Separator />

            <div className='space-y-3'>
              <ManageRow label='Assignee'>
                <Select
                  items={assigneeItems}
                  value={conversation.assigneeId ?? UNASSIGNED}
                  onValueChange={(value: string | null) => onAssign(value && value !== UNASSIGNED ? value : null)}
                >
                  <SelectTrigger className='w-full'>
                    <SelectValue placeholder='Assignee' />
                  </SelectTrigger>
                  <SelectContent alignItemWithTrigger={false}>
                    <SelectGroup>
                      {assigneeItems.map(item => (
                        <SelectItem key={item.value} value={item.value}>
                          {item.label}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </ManageRow>

              <ManageRow label='Team inbox'>
                <Select
                  items={teamItems}
                  value={conversation.teamInbox ?? NO_TEAM}
                  onValueChange={(value: string | null) => onTeamInboxChange(value && value !== NO_TEAM ? value : null)}
                >
                  <SelectTrigger className='w-full'>
                    <SelectValue placeholder='Team inbox' />
                  </SelectTrigger>
                  <SelectContent alignItemWithTrigger={false}>
                    <SelectGroup>
                      {teamItems.map(item => (
                        <SelectItem key={item.value} value={item.value}>
                          {item.label}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </ManageRow>

              <ManageRow label='Priority'>
                <Select
                  items={priorityItems}
                  value={conversation.priority}
                  onValueChange={(value: string | null) => value && onPriorityChange(value as ConversationPriority)}
                >
                  <SelectTrigger className='w-full'>
                    <SelectValue placeholder='Priority' />
                  </SelectTrigger>
                  <SelectContent alignItemWithTrigger={false}>
                    <SelectGroup>
                      {priorityItems.map(item => (
                        <SelectItem key={item.value} value={item.value}>
                          {item.label}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </ManageRow>

              <ManageRow label='Status'>
                <Select
                  items={statusItems}
                  value={conversation.status}
                  onValueChange={(value: string | null) => value && onStatusChange(value as ConversationStatus)}
                >
                  <SelectTrigger className='w-full'>
                    <SelectValue placeholder='Status' />
                  </SelectTrigger>
                  <SelectContent alignItemWithTrigger={false}>
                    <SelectGroup>
                      {statusItems.map(item => (
                        <SelectItem key={item.value} value={item.value}>
                          {item.label}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </ManageRow>

              <Button
                variant={conversation.isSpam ? 'secondary' : 'outline'}
                className='hover:bg-primary/10 w-full'
                onClick={onSpamToggle}
              >
                {conversation.isSpam ? 'Remove from spam' : 'Mark as spam'}
              </Button>
            </div>

            <Separator />

            <DetailsSection title='Lead data' defaultOpen>
              <Attr label='Name' value={contact?.name ?? '—'} />
              <Attr label='Email' value={contact?.email ?? '—'} />
              <Attr label='Company' value={contact?.company ?? '—'} />
              <Attr label='Location' value={contact?.location ?? '—'} />
            </DetailsSection>

            <Separator />

            <DetailsSection title='Conversation attributes' defaultOpen>
              <Attr label='ID' value={conversation.id} />
              <Attr label='Channel' value={channelLabel[conversation.channel]} />
              <Attr label='Brand' value='Shadcn Studio' />
            </DetailsSection>

            <Separator />

            <DetailsSection title='Tags' defaultOpen>
              <div className='px-1'>
                <TagEditor tags={conversation.tags} knownTags={knownTags} onAdd={onAddTag} onRemove={onRemoveTag} />
              </div>
            </DetailsSection>

            <Separator />

            <DetailsSection title='Links'>
              <LinkRow label='Tracker ticket' />
              <LinkRow label='Back-office tickets' />
            </DetailsSection>

            <Separator />

            <DetailsSection
              title={`Shared files${sharedFiles.length > 0 ? ` (${sharedFiles.length})` : ''}`}
              defaultOpen
            >
              {sharedFiles.length > 0 ? (
                sharedFiles.map(file => (
                  <div key={file.id} className='hover:bg-muted flex items-center gap-2 rounded-md px-1 py-1.5'>
                    <span className='bg-muted flex size-8 shrink-0 items-center justify-center overflow-hidden rounded'>
                      {file.type === 'image' ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={file.url} alt='' className='size-full object-cover' />
                      ) : (
                        <IconPlaceholder
                          lucide='FileIcon'
                          tabler='IconFile'
                          hugeicons='FileEmpty02Icon'
                          phosphor='FileIcon'
                          remixicon='RiFile3Line'
                          className='size-4'
                        />
                      )}
                    </span>
                    <div className='min-w-0'>
                      <p className='truncate text-xs font-medium'>{file.name}</p>
                      <p className='text-muted-foreground text-[10px]'>{file.size}</p>
                    </div>
                  </div>
                ))
              ) : (
                <span className='text-muted-foreground px-1 text-xs'>No files shared yet</span>
              )}
            </DetailsSection>
          </TabsContent>

          <TabsContent value='copilot' className='m-0 flex h-full flex-col justify-between gap-4 p-4'>
            <div className='flex flex-col items-center gap-2 py-4 text-center'>
              <span className='bg-primary/10 text-primary flex size-11 items-center justify-center rounded-xl'>
                <IconPlaceholder
                  lucide='SparklesIcon'
                  tabler='IconSparkles'
                  hugeicons='SparklesIcon'
                  phosphor='SparkleIcon'
                  remixicon='RiSparkling2Line'
                  className='size-5'
                />
              </span>
              <div>
                <p className='text-sm font-semibold'>AI Copilot</p>
                <p className='text-muted-foreground text-xs'>Ask anything about this conversation.</p>
              </div>
            </div>

            <div className='flex flex-col gap-3'>
              <div className='space-y-1.5'>
                <p className='text-muted-foreground px-1 text-xs font-medium'>Suggested</p>
                {COPILOT_PROMPTS.map(prompt => (
                  <Button
                    key={prompt}
                    variant='outline'
                    className='h-auto w-full justify-start gap-2 py-2 text-left font-normal whitespace-normal'
                  >
                    <IconPlaceholder
                      lucide='SparklesIcon'
                      tabler='IconSparkles'
                      hugeicons='SparklesIcon'
                      phosphor='SparkleIcon'
                      remixicon='RiSparkling2Line'
                      className='text-muted-foreground size-4 shrink-0'
                    />
                    {prompt}
                  </Button>
                ))}
              </div>
              <div className='focus-within:ring-ring/30 flex items-center gap-1 rounded-lg border p-1 focus-within:ring-2'>
                <Input
                  placeholder='Ask Copilot…'
                  className='h-8 border-0 bg-transparent shadow-none focus-visible:ring-0 dark:bg-transparent'
                />
                <Button size='icon' aria-label='Ask Copilot'>
                  <IconPlaceholder
                    lucide='SendIcon'
                    tabler='IconSend'
                    hugeicons='SentIcon'
                    phosphor='PaperPlaneTiltIcon'
                    remixicon='RiSendPlaneLine'
                  />
                </Button>
              </div>
            </div>
          </TabsContent>
        </ScrollArea>
      </Tabs>
    </aside>
  )
}

export default DetailsPanel
