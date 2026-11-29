import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { Progress } from '@/components/ui/progress'

const listItems = ['Share', 'Update', 'Refresh']

const StatisticsOrdersProgressCard = ({ className }: { className?: string }) => {
  return (
    <Card className={className}>
      <CardHeader className='flex w-full items-center justify-between'>
        <span className='text-xl font-medium'>Statistics</span>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                variant='ghost'
                size='icon'
                className='text-muted-foreground hover:text-muted-foreground size-6 rounded-full'
              />
            }
          >
            <IconPlaceholder
              lucide='EllipsisVerticalIcon'
              tabler='IconDotsVertical'
              hugeicons='EllipsisVertical'
              phosphor='DotsThreeVerticalIcon'
              remixicon='RiMore2Line'
            />
            <span className='sr-only'>Edit menu</span>
          </DropdownMenuTrigger>
          <DropdownMenuContent align='start'>
            <DropdownMenuGroup>
              {listItems.map((item, index) => (
                <DropdownMenuItem key={index}>{item}</DropdownMenuItem>
              ))}
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </CardHeader>
      <CardContent className='flex flex-col gap-4'>
        <div className='flex flex-col gap-3'>
          <div className='flex items-center justify-between'>
            <span className='text-base font-semibold'>Order placed</span>
            <Badge className='bg-primary/10 text-primary rounded-sm'>+11</Badge>
          </div>
          <div className='flex flex-col gap-2'>
            <div className='text-muted-foreground flex items-center justify-between'>
              <span>12 New orders</span>
              <span>85%</span>
            </div>
            <Progress value={85} className='*:data-[slot=progress-track]:h-1.5' />
          </div>
        </div>
        <div className='flex flex-col gap-3'>
          <div className='flex items-center justify-between'>
            <span className='text-base font-semibold'>Order Delivered</span>
            <Badge className='bg-primary/10 text-primary rounded-sm'>-4</Badge>
          </div>
          <div className='flex flex-col gap-2'>
            <div className='text-muted-foreground flex items-center justify-between'>
              <span>8 New orders</span>
              <span>85%</span>
            </div>
            <Progress value={85} className='*:data-[slot=progress-track]:h-1.5' />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export default StatisticsOrdersProgressCard
