import Chat, { type ChatBubble03Data } from '@/components/shadcn-studio/blocks/chat-bubble-03/chat-bubble-03'

const chatBubbleData: ChatBubble03Data = {
  home: {
    social: {
      links: [
        {
          name: 'Facebook',
          image: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/facebook-icon.png'
        },
        {
          name: 'GitHub',
          image: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/github-icon.png',
          invertOnDark: true
        },
        {
          name: 'Instagram',
          image: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/instagram-icon.png'
        },
        {
          name: 'LinkedIn',
          image: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/linkdin-icon.png'
        }
      ]
    }
  },
  conversation: {
    agent: {
      name: 'Olivia Benson',
      role: 'AI Agent',
      senderName: 'Olivia from Shadcn/Studio',
      avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-3.png',
      fallback: 'OB',
      online: true
    },
    messages: [
      {
        id: 'welcome',
        sender: 'assistant',
        text: "👋 Hello! I'm your virtual assistant here to make things easier and faster for you. You can ask me questions, get help with tasks, or just explore ideas together. What would you like to start with?",
        showSender: true
      }
    ],
    suggestedReplies: [
      {
        id: 'reply-1',
        text: 'What is Shadcn/Studio ?'
      },
      {
        id: 'reply-2',
        text: 'How to use this Shadcn/Studio MCP ?'
      },
      {
        id: 'reply-3',
        text: 'Is there a free plan?'
      },
      {
        id: 'reply-4',
        text: 'AI Features?'
      }
    ],
    terms: {
      enabled: true,
      prefix: 'I agree to all Term and',
      privacyPolicyLabel: 'privacy policy',
      privacyPolicyUrl: '#'
    },
    composer: {
      placeholder: 'Send Message'
    }
  }
}

const ChatPage = () => {
  return <Chat data={chatBubbleData} />
}

export default ChatPage
