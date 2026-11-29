// Component Imports
import AiAgentApplication01 from '@/components/shadcn-studio/blocks/ai-agent-application-01/ai-agent-application-01'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

// Type Imports
import type {
  AiAgent,
  AppUser,
  NavAction,
  ProfileMenuItem,
  SidebarChat,
  SidebarProject,
  SuggestionCard
} from '@/components/shadcn-studio/blocks/ai-agent-application-01/ai-agent-application-01'

const AVATAR_BASE_URL = 'https://cdn.shadcnstudio.com/ss-assets/avatar'

const currentUser: AppUser = {
  name: 'Amelia Carter',
  email: 'amelia.carter@example.com',
  avatar: `${AVATAR_BASE_URL}/avatar-3.png`,
  plan: 'Pro plan'
}

const navItems: NavAction[] = [
  {
    id: 'new-chat',
    label: 'New chat',
    action: 'new-chat',
    icon: (
      <IconPlaceholder
        lucide='CirclePlusIcon'
        tabler='IconCirclePlus'
        hugeicons='AddCircleIcon'
        phosphor='PlusCircleIcon'
        remixicon='RiAddCircleLine'
        className='size-4'
      />
    )
  },
  {
    id: 'search',
    label: 'Search',
    action: 'search',
    icon: (
      <IconPlaceholder
        lucide='SearchIcon'
        tabler='IconSearch'
        hugeicons='SearchIcon'
        phosphor='MagnifyingGlassIcon'
        remixicon='RiSearchLine'
        className='size-4'
      />
    )
  },
  {
    id: 'temporary-chat',
    label: 'Temporary chat',
    action: 'temporary-chat',
    icon: (
      <IconPlaceholder
        lucide='MessageSquareIcon'
        tabler='IconMessage'
        hugeicons='Comment02Icon'
        phosphor='ChatIcon'
        remixicon='RiChat4Line'
        className='size-4'
      />
    )
  }
]

const agents: AiAgent[] = [
  {
    id: 'general',
    name: 'General',
    description: 'Everyday questions, quick tasks, and general help',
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
    id: 'code',
    name: 'Code',
    description: 'Debugging, refactoring, and writing code',
    icon: (
      <IconPlaceholder
        lucide='CodeXmlIcon'
        tabler='IconCode'
        hugeicons='SourceCodeIcon'
        phosphor='Code'
        remixicon='RiCodeSSlashLine'
        className='size-4'
      />
    )
  },
  {
    id: 'research',
    name: 'Research',
    description: 'Summarizing sources and deep research',
    icon: (
      <IconPlaceholder
        lucide='TelescopeIcon'
        tabler='IconTelescope'
        hugeicons='Telescope01Icon'
        phosphor='BinocularsIcon'
        remixicon='RiBinocularsLine'
        className='size-4'
      />
    )
  },
  {
    id: 'writing',
    name: 'Writing',
    description: 'Drafting and polishing long-form copy',
    icon: (
      <IconPlaceholder
        lucide='WandSparklesIcon'
        tabler='IconWand'
        hugeicons='WandSparkles'
        phosphor='MagicWandIcon'
        remixicon='RiMagicLine'
        className='size-4'
      />
    )
  }
]

const suggestions: SuggestionCard[] = [
  {
    id: 'sug-1',
    title: 'Brainstorm product names',
    description: 'Generate creative name ideas for your next product launch.',
    icon: (
      <IconPlaceholder
        lucide='LightbulbIcon'
        tabler='IconBulb'
        hugeicons='BulbIcon'
        phosphor='LightbulbIcon'
        remixicon='RiLightbulbLine'
        className='size-4'
      />
    )
  },
  {
    id: 'sug-2',
    title: 'Debug a code snippet',
    description: 'Paste your code and get help finding and fixing the issue.',
    icon: (
      <IconPlaceholder
        lucide='CodeXmlIcon'
        tabler='IconCode'
        hugeicons='SourceCodeIcon'
        phosphor='Code'
        remixicon='RiCodeSSlashLine'
        className='size-4'
      />
    )
  },
  {
    id: 'sug-3',
    title: 'Summarize an article',
    description: 'Paste a link or text and get a concise summary in seconds.',
    icon: (
      <IconPlaceholder
        lucide='GlobeIcon'
        tabler='IconWorld'
        hugeicons='Globe02Icon'
        phosphor='GlobeIcon'
        remixicon='RiGlobalLine'
        className='size-4'
      />
    )
  }
]

const profileMenuItems: ProfileMenuItem[] = [
  {
    id: 'upgrade',
    label: 'Upgrade plan',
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
    id: 'profile',
    label: 'Profile',
    icon: (
      <IconPlaceholder
        lucide='UserIcon'
        tabler='IconUser'
        hugeicons='User02Icon'
        phosphor='UserIcon'
        remixicon='RiUserLine'
        className='size-4'
      />
    )
  },
  {
    id: 'settings',
    label: 'Settings',
    icon: (
      <IconPlaceholder
        lucide='SettingsIcon'
        tabler='IconSettings'
        hugeicons='SettingsIcon'
        phosphor='GearIcon'
        remixicon='RiSettings3Line'
        className='size-4'
      />
    )
  },
  {
    id: 'logout',
    label: 'Log out',
    variant: 'destructive',
    icon: (
      <IconPlaceholder
        lucide='LogOutIcon'
        tabler='IconLogout'
        hugeicons='LogoutIcon'
        phosphor='SignOutIcon'
        remixicon='RiLogoutBoxLine'
        className='size-4'
      />
    )
  }
]

const mockReplies: string[] = [
  "Sure! Here's a quick breakdown to get you started.",
  "Got it — I've put together a few options for you to consider.",
  "Here's what I found. Let me know if you'd like me to go deeper on any part.",
  "Great question. Based on what you shared, here's my recommendation.",
  "I've drafted a first pass — feel free to tell me what to adjust.",
  "Here's a summary along with a couple of follow-up ideas.",
  "Thanks for the details. Here's how I'd approach it.",
  "Done! I've outlined the key points below."
]

const projects: SidebarProject[] = [
  { id: 'proj-1', title: 'Marketing Launch' },
  { id: 'proj-2', title: 'Support Bot' },
  { id: 'proj-3', title: 'Internal Tools' }
]

const chats: SidebarChat[] = [
  {
    id: 'chat-1',
    title: 'Weekly report summary',
    projectId: 'proj-3',
    messages: [
      {
        id: 'chat-1-msg-1',
        role: 'user',
        content: "Summarize this week's engineering standup notes into a short report."
      },
      {
        id: 'chat-1-msg-2',
        role: 'assistant',
        content:
          "Here's a summary: the team shipped the billing refactor, fixed two flaky CI tests, and started the search-indexing spike. Nothing is blocked, but the design review for the onboarding flow is still pending."
      }
    ]
  },
  {
    id: 'chat-2',
    title: 'Landing page copy ideas',
    projectId: 'proj-1',
    messages: [
      {
        id: 'chat-2-msg-1',
        role: 'user',
        content: 'Give me three headline options for a landing page about an AI writing assistant.'
      },
      {
        id: 'chat-2-msg-2',
        role: 'assistant',
        content:
          '1. "Write faster, sound like you." 2. "Your ideas, polished in seconds." 3. "The writing partner that never sleeps."'
      }
    ]
  },
  {
    id: 'chat-3',
    title: 'Debugging a React hook',
    isPinned: true,
    messages: [
      {
        id: 'chat-3-msg-1',
        role: 'user',
        content: 'My useEffect keeps firing twice on mount even though the dependency array is empty. Why?'
      },
      {
        id: 'chat-3-msg-2',
        role: 'assistant',
        content:
          "That's expected in development — React 18's Strict Mode intentionally mounts, unmounts, and remounts components once to help you catch missing cleanup logic. It only happens in dev, not in production builds."
      }
    ]
  },
  {
    id: 'chat-4',
    title: 'Trip itinerary for Kyoto',
    messages: [
      {
        id: 'chat-4-msg-1',
        role: 'user',
        content: 'Plan a relaxed 3-day itinerary for Kyoto, mostly temples and food.'
      },
      {
        id: 'chat-4-msg-2',
        role: 'assistant',
        content:
          'Day 1: Fushimi Inari and Gion. Day 2: Arashiyama bamboo grove and a riverside lunch. Day 3: Kinkaku-ji and Nishiki Market for street food. Want a packed version instead?'
      }
    ]
  },
  {
    id: 'chat-5',
    title: 'SQL query optimization',
    messages: [
      {
        id: 'chat-5-msg-1',
        role: 'user',
        content: 'This query is slow on a 2M row table. Any quick wins?'
      },
      {
        id: 'chat-5-msg-2',
        role: 'assistant',
        content:
          'Start by checking if the filtered and joined columns are indexed, then run EXPLAIN ANALYZE to confirm the planner is using them. Paste the query and I can point out the exact bottleneck.'
      }
    ]
  }
]

const AiAgentApplication01Page = () => {
  return (
    <AiAgentApplication01
      currentUser={currentUser}
      navItems={navItems}
      chats={chats}
      projects={projects}
      agents={agents}
      defaultAgentId='general'
      suggestions={suggestions}
      mockReplies={mockReplies}
      profileMenuItems={profileMenuItems}
    />
  )
}

export default AiAgentApplication01Page
