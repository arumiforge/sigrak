import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Card, CardContent, CardDescription, CardTitle } from '@/components/ui/card'

import { cn } from '@/lib/utils'

type DesignTools = {
  name: string
  description: string
  image: string
  classNames: string
  toolLink: string
}[]

const AppIntegration = ({ designTools }: { designTools: DesignTools }) => {
  return (
    <section className='bg-muted py-8 sm:py-16 lg:py-24'>
      <div className='mx-auto max-w-7xl px-4 sm:px-6 lg:px-8'>
        {/* Header */}
        <div className='mb-12 space-y-4 text-center sm:mb-16 lg:mb-24'>
          <h2 className='text-2xl font-semibold md:text-3xl lg:text-4xl'>Designer&apos;s App Integration</h2>
          <p className='text-muted-foreground text-xl'>Perfect for designer - all in one integration tool</p>
        </div>

        {/* Apps */}
        <div className='grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3'>
          {designTools.map((tool, index) => (
            <a href={tool.toolLink} key={index}>
              <Card className='group relative overflow-hidden shadow-none ring-0'>
                <div className={cn('absolute top-1 left-0 size-20 rounded-full blur-3xl', tool.classNames)} />
                <CardContent className='flex flex-col gap-6'>
                  <img src={tool.image} alt={tool.name} className='h-14 w-16 object-contain' />
                  <div className='flex items-center gap-3.5'>
                    <CardTitle className='text-2xl font-semibold'>{tool.name}</CardTitle>
                    <IconPlaceholder
                      lucide='CircleArrowRightIcon'
                      tabler='IconCircleArrowRight'
                      hugeicons='CircleArrowRight02Icon'
                      phosphor='ArrowCircleRightIcon'
                      remixicon='RiArrowRightCircleLine'
                      className='size-6 transition-all duration-300 group-hover:-rotate-45'
                    />
                  </div>
                  <CardDescription className='text-base'>{tool.description}</CardDescription>
                </CardContent>
              </Card>
            </a>
          ))}
        </div>
      </div>
    </section>
  )
}

export default AppIntegration
