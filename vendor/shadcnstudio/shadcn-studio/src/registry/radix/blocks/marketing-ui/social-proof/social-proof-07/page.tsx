import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import SocialProof from '@/registry/radix/components/blocks/social-proof-07/social-proof-07'

const metricsData = [
  {
    icon: (
      <IconPlaceholder
        lucide='BookOpenIcon'
        tabler='IconBook'
        hugeicons='BookOpen01Icon'
        phosphor='BookOpenIcon'
        remixicon='RiBookOpenLine'
      />
    ),
    value: '110+',
    label: 'Blocks'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='FoldersIcon'
        tabler='IconFolders'
        hugeicons='FoldersIcon'
        phosphor='FoldersIcon'
        remixicon='RiFoldersLine'
      />
    ),
    value: '29',
    label: 'Template'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='UsersIcon'
        tabler='IconUsers'
        hugeicons='UserMultiple03Icon'
        phosphor='UsersIcon'
        remixicon='RiGroupLine'
      />
    ),
    value: '3400',
    label: 'Customers'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='TicketIcon'
        tabler='IconTicket'
        hugeicons='Ticket01Icon'
        phosphor='TicketIcon'
        remixicon='RiCoupon2Line'
      />
    ),
    value: '2844+',
    label: 'Support Ticket'
  }
]

const SocialProofPage = () => {
  return <SocialProof metrics={metricsData} />
}

export default SocialProofPage
