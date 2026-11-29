'use client'

// React Imports
import { useRef, useState, type ReactNode } from 'react'

// Component Imports
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import AgentBehaviorTab from '@/components/shadcn-studio/blocks/ai-agent-application-02/content/agent-behavior-tab'
import AgentGuidanceTab from '@/components/shadcn-studio/blocks/ai-agent-application-02/content/agent-guidance-tab'
import AgentOverviewPanel from '@/components/shadcn-studio/blocks/ai-agent-application-02/content/agent-overview-panel'
import AgentPlaygroundPanel from '@/components/shadcn-studio/blocks/ai-agent-application-02/content/agent-playground-panel'
import AgentSourcesTab from '@/components/shadcn-studio/blocks/ai-agent-application-02/content/agent-sources-tab'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

export type AgentTone = 'friendly' | 'professional' | 'concise' | 'playful'

export type ToneOption = {
  label: string
  value: AgentTone
}

export type GuidanceCategoryId = 'communication' | 'clarification' | 'handover' | 'other'

export type GuidanceCategory = {
  id: GuidanceCategoryId
  label: string
  description: string
  icon: ReactNode
}

export type GuidanceEntry = {
  id: string
  category: GuidanceCategoryId
  text: string
  enabled: boolean
}

export type SourceCollection = {
  id: string
  name: string
  description: string
  icon: ReactNode
  articleCount: number
}

export type PlaygroundMessage = {
  id: string
  role: 'user' | 'agent'
  content: string
}

export type AiAgentApplication02Props = {
  agentName: string
  enabled: boolean
  tone: AgentTone
  toneOptions: ToneOption[]
  greeting: string
  fallbackMessage: string
  handoffEnabled: boolean
  guidanceCategories: GuidanceCategory[]
  guidanceEntries: GuidanceEntry[]
  collections: SourceCollection[]
  uncategorisedArticleCount: number
  suggestedQuestions: string[]
  mockReplies: string[]
}

const REPLY_DELAY_MS = 1100

const AiAgentApplication02 = (props: AiAgentApplication02Props) => {
  const {
    agentName: initialAgentName,
    enabled: initialEnabled,
    tone: initialTone,
    toneOptions,
    greeting: initialGreeting,
    fallbackMessage: initialFallbackMessage,
    handoffEnabled: initialHandoffEnabled,
    guidanceCategories,
    guidanceEntries: initialGuidanceEntries,
    collections,
    uncategorisedArticleCount,
    suggestedQuestions,
    mockReplies
  } = props

  // Agent name is intentionally its own local state — editable here, never a global store.
  const [agentName, setAgentName] = useState(initialAgentName)
  const [enabled, setEnabled] = useState(initialEnabled)
  const [tone, setTone] = useState<AgentTone>(initialTone)
  const [greeting, setGreeting] = useState(initialGreeting)
  const [fallbackMessage, setFallbackMessage] = useState(initialFallbackMessage)
  const [handoffEnabled, setHandoffEnabled] = useState(initialHandoffEnabled)
  const [guidanceEntries, setGuidanceEntries] = useState<GuidanceEntry[]>(initialGuidanceEntries)

  const [enabledCollectionIds, setEnabledCollectionIds] = useState<string[]>(
    collections.map(collection => collection.id)
  )

  const [messages, setMessages] = useState<PlaygroundMessage[]>([
    { id: 'greeting', role: 'agent', content: initialGreeting }
  ])

  const [isTyping, setIsTyping] = useState(false)
  const [configSheetOpen, setConfigSheetOpen] = useState(false)
  const [overviewSheetOpen, setOverviewSheetOpen] = useState(false)

  const messageIdRef = useRef(0)
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const nextMessageId = (prefix: string) => {
    messageIdRef.current += 1

    return `${prefix}-${messageIdRef.current}`
  }

  const toggleSource = (collectionId: string, on: boolean) => {
    setEnabledCollectionIds(prev => (on ? [...prev, collectionId] : prev.filter(id => id !== collectionId)))
  }

  const updateGuidanceEntry = (id: string, patch: Partial<GuidanceEntry>) => {
    setGuidanceEntries(prev => prev.map(entry => (entry.id === id ? { ...entry, ...patch } : entry)))
  }

  const indexedArticles =
    collections
      .filter(collection => enabledCollectionIds.includes(collection.id))
      .reduce((sum, collection) => sum + collection.articleCount, 0) + uncategorisedArticleCount

  const send = (text: string) => {
    const query = text.trim()

    if (!query || isTyping) return

    setMessages(prev => [...prev, { id: nextMessageId('user'), role: 'user', content: query }])
    setIsTyping(true)

    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current)

    typingTimeoutRef.current = setTimeout(() => {
      setIsTyping(false)
      setMessages(prev => [
        ...prev,
        {
          id: nextMessageId('agent'),
          role: 'agent',
          content: mockReplies[Math.floor(Math.random() * mockReplies.length)]
        }
      ])
    }, REPLY_DELAY_MS)
  }

  const resetConversation = () => {
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current)
    setIsTyping(false)
    setMessages([{ id: 'greeting', role: 'agent', content: greeting }])
  }

  const configPanel = (
    <div className='bg-sidebar flex h-full min-h-0 w-full flex-col'>
      <Tabs defaultValue='behavior' className='flex min-h-0 flex-1 flex-col gap-0'>
        <div className='h-12 shrink-0 border-b px-3'>
          <TabsList
            variant='line'
            className='w-full justify-start gap-4 overflow-x-auto py-1 group-data-horizontal/tabs:h-12'
          >
            <TabsTrigger value='behavior'>Behavior</TabsTrigger>
            <TabsTrigger value='guidance'>Guidance</TabsTrigger>
            <TabsTrigger value='sources'>Sources</TabsTrigger>
          </TabsList>
        </div>
        <div className='min-h-0 flex-1 overflow-y-auto'>
          <div className='p-4'>
            <TabsContent value='behavior'>
              <AgentBehaviorTab
                enabled={enabled}
                onEnabledChange={setEnabled}
                handoffEnabled={handoffEnabled}
                onHandoffChange={setHandoffEnabled}
                agentName={agentName}
                onAgentNameChange={setAgentName}
                tone={tone}
                onToneChange={setTone}
                toneOptions={toneOptions}
                greeting={greeting}
                onGreetingChange={setGreeting}
                fallbackMessage={fallbackMessage}
                onFallbackMessageChange={setFallbackMessage}
              />
            </TabsContent>
            <TabsContent value='guidance'>
              <AgentGuidanceTab
                agentName={agentName}
                categories={guidanceCategories}
                entries={guidanceEntries}
                onEntryChange={updateGuidanceEntry}
              />
            </TabsContent>
            <TabsContent value='sources'>
              <AgentSourcesTab
                agentName={agentName}
                collections={collections}
                enabledCollectionIds={enabledCollectionIds}
                onToggle={toggleSource}
                uncategorisedArticleCount={uncategorisedArticleCount}
                indexedArticles={indexedArticles}
              />
            </TabsContent>
          </div>
        </div>
      </Tabs>
    </div>
  )

  const overviewPanel = (
    <AgentOverviewPanel
      enabled={enabled}
      toneLabel={toneOptions.find(option => option.value === tone)?.label ?? tone}
      handoffEnabled={handoffEnabled}
      indexedArticles={indexedArticles}
      enabledCollectionsCount={enabledCollectionIds.length}
      totalCollectionsCount={collections.length}
      guidanceActiveCount={guidanceEntries.filter(entry => entry.enabled && entry.text.trim()).length}
    />
  )

  return (
    <div className='flex h-dvh w-full flex-col overflow-hidden'>
      <div className='flex h-14 shrink-0 items-center gap-2.5 border-b px-4 sm:px-6'>
        <div className='bg-primary/10 text-primary flex size-7 shrink-0 items-center justify-center rounded-lg md:size-10'>
          <IconPlaceholder
            lucide='SparklesIcon'
            tabler='IconSparkles'
            hugeicons='SparklesIcon'
            phosphor='SparkleIcon'
            remixicon='RiSparkling2Line'
            className='size-4 md:size-5'
          />
        </div>
        <div className='min-w-0 flex-1'>
          <h1 className='flex items-center gap-2 text-base font-semibold'>
            <span className='truncate'>{agentName}</span>
            <Badge variant={enabled ? 'default' : 'secondary'} className='shrink-0'>
              {enabled ? 'Live' : 'Off'}
            </Badge>
          </h1>
          <p className='text-muted-foreground truncate text-xs'>AI agent · answers from your Knowledge Base</p>
        </div>
        <div className='flex shrink-0 items-center gap-2'>
          <Button
            variant='ghost'
            size='icon'
            className='lg:hidden'
            onClick={() => setConfigSheetOpen(open => !open)}
            aria-label='Toggle configuration'
          >
            <IconPlaceholder
              lucide='PanelLeftIcon'
              tabler='IconLayoutSidebar'
              hugeicons='SidebarLeftIcon'
              phosphor='SidebarSimpleIcon'
              remixicon='RiLayoutLeftLine'
              className='size-4'
            />
          </Button>
          <Button
            variant='ghost'
            size='icon'
            className='xl:hidden'
            onClick={() => setOverviewSheetOpen(open => !open)}
            aria-label='Toggle overview'
          >
            <IconPlaceholder
              lucide='PanelRightIcon'
              tabler='IconLayoutSidebarRight'
              hugeicons='SidebarRightIcon'
              phosphor='SidebarSimpleIcon'
              remixicon='RiLayoutRightLine'
              className='size-4'
            />
          </Button>
          <Button variant='outline' size='lg' className='gap-2 max-sm:size-8'>
            <IconPlaceholder
              lucide='RotateCcwIcon'
              tabler='IconRotate'
              hugeicons='UndoIcon'
              phosphor='ArrowCounterClockwiseIcon'
              remixicon='RiResetLeftLine'
              className='size-4'
            />
            <span className='max-sm:hidden'>Reset</span>
          </Button>
          <Button size='lg' className='gap-2 max-sm:size-8'>
            <IconPlaceholder
              lucide='SaveIcon'
              tabler='IconDeviceFloppy'
              hugeicons='SaveIcon'
              phosphor='FloppyDiskIcon'
              remixicon='RiSaveLine'
              className='size-4'
            />
            <span className='max-sm:hidden'>Save Changes</span>
          </Button>
        </div>
      </div>

      <div className='flex min-h-0 flex-1'>
        <aside className='hidden w-96! shrink-0 border-r lg:block'>{configPanel}</aside>
        <Sheet open={configSheetOpen} onOpenChange={setConfigSheetOpen}>
          <SheetContent side='left' className='w-96 max-w-[85vw] p-0 lg:hidden' showCloseButton={false}>
            <SheetTitle className='sr-only'>Configure agent</SheetTitle>
            {configPanel}
          </SheetContent>
        </Sheet>

        <div className='min-h-0 min-w-0 flex-1'>
          <AgentPlaygroundPanel
            agentName={agentName}
            messages={messages}
            isTyping={isTyping}
            suggestedQuestions={suggestedQuestions}
            onSend={send}
            onReset={resetConversation}
          />
        </div>

        <aside className='hidden w-80 shrink-0 border-l xl:block'>{overviewPanel}</aside>
        <Sheet open={overviewSheetOpen} onOpenChange={setOverviewSheetOpen}>
          <SheetContent side='right' className='w-80 max-w-[85vw] p-0 xl:hidden' showCloseButton={false}>
            <SheetTitle className='sr-only'>Agent overview</SheetTitle>
            {overviewPanel}
          </SheetContent>
        </Sheet>
      </div>
    </div>
  )
}

export default AiAgentApplication02
