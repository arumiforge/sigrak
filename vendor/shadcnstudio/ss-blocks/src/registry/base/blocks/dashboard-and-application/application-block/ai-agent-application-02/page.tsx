// Component Imports
import AiAgentApplication02 from '@/components/shadcn-studio/blocks/ai-agent-application-02/ai-agent-application-02'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

// Type Imports
import type {
  GuidanceCategory,
  GuidanceEntry,
  SourceCollection,
  ToneOption
} from '@/components/shadcn-studio/blocks/ai-agent-application-02/ai-agent-application-02'

const toneOptions: ToneOption[] = [
  { label: 'Friendly', value: 'friendly' },
  { label: 'Professional', value: 'professional' },
  { label: 'Concise', value: 'concise' },
  { label: 'Playful', value: 'playful' }
]

const guidanceCategories: GuidanceCategory[] = [
  {
    id: 'communication',
    label: 'Communication style',
    description: 'Specific vocabulary and tone the agent should use.',
    icon: (
      <IconPlaceholder
        lucide='MessageSquareTextIcon'
        tabler='IconMessage'
        hugeicons='Chat01Icon'
        phosphor='ChatTextIcon'
        remixicon='RiMessageLine'
        className='text-muted-foreground size-4'
      />
    )
  },
  {
    id: 'clarification',
    label: 'Context & clarification',
    description: 'Follow-up questions the agent should ask to give accurate answers.',
    icon: (
      <IconPlaceholder
        lucide='HelpCircleIcon'
        tabler='IconHelp'
        hugeicons='HelpCircleIcon'
        phosphor='QuestionIcon'
        remixicon='RiQuestionLine'
        className='text-muted-foreground size-4'
      />
    )
  },
  {
    id: 'handover',
    label: 'Handover & escalation',
    description: 'Cases that should be routed straight to your team.',
    icon: (
      <IconPlaceholder
        lucide='LifeBuoyIcon'
        tabler='IconLifebuoy'
        hugeicons='LifebuoyIcon'
        phosphor='LifebuoyIcon'
        remixicon='RiLifebuoyLine'
        className='text-muted-foreground size-4'
      />
    )
  },
  {
    id: 'other',
    label: 'Everything else',
    description: 'Any other guidance you want the agent to follow.',
    icon: (
      <IconPlaceholder
        lucide='ListIcon'
        tabler='IconList'
        hugeicons='LeftToRightListBulletIcon'
        phosphor='ListIcon'
        remixicon='RiListUnordered'
        className='text-muted-foreground size-4'
      />
    )
  }
]

const guidanceEntries: GuidanceEntry[] = [
  {
    id: 'g-1',
    category: 'communication',
    text: 'Refer to the product as "Shadcn Studio" and keep replies to 2–3 short sentences.',
    enabled: true
  },
  {
    id: 'g-2',
    category: 'clarification',
    text: 'If a question could apply to more than one plan, ask which plan the customer is on before answering.',
    enabled: true
  },
  {
    id: 'g-3',
    category: 'handover',
    text: 'Route billing disputes and refund requests straight to a human teammate.',
    enabled: true
  },
  {
    id: 'g-4',
    category: 'other',
    text: 'Never promise features or timelines that are not documented in the help center.',
    enabled: false
  }
]

const collections: SourceCollection[] = [
  {
    id: 'col-getting-started',
    name: 'Getting Started',
    description: 'Set up your workspace and learn the basics.',
    articleCount: 12,
    icon: (
      <IconPlaceholder
        lucide='RocketIcon'
        tabler='IconRocket'
        hugeicons='RocketIcon'
        phosphor='RocketLaunchIcon'
        remixicon='RiRocketLine'
        className='size-4'
      />
    )
  },
  {
    id: 'col-billing',
    name: 'Account & Billing',
    description: 'Manage your subscription, invoices, and seats.',
    articleCount: 9,
    icon: (
      <IconPlaceholder
        lucide='CreditCardIcon'
        tabler='IconCreditCard'
        hugeicons='CreditCardIcon'
        phosphor='CreditCardIcon'
        remixicon='RiBankCardLine'
        className='size-4'
      />
    )
  },
  {
    id: 'col-integrations',
    name: 'Integrations',
    description: 'Connect to the tools your team already uses.',
    articleCount: 7,
    icon: (
      <IconPlaceholder
        lucide='PlugIcon'
        tabler='IconPlug'
        hugeicons='Plug01Icon'
        phosphor='PlugIcon'
        remixicon='RiPlug3Line'
        className='size-4'
      />
    )
  },
  {
    id: 'col-security',
    name: 'Security',
    description: 'Authentication, permissions, and data protection.',
    articleCount: 5,
    icon: (
      <IconPlaceholder
        lucide='ShieldIcon'
        tabler='IconShield'
        hugeicons='Shield01Icon'
        phosphor='ShieldIcon'
        remixicon='RiShieldLine'
        className='size-4'
      />
    )
  }
]

const suggestedQuestions: string[] = [
  'How do I invite teammates to my workspace?',
  'Where can I update my billing details?',
  'How do I connect a third-party integration?'
]

const mockReplies: string[] = [
  "Thanks for reaching out! Based on our help center, here's what I found.",
  "Good question — here's a quick breakdown to get you started.",
  "Here's what I found. Let me know if you'd like me to go deeper on any part.",
  "I've put together a short answer along with a couple of follow-up ideas.",
  "Here's how I'd approach it, based on our documentation.",
  "Got it! Here's the relevant info from our Knowledge Base."
]

const AiAgentApplication02Page = () => {
  return (
    <AiAgentApplication02
      agentName='Aidy'
      enabled={true}
      tone='friendly'
      toneOptions={toneOptions}
      greeting="Hi! I'm Aidy, your AI assistant. Ask me anything about the product and I'll answer from our help center."
      fallbackMessage="I couldn't find a confident answer for that in our help center. Let me connect you with a teammate who can help."
      handoffEnabled={true}
      guidanceCategories={guidanceCategories}
      guidanceEntries={guidanceEntries}
      collections={collections}
      uncategorisedArticleCount={3}
      suggestedQuestions={suggestedQuestions}
      mockReplies={mockReplies}
    />
  )
}

export default AiAgentApplication02Page
