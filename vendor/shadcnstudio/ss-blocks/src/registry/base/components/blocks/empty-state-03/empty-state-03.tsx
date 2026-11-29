import Link from 'next/link'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { CircularProgress } from '@/components/ui/circular-progress'

const Metrics = [
  { label: '0/10GB', desc: 'Storage used' },
  { label: '0/50', desc: 'Members' },
  { label: '0/100K', desc: 'API requests' }
]

function EmptyState() {
  return (
    <Card className='w-full max-w-lg overflow-hidden pb-0'>
      <CardHeader className='gap-0'>
        <CardTitle>Capacity</CardTitle>
        <CardDescription>No activity measured yet.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className='grid gap-6'>
          <div className='flex items-center justify-between'>
            {Metrics.map(metrics => (
              <div key={metrics.desc} className='flex flex-col items-center'>
                <CircularProgress
                  value={0}
                  size={52}
                  strokeWidth={5}
                  showLabel
                  labelClassName='text-xs'
                  className='stroke-border mx-auto'
                />
                <p className='mt-2 text-sm font-medium'>{metrics.label}</p>
                <p className='text-muted-foreground text-sm'>{metrics.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
      <Card className='bg-muted rounded-none border-t ring-0'>
        <CardContent>
          <p className='text-sm font-medium'>Usage updated hourly</p>
          <p className='text-muted-foreground text-sm'>
            Monthly usage resets in 4 days. {''}
            <Link href='#' className='text-primary inline-flex items-center gap-1'>
              Manage plan{' '}
              <IconPlaceholder
                lucide='ArrowUpRightIcon'
                tabler='IconArrowUpRight'
                hugeicons='ArrowUpRight01Icon'
                phosphor='ArrowUpRightIcon'
                remixicon='RiArrowRightUpLine'
                className='size-4'
              />
            </Link>
          </p>
        </CardContent>
      </Card>
    </Card>
  )
}

export default EmptyState
