import Chat, { type ChatBubble04Data } from '@/components/shadcn-studio/blocks/chat-bubble-04/chat-bubble-04'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

const chatBubbleData: ChatBubble04Data = {
  home: {
    defaultFeatureId: 'smart-insights',
    features: [
      {
        id: 'smart-insights',
        title: 'Smart Insights',
        description: 'Fast, context-aware explanations and insights.',
        icon: (
          <IconPlaceholder
            lucide='ZapIcon'
            tabler='IconBolt'
            hugeicons='ZapIcon'
            phosphor='LightningIcon'
            remixicon='RiFlashlightLine'
            className='size-4'
          />
        )
      },
      {
        id: 'learn-grow',
        title: 'Learn & Grow',
        description: 'A simple study companion for smarter learning.',
        icon: (
          <IconPlaceholder
            lucide='LeafIcon'
            tabler='IconLeaf'
            hugeicons='Leaf01Icon'
            phosphor='LeafIcon'
            remixicon='RiLeafLine'
            className='size-4'
          />
        )
      },
      {
        id: 'workflow-manager',
        title: 'Task Manager',
        description: 'Effortlessly manage your tasks, goals, and daily progress.',
        icon: (
          <IconPlaceholder
            lucide='LinkIcon'
            tabler='IconLink'
            hugeicons='Link01Icon'
            phosphor='LinkIcon'
            remixicon='RiLinksLine'
            className='size-4'
          />
        )
      },
      {
        id: 'productivity-pro',
        title: 'Productivity Pro',
        description: 'Manage tasks, reminders, and goals with ease.',
        icon: (
          <IconPlaceholder
            lucide='ClockIcon'
            tabler='IconClock'
            hugeicons='Clock01Icon'
            phosphor='ClockIcon'
            remixicon='RiTimeLine'
            className='size-4'
          />
        )
      }
    ]
  },
  conversation: {
    agent: {
      name: 'John doe',
      avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-17.png',
      fallback: 'JD',
      assistantAvatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-17.png',
      assistantFallback: 'AI'
    },
    messages: [
      {
        id: 'welcome',
        sender: 'assistant',
        text: "👋 Hello! I'm your virtual assistant here to make things easier and faster for you. You can ask me questions, get help with tasks, or just explore ideas together. What would you like to start with?"
      },
      {
        id: 'user-pricing',
        sender: 'user',
        text: "Hi! I'm looking for some info about your pricing plans.",
        status: 'Read'
      },
      {
        id: 'assistant-pricing',
        sender: 'assistant',
        text: 'Sure! We have three main plans depending on your needs — basic, professional, and enterprise. Would you like me to walk you through the differences?'
      }
    ],
    composer: {
      placeholder: 'Send Message'
    }
  }
}

const ChatPage = () => {
  return <Chat data={chatBubbleData} />
}

export default ChatPage
