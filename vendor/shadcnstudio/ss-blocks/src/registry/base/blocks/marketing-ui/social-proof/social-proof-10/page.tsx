import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import SocialProof from '@/components/shadcn-studio/blocks/social-proof-10/social-proof-10'

const socialProofs = [
  {
    id: 1,
    icon: (
      <IconPlaceholder
        lucide='BotMessageSquareIcon'
        tabler='IconMessage'
        hugeicons='BotMessageSquare'
        phosphor='ChatDotsIcon'
        remixicon='RiChatSmileLine'
        className='size-7'
      />
    ),
    title: 'Conversations',
    value: '50K+'
  },
  {
    id: 2,
    icon: (
      <IconPlaceholder
        lucide='LanguagesIcon'
        tabler='IconLanguage'
        hugeicons='LanguageCircleIcon'
        phosphor='TranslateIcon'
        remixicon='RiTranslate2'
        className='size-7'
      />
    ),
    title: 'Languages',
    value: '10+'
  },
  {
    id: 3,
    icon: (
      <IconPlaceholder
        lucide='TicketIcon'
        tabler='IconTicket'
        hugeicons='Ticket01Icon'
        phosphor='TicketIcon'
        remixicon='RiCoupon2Line'
        className='size-7'
      />
    ),
    title: 'Support Tickets',
    value: '2844+'
  },
  {
    id: 4,
    icon: (
      <IconPlaceholder
        lucide='LightbulbIcon'
        tabler='IconBulb'
        hugeicons='BulbIcon'
        phosphor='LightbulbIcon'
        remixicon='RiLightbulbLine'
        className='size-7'
      />
    ),
    title: 'Availability',
    value: '24/7'
  }
]

const SocialProofPage = () => {
  return <SocialProof socialProofs={socialProofs} />
}

export default SocialProofPage
