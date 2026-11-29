import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import SocialProof from '@/components/shadcn-studio/blocks/social-proof-08/social-proof-08'

const features = [
  {
    icon: (
      <IconPlaceholder
        lucide='LockIcon'
        tabler='IconLock'
        hugeicons='SquareLock02Icon'
        phosphor='LockIcon'
        remixicon='RiLockLine'
      />
    ),
    value: '$56 billion',
    description: '24 trading volume'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='CheckSquareIcon'
        tabler='IconCheckbox'
        hugeicons='CheckmarkSquare04Icon'
        phosphor='CheckSquareIcon'
        remixicon='RiCheckboxLine'
      />
    ),
    value: '600+',
    description: 'Cryptocurrencies listed on our platform'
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
    value: '1,200+',
    description: 'Daily active users'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='StarIcon'
        tabler='IconStar'
        hugeicons='StarIcon'
        phosphor='StarIcon'
        remixicon='RiStarLine'
      />
    ),
    value: '90%',
    description: 'Customer satisfaction rating'
  }
]

const SocialProofPage = () => {
  return <SocialProof features={features} />
}

export default SocialProofPage
