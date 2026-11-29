'use client'

// Component Imports
import { Button } from '@/components/ui/button'
import { SidebarTrigger } from '@/components/ui/sidebar'
import AgentComposer from '@/components/shadcn-studio/blocks/ai-agent-application-01/content/agent-composer'
import ExploreIdeas from '@/components/shadcn-studio/blocks/ai-agent-application-01/content/explore-ideas'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

// SVG Imports
import AgentThinkingOrb from '@/assets/svg/agent-thinking-orb'

// Type Imports
import type { AgentComposerProps } from '@/components/shadcn-studio/blocks/ai-agent-application-01/content/agent-composer'
import type {
  AppUser,
  SuggestionCard
} from '@/components/shadcn-studio/blocks/ai-agent-application-01/ai-agent-application-01'

export type HomeViewProps = {
  currentUser: AppUser
  suggestions: SuggestionCard[]
  composerProps: Pick<AgentComposerProps, 'agents' | 'selectedAgentId' | 'onSelectAgent' | 'onSend'>
  onGoTemporary: () => void
}

const HomeView = (props: HomeViewProps) => {
  const { currentUser, suggestions, composerProps, onGoTemporary } = props

  // Vars
  const firstName = currentUser.name.split(' ')[0]

  return (
    <div className='bg-background flex min-h-0 flex-1 flex-col overflow-y-auto'>
      <div className='flex items-center justify-between px-4 pt-3 md:px-6 md:pt-4'>
        <SidebarTrigger />
        <Button onClick={onGoTemporary}>
          <IconPlaceholder
            lucide='ClockIcon'
            tabler='IconClock'
            hugeicons='ClockIcon'
            phosphor='ClockIcon'
            remixicon='RiTimeLine'
            className='size-4'
          />
          Temporary chat
        </Button>
      </div>

      <div className='mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-end gap-8 px-4 py-6 sm:px-8'>
        <div className='flex flex-col items-center gap-10 text-center'>
          <AgentThinkingOrb className='size-28' />
          <div>
            <p className='text-4xl font-semibold sm:text-5xl'>
              Hello, <span className='text-primary'>{firstName}</span>
            </p>
            <h1 className='text-foreground text-2xl font-semibold sm:text-3xl md:text-4xl'>
              How can I assist you today?
            </h1>
          </div>
        </div>

        <AgentComposer {...composerProps} />
      </div>

      <ExploreIdeas suggestions={suggestions} />
    </div>
  )
}

export default HomeView
