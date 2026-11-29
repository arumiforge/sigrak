import Chat, { type ChatBubble05Data } from '@/components/shadcn-studio/blocks/chat-bubble-05/chat-bubble-05'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

const chatBubbleData: ChatBubble05Data = {
  brand: {
    name: 'Shadcn/Studio',
    logoUrl: 'https://cdn.shadcnstudio.com/ss-assets/logo/logo-square.png',
    initials: 'SS'
  },
  greeting: {
    headline: 'Hi there! 👋',
    subtitle: 'AI chat powered by our team — how can we help you?'
  },
  teamIntro: 'We’re here to help — ask us anything and we’ll get back to you shortly.',
  conversationButton: {
    title: 'Send us a message',
    subtitle: 'Typically replies in a few minutes'
  },
  searchPlaceholder: 'Search for help',
  supportEmail: 'support@shadcnstudio.com',
  links: [
    { id: 'link-1', label: 'Getting started' },
    { id: 'link-2', label: 'Documentation' },
    { id: 'link-3', label: 'Community' },
    { id: 'link-4', label: 'Roadmap' }
  ],
  spaces: [
    {
      id: 'home',
      label: 'Home',
      icon: (
        <IconPlaceholder
          lucide='HomeIcon'
          tabler='IconHome'
          hugeicons='Home03Icon'
          phosphor='HouseIcon'
          remixicon='RiHome4Line'
          className='size-5'
        />
      )
    },
    {
      id: 'messages',
      label: 'Messages',
      icon: (
        <IconPlaceholder
          lucide='MessageCircleMoreIcon'
          tabler='IconMessageDots'
          hugeicons='BubbleChatIcon'
          phosphor='ChatCircleDotsIcon'
          remixicon='RiMessage2Line'
          className='size-5'
        />
      )
    },
    {
      id: 'help',
      label: 'Help',
      icon: (
        <IconPlaceholder
          lucide='HelpCircleIcon'
          tabler='IconHelp'
          hugeicons='HelpCircleIcon'
          phosphor='QuestionIcon'
          remixicon='RiQuestionLine'
          className='size-5'
        />
      )
    }
  ],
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

const ChatBubble05Page = () => {
  return <Chat data={chatBubbleData} />
}

export default ChatBubble05Page
