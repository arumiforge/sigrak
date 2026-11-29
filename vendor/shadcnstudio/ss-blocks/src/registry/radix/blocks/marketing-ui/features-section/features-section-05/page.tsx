import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import Features from '@/components/shadcn-studio/blocks/features-section-05/features-section-05'

const faqItems = [
  {
    icon: (
      <IconPlaceholder
        lucide='CreditCardIcon'
        tabler='IconCreditCard'
        hugeicons='CreditCardIcon'
        phosphor='CreditCardIcon'
        remixicon='RiBankCardLine'
      />
    ),
    title: 'Easy Payment',
    description: '75% of users prefer diverse payment options, enhancing convenience and increasing transactions.'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='ShieldBanIcon'
        tabler='IconShieldOff'
        hugeicons='ShieldBanIcon'
        phosphor='ShieldSlashIcon'
        remixicon='RiShieldLine'
      />
    ),
    title: 'Safe Transaction',
    description: '90% of customers prioritise security, and robust measures build trust and confidence in the platform.'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='Clock8Icon'
        tabler='IconClockHour8'
        hugeicons='Clock8'
        phosphor='ClockIcon'
        remixicon='RiTimeLine'
      />
    ),
    title: 'Fast Customer Service',
    description: '80% users highly value quick responses, improving user experience  long-term customer.'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='CircleDollarSignIcon'
        tabler='IconCoin'
        hugeicons='DollarCircleIcon'
        phosphor='CurrencyCircleDollar'
        remixicon='RiMoneyDollarCircleLine'
      />
    ),
    title: 'Quick Transaction',
    description: 'Transactions are 30% faster than industry standards, boosting user satisfaction and repeat usage.'
  }
]

const FeaturesPage = () => {
  return <Features featuresList={faqItems} />
}

export default FeaturesPage
