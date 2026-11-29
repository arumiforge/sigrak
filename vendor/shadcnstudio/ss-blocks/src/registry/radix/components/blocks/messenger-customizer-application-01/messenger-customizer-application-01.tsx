'use client'

// React Imports
import { useState } from 'react'
import type { ReactElement } from 'react'

// Third-party Imports
import { toast } from 'sonner'

// Component Imports
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import ConversationsTab from '@/components/shadcn-studio/blocks/messenger-customizer-application-01/content/conversations-tab'
import InstallTab from '@/components/shadcn-studio/blocks/messenger-customizer-application-01/content/install-tab'
import MessengerPreview from '@/components/shadcn-studio/blocks/messenger-customizer-application-01/content/messenger-preview'
import WidgetAppearanceTab from '@/components/shadcn-studio/blocks/messenger-customizer-application-01/content/widget-appearance-tab'
import WidgetContentTab from '@/components/shadcn-studio/blocks/messenger-customizer-application-01/content/widget-content-tab'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

// ── Shared types ─────────────────────────────────────────────────────────────
export type MessengerTheme = 'light' | 'dark' | 'system'
export type MessengerBackground = 'solid' | 'gradient'
export type MessengerPosition = 'right' | 'left'
export type MessengerRadius = 'none' | 'sm' | 'md' | 'lg'
export type MessengerLauncherShape = 'round' | 'rounded' | 'square'
export type MessengerLauncherSize = 'sm' | 'md' | 'lg'
export type MessengerLauncherIcon = 'chat' | 'message' | 'help' | 'sparkles'

// 'auto' derives a legible header/launcher foreground colour from the accent.
export type MessengerHeaderText = 'auto' | 'black' | 'white'

export type MessengerAppearance = {
  accentColor: string
  theme: MessengerTheme
  background: MessengerBackground
  headerText: MessengerHeaderText
  position: MessengerPosition
  sideSpacing: number
  bottomSpacing: number
  cornerRadius: MessengerRadius
  launcherShape: MessengerLauncherShape
  launcherSize: MessengerLauncherSize
  launcherIcon: MessengerLauncherIcon
  showTeammateAvatars: boolean
}

export type MessengerExternalLink = {
  id: string
  label: string
  url: string
}

export type MessengerSpaces = {
  home: boolean
  messages: boolean
  help: boolean
}

export type MessengerContent = {
  brandName: string
  logoUrl: string
  greetingHeadline: string
  greetingSubtitle: string
  replyTimeText: string
  conversationButtonText: string
  teamIntro: string
  requireEmail: boolean
  showKbSearch: boolean
  showLauncher: boolean
  showPoweredBy: boolean
  spaces: MessengerSpaces
  externalLinks: MessengerExternalLink[]
}

// ── Appearance → class / icon maps (single source for the forms + preview) ───
export const launcherIconMap: Record<MessengerLauncherIcon, ReactElement<{ className?: string }>> = {
  chat: (
    <IconPlaceholder
      lucide='MessageCircleMoreIcon'
      tabler='IconMessageDots'
      hugeicons='BubbleChatIcon'
      phosphor='ChatCircleDotsIcon'
      remixicon='RiMessage2Line'
    />
  ),
  message: (
    <IconPlaceholder
      lucide='MessageSquareTextIcon'
      tabler='IconMessage'
      hugeicons='Chat01Icon'
      phosphor='ChatTextIcon'
      remixicon='RiMessageLine'
    />
  ),
  help: (
    <IconPlaceholder
      lucide='HelpCircleIcon'
      tabler='IconHelp'
      hugeicons='HelpCircleIcon'
      phosphor='QuestionIcon'
      remixicon='RiQuestionLine'
    />
  ),
  sparkles: (
    <IconPlaceholder
      lucide='SparklesIcon'
      tabler='IconSparkles'
      hugeicons='SparklesIcon'
      phosphor='SparkleIcon'
      remixicon='RiSparkling2Fill'
    />
  )
}

export const launcherShapeClass: Record<MessengerLauncherShape, string> = {
  round: 'rounded-full',
  rounded: 'rounded-2xl',
  square: 'rounded-lg'
}

export const launcherSizeClass: Record<MessengerLauncherSize, string> = {
  sm: 'size-11',
  md: 'size-13',
  lg: 'size-15'
}

export const launcherIconSizeClass: Record<MessengerLauncherSize, string> = {
  sm: '[&>svg]:size-5',
  md: '[&>svg]:size-6',
  lg: '[&>svg]:size-7'
}

export const panelRadiusClass: Record<MessengerRadius, string> = {
  none: 'rounded-none',
  sm: 'rounded-md',
  md: 'rounded-xl',
  lg: 'rounded-3xl'
}

// ── Option lists for Select / RadioGroup controls ─────────────────────────────
export const themeOptions: { label: string; value: MessengerTheme }[] = [
  { label: 'Light', value: 'light' },
  { label: 'Dark', value: 'dark' },
  { label: 'Match system', value: 'system' }
]

export const backgroundOptions: { label: string; value: MessengerBackground }[] = [
  { label: 'Solid', value: 'solid' },
  { label: 'Gradient', value: 'gradient' }
]

export const headerTextOptions: { label: string; value: MessengerHeaderText }[] = [
  { label: 'Auto (contrast)', value: 'auto' },
  { label: 'Black', value: 'black' },
  { label: 'White', value: 'white' }
]

export const positionOptions: { label: string; value: MessengerPosition }[] = [
  { label: 'Bottom right', value: 'right' },
  { label: 'Bottom left', value: 'left' }
]

export const radiusOptions: { label: string; value: MessengerRadius }[] = [
  { label: 'None', value: 'none' },
  { label: 'Small', value: 'sm' },
  { label: 'Medium', value: 'md' },
  { label: 'Large', value: 'lg' }
]

export const launcherShapeOptions: { label: string; value: MessengerLauncherShape }[] = [
  { label: 'Round', value: 'round' },
  { label: 'Rounded', value: 'rounded' },
  { label: 'Square', value: 'square' }
]

export const launcherSizeOptions: { label: string; value: MessengerLauncherSize }[] = [
  { label: 'Small', value: 'sm' },
  { label: 'Medium', value: 'md' },
  { label: 'Large', value: 'lg' }
]

export const launcherIconOptions: { label: string; value: MessengerLauncherIcon }[] = [
  { label: 'Chat', value: 'chat' },
  { label: 'Message', value: 'message' },
  { label: 'Help', value: 'help' },
  { label: 'Sparkles', value: 'sparkles' }
]

// The value is the label itself, since it's the text rendered in the widget.
export const conversationButtonOptions = [
  { label: 'Send us a message', value: 'Send us a message' },
  { label: 'Ask a question', value: 'Ask a question' },
  { label: 'Chat with us', value: 'Chat with us' },
  { label: 'Start a conversation', value: 'Start a conversation' },
  { label: 'Contact us', value: 'Contact us' },
  { label: 'Contact support', value: 'Contact support' }
]

// Uses the WCAG relative-luminance threshold so header/launcher text stays legible on any accent colour.
export const readableForeground = (hex: string): string => {
  const normalized = hex.replace('#', '')

  const full =
    normalized.length === 3
      ? normalized
          .split('')
          .map(char => char + char)
          .join('')
      : normalized

  if (full.length !== 6) return '#ffffff'

  const toLinear = (channel: number) => {
    const c = channel / 255

    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  }

  const r = toLinear(parseInt(full.slice(0, 2), 16))
  const g = toLinear(parseInt(full.slice(2, 4), 16))
  const b = toLinear(parseInt(full.slice(4, 6), 16))
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b

  return luminance > 0.5 ? '#0a0a0a' : '#ffffff'
}

// ── Defaults ───────────────────────────────────────────────────────────────
export const DEFAULT_APPEARANCE: MessengerAppearance = {
  accentColor: '#171717',
  theme: 'light',
  background: 'gradient',
  headerText: 'auto',
  position: 'right',
  sideSpacing: 20,
  bottomSpacing: 20,
  cornerRadius: 'lg',
  launcherShape: 'round',
  launcherSize: 'md',
  launcherIcon: 'chat',
  showTeammateAvatars: false
}

export const DEFAULT_CONTENT: MessengerContent = {
  brandName: 'ShadcnStudio',
  logoUrl: '',
  greetingHeadline: 'Hi there! 👋',
  greetingSubtitle: 'AI chat powered by our team — how can we help you?',
  replyTimeText: 'Typically replies in a few minutes',
  conversationButtonText: 'Send us a message',
  teamIntro: 'We’re here to help — ask us anything and we’ll get back to you shortly.',
  requireEmail: false,
  showKbSearch: true,
  showLauncher: true,
  showPoweredBy: true,
  spaces: { home: true, messages: true, help: true },
  externalLinks: [
    { id: 'link-getting-started', label: 'Getting started', url: 'https://example.com/getting-started' },
    { id: 'link-documentation', label: 'Documentation', url: 'https://example.com/docs' },
    { id: 'link-community', label: 'Community', url: 'https://example.com/community' },
    { id: 'link-roadmap', label: 'Roadmap', url: 'https://example.com/roadmap' }
  ]
}

const MessengerCustomizerApplication01 = () => {
  const [appearance, setAppearance] = useState<MessengerAppearance>(DEFAULT_APPEARANCE)
  const [content, setContent] = useState<MessengerContent>(DEFAULT_CONTENT)

  const updateAppearance = (patch: Partial<MessengerAppearance>) => setAppearance(prev => ({ ...prev, ...patch }))

  const updateContent = (patch: Partial<MessengerContent>) => setContent(prev => ({ ...prev, ...patch }))

  const addExternalLink = () =>
    setContent(prev => ({
      ...prev,
      externalLinks: [...prev.externalLinks, { id: crypto.randomUUID(), label: '', url: '' }]
    }))

  const updateExternalLink = (id: string, patch: Partial<Omit<MessengerExternalLink, 'id'>>) =>
    setContent(prev => ({
      ...prev,
      externalLinks: prev.externalLinks.map(link => (link.id === id ? { ...link, ...patch } : link))
    }))

  const removeExternalLink = (id: string) =>
    setContent(prev => ({ ...prev, externalLinks: prev.externalLinks.filter(link => link.id !== id) }))

  const reset = () => {
    setAppearance(DEFAULT_APPEARANCE)
    setContent(DEFAULT_CONTENT)
    toast.success('Messenger reset to defaults')
  }

  // Welcome message (Content tab) and Team introduction (Conversations tab) stay
  // editable, but the live preview always renders their default copy — never the live edits.
  const previewContent: MessengerContent = {
    ...content,
    greetingHeadline: DEFAULT_CONTENT.greetingHeadline,
    greetingSubtitle: DEFAULT_CONTENT.greetingSubtitle,
    teamIntro: DEFAULT_CONTENT.teamIntro
  }

  return (
    <section className='p-3 2xl:py-16'>
      <div className='mx-auto max-w-7xl 2xl:px-6'>
        <div className='flex flex-col gap-6'>
          <div className='flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center'>
            <div>
              <h1 className='text-2xl font-semibold'>Messenger</h1>
              <p className='text-muted-foreground text-sm'>Customize the chat widget customers see on your site.</p>
            </div>
            <div className='flex items-center gap-2'>
              <Button variant='outline' size='lg' className='gap-2 max-sm:size-8' onClick={reset}>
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
              <Button
                size='lg'
                className='gap-2 max-sm:size-8'
                onClick={() => toast.success('Messenger settings saved')}
              >
                <IconPlaceholder
                  lucide='SaveIcon'
                  tabler='IconDeviceFloppy'
                  hugeicons='SaveIcon'
                  phosphor='FloppyDiskIcon'
                  remixicon='RiSaveLine'
                  className='size-4'
                />
                <span className='max-sm:hidden'>Save changes</span>
              </Button>
            </div>
          </div>

          <Tabs defaultValue='widget' className='w-full gap-6'>
            <div className='border-b'>
              <TabsList variant='line' className='w-full justify-start gap-6 overflow-x-auto py-1'>
                <TabsTrigger value='widget'>Widget</TabsTrigger>
                <TabsTrigger value='conversations'>Conversations</TabsTrigger>
                <TabsTrigger value='install'>Install</TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value='widget'>
              <div className='grid gap-6 lg:grid-cols-[minmax(0,1fr)_460px]'>
                <div className='min-w-0'>
                  <Tabs defaultValue='content' className='w-full'>
                    <TabsList className='mb-6 w-full sm:max-w-xs'>
                      <TabsTrigger value='content'>Content</TabsTrigger>
                      <TabsTrigger value='appearance'>Appearance</TabsTrigger>
                    </TabsList>
                    <TabsContent value='content'>
                      <WidgetContentTab
                        content={content}
                        onContentChange={updateContent}
                        onAddLink={addExternalLink}
                        onUpdateLink={updateExternalLink}
                        onRemoveLink={removeExternalLink}
                      />
                    </TabsContent>
                    <TabsContent value='appearance'>
                      <WidgetAppearanceTab appearance={appearance} onAppearanceChange={updateAppearance} />
                    </TabsContent>
                  </Tabs>
                </div>
                <div className='mx-auto w-full max-w-md lg:sticky lg:top-6 lg:mx-0 lg:h-fit lg:max-w-none'>
                  <MessengerPreview appearance={appearance} content={previewContent} />
                </div>
              </div>
            </TabsContent>

            <TabsContent value='conversations'>
              <div className='grid gap-6 lg:grid-cols-[minmax(0,1fr)_460px]'>
                <div className='min-w-0'>
                  <ConversationsTab content={content} onContentChange={updateContent} />
                </div>
                <div className='mx-auto w-full max-w-md lg:sticky lg:top-6 lg:mx-0 lg:h-fit lg:max-w-none'>
                  <MessengerPreview appearance={appearance} content={previewContent} />
                </div>
              </div>
            </TabsContent>

            <TabsContent value='install'>
              <InstallTab />
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </section>
  )
}

export default MessengerCustomizerApplication01
