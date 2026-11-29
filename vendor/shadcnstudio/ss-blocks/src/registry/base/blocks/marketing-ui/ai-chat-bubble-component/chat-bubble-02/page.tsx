import Chat from '@/components/shadcn-studio/blocks/chat-bubble-02/chat-bubble-02'

const faqItems = [
  {
    question: 'What types of licenses are available?',
    answer: 'We offer Single-domain, Multi-domain, and Enterprise licenses with one year of updates and support.'
  },
  {
    question: 'Can I transfer my license?',
    answer: 'License transfers are available on a case-by-case basis. Contact support for transfer requests.'
  },
  {
    question: 'How do license renewals work?',
    answer: 'Licenses can be renewed annually with a discount. Auto-renewal is available for convenience.'
  }
]

const ChatPage = () => {
  return <Chat faqItems={faqItems} />
}

export default ChatPage
