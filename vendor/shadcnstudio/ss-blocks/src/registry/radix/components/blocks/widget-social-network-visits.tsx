import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'

const listItems = ['Share', 'Update', 'Refresh']

type Props = {
  title: string
  visits: string
  trend: 'up' | 'down'
  percentage: number
  comparisonText: string
  visitData: {
    img: string
    platform: string
    socialNetworkType: string
    numberOfVisits: string
    growthPercentage: number
  }[]
  className?: string
}

const SocialNetworkVisitsCard = ({ title, visits, trend, percentage, comparisonText, visitData, className }: Props) => {
  return (
    <Card className={className}>
      <CardContent className='space-y-6'>
        <div className='flex items-center justify-between'>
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
        </div>
        <div className='flex flex-col gap-1'>
          <div className='flex items-center gap-2'>
            <span className='text-2xl font-semibold'>{visits}</span>
            <span className='flex items-center gap-1'>
              {trend === 'up' ? (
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
                  lucide='ChevronUpIcon'
                  tabler='IconChevronUp'
                  hugeicons='ArrowUp01Icon'
                  phosphor='CaretUpIcon'
                  remixicon='RiArrowUpSLine'
                  className='size-4'
                />
              )}
              <span className='text-sm'>{percentage}%</span>
            </span>
          </div>
          <span className='text-muted-foreground text-sm'>{comparisonText}</span>
        </div>
      </CardContent>
      <CardContent className='flex flex-1 flex-col gap-4'>
        {visitData.map((visit, index) => (
          <div key={index} className='flex flex-1 items-center justify-between gap-2'>
            <div className='flex items-center justify-between gap-2'>
              <img src={visit.img} alt={visit.platform} className='size-10.5' />
              <div className='flex flex-col gap-0.5'>
                <span className='text-base font-medium'>{visit.platform}</span>
                <span className='text-muted-foreground text-sm'>{visit.socialNetworkType}</span>
              </div>
            </div>
            <div className='flex items-center justify-between gap-2 text-sm'>
              <span className='text-sm font-medium'>{visit.numberOfVisits}</span>
              <Badge className='bg-primary/10 text-primary h-6 px-3 py-1'>
                {visit.growthPercentage > 0 ? '+' : ''}
                {visit.growthPercentage}%
              </Badge>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}

export default SocialNetworkVisitsCard
