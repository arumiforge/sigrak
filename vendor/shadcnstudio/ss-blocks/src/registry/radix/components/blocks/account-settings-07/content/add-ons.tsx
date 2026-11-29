import Link from 'next/link'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Switch } from '@/components/ui/switch'
import { Badge } from '@/components/ui/badge'

import { Card, CardContent } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'

const AddOns = () => {
  return (
    <div className='grid grid-cols-1 gap-10 lg:grid-cols-3'>
      {/* Vertical Tabs List */}
      <div className='flex flex-col space-y-1'>
        <h3 className='font-semibold'>Add-Ons</h3>
        <p className='text-muted-foreground text-sm'>Manage your add-ons and subscription options.</p>
      </div>

      {/* Content */}
      <div className='space-y-6 lg:col-span-2'>
        <Card>
          <CardContent>
            <p className='mb-4 text-sm'>$10 / month per project</p>
            <div className='mb-1 flex items-center gap-2'>
              <h3 className='text-sm font-medium'>Speed Insights</h3>
              <Badge className='px-1.5 py-px'>Pro</Badge>
            </div>
            <p className='text-muted-foreground text-sm'>
              Detailed view of your website&apos;s performance metrics, facilitating informed decisions for its
              optimization
            </p>
          </CardContent>
          <CardContent>
            <Separator />
          </CardContent>
          <CardContent>
            <div className='flex items-center justify-between'>
              <div className='flex items-center space-x-2'>
                <Switch aria-label='Small switch' />
                <p className='text-sm'>Activate</p>
              </div>
              <Link href='#' className='text-primary group flex items-center gap-1 text-sm font-medium'>
                Learn more
                <IconPlaceholder
                  lucide='ArrowUpRightIcon'
                  tabler='IconArrowUpRight'
                  hugeicons='ArrowUpRight01Icon'
                  phosphor='ArrowUpRightIcon'
                  remixicon='RiArrowRightUpLine'
                  className='size-4 transition-transform duration-200 group-hover:translate-x-0.5'
                />
              </Link>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent>
            <p className='mb-4 text-sm'>$20 / month </p>
            <div className='mb-1 flex items-center gap-2'>
              <h3 className='text-sm font-medium'>Observability Plus</h3>
              <Badge className='px-1.5 py-px'>Pro</Badge>
            </div>
            <p className='text-muted-foreground text-sm'>
              Gain comprehensive visibility into your application&apos;s health and performance.
            </p>
          </CardContent>
          <CardContent>
            <Separator />
          </CardContent>
          <CardContent>
            <div className='flex items-center justify-between'>
              <div className='flex items-center space-x-2'>
                <Switch aria-label='Small switch' />
                <p className='text-sm'>Activate</p>
              </div>
              <Link href='#' className='text-primary group flex items-center gap-1 text-sm font-medium'>
                Learn more
                <IconPlaceholder
                  lucide='ArrowUpRightIcon'
                  tabler='IconArrowUpRight'
                  hugeicons='ArrowUpRight01Icon'
                  phosphor='ArrowUpRightIcon'
                  remixicon='RiArrowRightUpLine'
                  className='size-4 transition-transform duration-200 group-hover:translate-x-0.5'
                />
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default AddOns
