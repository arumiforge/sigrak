import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

import { cn } from '@/lib/utils'

const recentConversionsData = [
  {
    opportunity: 'Platform expansion',
    company: 'Anthropic',
    source: 'Inbound',
    value: '$186K',
    took: '32d',
    closed: '2 days ago',
    owner: 'Sarah Mitchell',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-2.png',
    fallback: 'SM'
  },
  {
    opportunity: 'Annual contract renewal',
    company: 'Northwind Traders',
    source: 'Referral',
    value: '$94K',
    took: '21d',
    closed: '4 days ago',
    owner: 'Robert Chen',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-3.png',
    fallback: 'RC'
  },
  {
    opportunity: 'Enterprise onboarding',
    company: 'Globex Corp',
    source: 'Outbound',
    value: '$142K',
    took: '48d',
    closed: '5 days ago',
    owner: 'Emily Wilson',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-4.png',
    fallback: 'EW'
  },
  {
    opportunity: 'Regional rollout',
    company: 'Initech',
    source: 'Event',
    value: '$76K',
    took: '39d',
    closed: '1 week ago',
    owner: 'David Garcia',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-5.png',
    fallback: 'DG'
  },
  {
    opportunity: 'Support tier upgrade',
    company: 'Umbrella Labs',
    source: 'Partner',
    value: '$58K',
    took: '27d',
    closed: '1 week ago',
    owner: 'Lisa Thompson',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-6.png',
    fallback: 'LT'
  },
  {
    opportunity: 'Multi-seat expansion',
    company: 'Hooli',
    source: 'Inbound',
    value: '$121K',
    took: '19d',
    closed: '2 weeks ago',
    owner: 'Michael Anderson',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-7.png',
    fallback: 'MA'
  }
]

const WidgetRecentConversions = ({ className }: { className?: string }) => {
  return (
    <Card className={cn('gap-4', className)}>
      <CardHeader className='flex items-start justify-between gap-4 border-b'>
        <div className='flex flex-col gap-1'>
          <CardDescription>Recent conversions</CardDescription>
          <CardTitle className='text-2xl leading-none font-semibold'>{recentConversionsData.length}</CardTitle>
          <p className='text-muted-foreground text-xs'>Deals won, most recent first</p>
        </div>
        <a href='#' className='text-muted-foreground flex items-center gap-1 text-sm whitespace-nowrap'>
          View all
          <IconPlaceholder
            lucide='ArrowRightIcon'
            tabler='IconArrowRight'
            hugeicons='ArrowRight02Icon'
            phosphor='ArrowRightIcon'
            remixicon='RiArrowRightLine'
            className='size-4'
          />
        </a>
      </CardHeader>
      <CardContent className='overflow-x-auto'>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Opportunity</TableHead>
              <TableHead>Company</TableHead>
              <TableHead>Source</TableHead>
              <TableHead className='text-right'>Value</TableHead>
              <TableHead className='text-right'>Took</TableHead>
              <TableHead>Closed</TableHead>
              <TableHead>Owner</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {recentConversionsData.map(row => (
              <TableRow key={row.opportunity}>
                <TableCell className='max-w-56 truncate font-medium'>{row.opportunity}</TableCell>
                <TableCell className='text-muted-foreground max-w-40 truncate'>{row.company}</TableCell>
                <TableCell>
                  <Badge variant='secondary'>{row.source}</Badge>
                </TableCell>
                <TableCell className='text-right tabular-nums'>{row.value}</TableCell>
                <TableCell className='text-muted-foreground text-right tabular-nums'>{row.took}</TableCell>
                <TableCell className='text-muted-foreground whitespace-nowrap'>{row.closed}</TableCell>
                <TableCell>
                  <div className='flex items-center gap-2'>
                    <Avatar className='size-6'>
                      <AvatarImage src={row.avatar} alt={row.owner} />
                      <AvatarFallback className='text-xs'>{row.fallback}</AvatarFallback>
                    </Avatar>
                    <span className='whitespace-nowrap'>{row.owner}</span>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}

export default WidgetRecentConversions
