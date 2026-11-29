import type { ReactElement } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { Separator } from '@/components/ui/separator'

import { cn } from '@/lib/utils'

const listItems = ['Share', 'Update', 'Refresh']

type SocialStat = { icon: ReactElement; value: string; label: string }

type PageStat = { label: string; value: string; trend: 'up' | 'down'; changePercentage: string; comparison: string }

type Props = {
  title: string
  socialStats: SocialStat[]
  engagementStats: PageStat[]
  followerStats: PageStat[]
  className?: string
}

const StatPairRow = ({ stats }: { stats: PageStat[] }) => (
  <CardContent className='flex gap-4'>
    {stats.map((stat, index) => (
      <div key={stat.label} className='flex flex-1 items-center gap-4'>
        {index > 0 && <Separator orientation='vertical' className='self-stretch' />}
        <div className='flex flex-1 flex-col items-center gap-1'>
          <span className='text-muted-foreground text-sm'>{stat.label}</span>
          <span className='text-2xl font-semibold'>{stat.value}</span>
          <div className='flex items-center gap-1 text-sm'>
            <span
              className={cn(
                'flex items-center',
                stat.trend === 'up' ? 'text-green-600 dark:text-green-400' : 'text-destructive'
              )}
            >
              {stat.trend === 'up' ? (
                <IconPlaceholder
                  lucide='ChevronUpIcon'
                  tabler='IconChevronUp'
                  hugeicons='ArrowUp01Icon'
                  phosphor='CaretUpIcon'
                  remixicon='RiArrowUpSLine'
                  className='size-4'
                />
              ) : (
                <IconPlaceholder
                  lucide='ChevronDownIcon'
                  tabler='IconChevronDown'
                  hugeicons='ArrowDown01Icon'
                  phosphor='CaretDownIcon'
                  remixicon='RiArrowDownSLine'
                  className='size-4'
                />
              )}
              {stat.changePercentage}
            </span>
            <span className='text-muted-foreground'>{stat.comparison}</span>
          </div>
        </div>
      </div>
    ))}
  </CardContent>
)

const SocialMediaOverviewCard = ({ title, socialStats, engagementStats, followerStats, className }: Props) => {
  return (
    <Card className={className}>
      <CardHeader className='flex items-start justify-between'>
        <span className='text-lg font-semibold'>{title}</span>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant='ghost' size='icon' className='text-muted-foreground size-6 rounded-full'>
              <IconPlaceholder
                lucide='EllipsisVerticalIcon'
                tabler='IconDotsVertical'
                hugeicons='EllipsisVertical'
                phosphor='DotsThreeVerticalIcon'
                remixicon='RiMore2Line'
              />
              <span className='sr-only'>Menu</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align='end'>
            <DropdownMenuGroup>
              {listItems.map((item, index) => (
                <DropdownMenuItem key={index}>{item}</DropdownMenuItem>
              ))}
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </CardHeader>
      <CardContent className='flex flex-1 flex-col gap-4'>
        <span className='text-muted-foreground text-sm font-medium'>Followers Stats</span>
        <div className='grid grid-cols-3 gap-x-4 gap-y-6'>
          {socialStats.map((stat, index) => (
            <div key={index} className='flex flex-col items-center gap-2'>
              <div className='bg-primary/10 text-primary flex size-12 items-center justify-center rounded-lg [&>svg]:size-7'>
                {stat.icon}
              </div>
              <p className='flex flex-col text-center'>
                <span className='text-base font-semibold'>{stat.value}</span>
                <span className='text-muted-foreground text-xs'>{stat.label}</span>
              </p>
            </div>
          ))}
        </div>
      </CardContent>

      <Separator />
      <StatPairRow stats={engagementStats} />

      <Separator />
      <StatPairRow stats={followerStats} />
    </Card>
  )
}

export default SocialMediaOverviewCard
