import { Card, CardContent } from '@/components/ui/card'
import { MotionPreset } from '@/components/ui/motion-preset'

import UserAnalytics from '@/components/shadcn-studio/blocks/bento-grid-19/user-analytics'
import ProductMetrics from '@/components/shadcn-studio/blocks/bento-grid-19/product-metrics'
import CheckOrdersStatus from '@/components/shadcn-studio/blocks/bento-grid-19/check-orders-status'
import EnterpriseCollaboration from '@/components/shadcn-studio/blocks/bento-grid-19/enterprise-collaboration'
import StayInformed from '@/components/shadcn-studio/blocks/bento-grid-19/stay-informed'
import TurnViewersToOrders from '@/components/shadcn-studio/blocks/bento-grid-19/turn-viewers-to-orders'
import ProductManagement from '@/components/shadcn-studio/blocks/bento-grid-19/product-management'

const BentoGrid = () => {
  return (
    <section className='bg-muted py-8 sm:py-16 lg:py-24'>
      <div className='mx-auto grid max-w-7xl gap-6 px-4 sm:px-6 md:grid-cols-2 lg:grid-cols-3 lg:px-8'>
        <div className='grid grid-rows-2 gap-6'>
          <MotionPreset fade blur slide={{ direction: 'down', offset: 75 }} transition={{ duration: 0.5 }}>
            <Card className='h-full pt-0 shadow-none ring-0'>
              <UserAnalytics />
              <CardContent className='space-y-2'>
                <h3 className='text-2xl font-semibold'>User analytics</h3>
                <p className='text-muted-foreground text-sm'>
                  Monitor new and returning users effortlessly, gaining complete visibility into who engages with
                  product.
                </p>
              </CardContent>
            </Card>
          </MotionPreset>

          <MotionPreset fade blur slide={{ direction: 'down', offset: 75 }} delay={0.15} transition={{ duration: 0.5 }}>
            <Card className='h-full pt-0 shadow-none ring-0'>
              <ProductMetrics />
              <CardContent className='space-y-2'>
                <h3 className='text-2xl font-semibold'>Product Metrics</h3>
                <p className='text-muted-foreground text-sm'>
                  Visualize key product metrics to making it easy to track growth, performance, and trends.
                </p>
              </CardContent>
            </Card>
          </MotionPreset>
        </div>

        <div className='grid grid-rows-3 gap-6'>
          <MotionPreset fade blur slide={{ direction: 'down', offset: 75 }} delay={0.3} transition={{ duration: 0.5 }}>
            <Card className='h-full shadow-none ring-0'>
              <CheckOrdersStatus />
              <CardContent className='space-y-2'>
                <h3 className='text-2xl font-semibold'>Check orders status</h3>
                <p className='text-muted-foreground text-sm'>
                  Consistent UI, powered by a shared framework. From buttons to layouts — everything aligns.
                </p>
              </CardContent>
            </Card>
          </MotionPreset>

          <MotionPreset fade blur slide={{ direction: 'down', offset: 75 }} delay={0.45} transition={{ duration: 0.5 }}>
            <Card className='h-full gap-0 pt-0 shadow-none ring-0'>
              <EnterpriseCollaboration />
              <CardContent className='space-y-2'>
                <h3 className='text-2xl font-semibold'>Enterprise collaboration</h3>
                <p className='text-muted-foreground text-sm'>
                  collaborate with leading companies, expand network by gaining insights from top-performing teams.
                </p>
              </CardContent>
            </Card>
          </MotionPreset>

          <MotionPreset fade blur slide={{ direction: 'down', offset: 75 }} delay={0.6} transition={{ duration: 0.5 }}>
            <Card className='h-full pt-0 shadow-none ring-0'>
              <StayInformed />
              <CardContent className='space-y-2'>
                <h3 className='text-2xl font-semibold'>Stay informed</h3>
                <p className='text-muted-foreground text-sm'>
                  Receive all updates related to your products and users in one place so you never miss any information.
                </p>
              </CardContent>
            </Card>
          </MotionPreset>
        </div>

        <div className='grid gap-6 max-md:grid-rows-2 md:max-lg:col-span-2 md:max-lg:grid-cols-2 lg:grid-rows-2'>
          <MotionPreset fade blur slide={{ direction: 'down', offset: 75 }} delay={0.75} transition={{ duration: 0.5 }}>
            <Card className='h-full pt-0 shadow-none ring-0'>
              <TurnViewersToOrders />
              <CardContent className='space-y-2'>
                <h3 className='text-2xl font-semibold'>Turn viewers to orders</h3>
                <p className='text-muted-foreground text-sm'>
                  Have a clear accounts of product reach and orders with options to check viewers and orders.
                </p>
              </CardContent>
            </Card>
          </MotionPreset>

          <MotionPreset fade blur slide={{ direction: 'down', offset: 75 }} delay={0.9} transition={{ duration: 0.5 }}>
            <Card className='h-full pt-0 shadow-none ring-0'>
              <ProductManagement />
              <CardContent className='space-y-2'>
                <h3 className='text-2xl font-semibold'>Simplify your product management and scale it with ease</h3>
                <p className='text-muted-foreground text-sm'>
                  Track users, monitor performance, and manage updates without complexity. Our platform keeps everything
                  organized so your product grows faster, smarter, and with less effort.
                </p>
              </CardContent>
            </Card>
          </MotionPreset>
        </div>
      </div>
    </section>
  )
}

export default BentoGrid
