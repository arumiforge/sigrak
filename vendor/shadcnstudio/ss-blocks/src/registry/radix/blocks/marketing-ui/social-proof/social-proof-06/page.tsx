import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import SocialProof from '@/components/shadcn-studio/blocks/social-proof-06/social-proof-06'

import type { MetricCard } from '@/components/shadcn-studio/blocks/social-proof-06/social-proof-06'

const metricsData: MetricCard[] = [
  {
    title: 'Monthly inquiry',
    value: '589',
    change: '0.4',
    trend: 'down',
    description: 'less than past month',
    icon: (
      <IconPlaceholder
        lucide='CalendarDaysIcon'
        tabler='IconCalendarWeek'
        hugeicons='Calendar03Icon'
        phosphor='CalendarDotsIcon'
        remixicon='RiCalendar2Line'
        className='size-5'
      />
    ),
    classNames: 'bg-primary/20 text-primary'
  },
  {
    title: 'Followers (Last 30 days)',
    value: '14.2k',
    change: '6%',
    trend: 'up',
    description: 'less than past month',
    icon: (
      <IconPlaceholder
        lucide='UsersIcon'
        tabler='IconUsers'
        hugeicons='UserMultiple03Icon'
        phosphor='UsersIcon'
        remixicon='RiGroupLine'
        className='size-5'
      />
    ),
    classNames: 'bg-destructive/10 text-destructive'
  },
  {
    title: 'Following (last 30 days)',
    value: '26',
    change: '2%',
    trend: 'up',
    description: 'less than past month',
    icon: (
      <IconPlaceholder
        lucide='UserPlusIcon'
        tabler='IconUserPlus'
        hugeicons='UserAdd02Icon'
        phosphor='UserPlusIcon'
        remixicon='RiUserAddLine'
        className='size-5'
      />
    ),
    classNames: 'bg-green-600/10 text-green-600 dark:bg-green-400/10 dark:text-green-400'
  },
  {
    title: 'Total Likes',
    value: '895k',
    change: '8%',
    trend: 'up',
    description: 'less than past month',
    icon: (
      <IconPlaceholder
        lucide='HeartIcon'
        tabler='IconHeart'
        hugeicons='FavouriteIcon'
        phosphor='HeartIcon'
        remixicon='RiHeartLine'
        className='size-5'
      />
    ),
    classNames: 'bg-destructive/20 text-destructive'
  },
  {
    title: 'Total Comments',
    value: '16.8k',
    change: '0.8',
    trend: 'down',
    description: 'less than past month',
    icon: (
      <IconPlaceholder
        lucide='MessageCircleMoreIcon'
        tabler='IconMessageDots'
        hugeicons='BubbleChatIcon'
        phosphor='ChatCircleDotsIcon'
        remixicon='RiMessage2Line'
        className='size-5'
      />
    ),
    classNames: 'bg-muted text-muted-foreground'
  },
  {
    title: 'Profile views',
    value: '200k',
    change: '0.6',
    trend: 'down',
    description: 'less than past month',
    icon: (
      <IconPlaceholder
        lucide='EyeIcon'
        tabler='IconEye'
        hugeicons='ViewIcon'
        phosphor='EyeIcon'
        remixicon='RiEyeLine'
        className='size-5'
      />
    ),
    classNames: 'bg-sky-600/10 text-sky-600 dark:bg-sky-400/10 dark:text-sky-400'
  }
]

const SocialProofPage = () => {
  return <SocialProof metrics={metricsData} />
}

export default SocialProofPage
