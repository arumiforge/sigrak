import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardTitle } from '@/components/ui/card'

import { cn } from '@/lib/utils'

type PartnerApp = {
  name: string
  description: string
  image: string
  bgColor: string
  link: string
}[]

const AppIntegration = ({ partnerApps }: { partnerApps: PartnerApp }) => {
  return (
    <section className='py-8 sm:py-16 lg:py-24'>
      <div className='mx-auto max-w-7xl px-4 sm:px-6 lg:px-8'>
        {/* Header */}
        <div className='mb-12 space-y-4 text-center sm:mb-16 lg:mb-24'>
          <p className='text-primary text-sm font-medium uppercase'>App Integration</p>
          <h2 className='text-2xl font-semibold md:text-3xl lg:text-4xl'>Browse our partner apps</h2>
          <p className='text-muted-foreground text-xl'>
            Explore integrated apps that enhance productivity, streamline workflows, and simplify collaboration
            effortlessly.
          </p>
          <Button size='lg'>Browse All Apps</Button>
        </div>

        {/* Apps */}
        <div className='grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4'>
          {partnerApps.map((app, index) => (
            <Card key={index} className='group hover:bg-muted shadow-none ring-0 transition-colors'>
              <CardContent className='flex flex-col gap-4'>
                <Avatar className={cn('size-12 rounded-lg after:border-0', app.bgColor)}>
                  <AvatarImage src={app.image} alt={app.name} className='rounded-lg object-contain p-2' />
                  <AvatarFallback className={cn('rounded-lg', app.bgColor)}>{app.name.slice(0, 2)}</AvatarFallback>
                </Avatar>
                <div>
                  <CardTitle className='mb-4 text-2xl font-medium'>{app.name}</CardTitle>
                  <CardDescription className='text-xl'>{app.description}</CardDescription>
                </div>
                <Button
                  variant='outline'
                  size='xs'
                  className='w-fit gap-1.5'
                  render={<a href={app.link} />}
                  nativeButton={false}
                >
                  Connect
                  <IconPlaceholder
                    lucide='ChevronRightIcon'
                    tabler='IconChevronRight'
                    hugeicons='ArrowRight01Icon'
                    phosphor='CaretRightIcon'
                    remixicon='RiArrowRightSLine'
                    className='transition-transform group-hover:translate-x-1'
                  />
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}

export default AppIntegration
