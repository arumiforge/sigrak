// Component Imports
import { MotionPreset } from '@/components/ui/motion-preset'
import HoverViewCursor from './hover-view-cursor'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

export type ServiceItem = {
  id: number
  title: string
  description: string
  image: string
}

const Blog = ({ services }: { services: ServiceItem[] }) => {
  return (
    <section id='services' className='py-8 sm:py-16 lg:py-24'>
      <div className='mx-auto max-w-7xl space-y-16 px-4 py-8 sm:px-6 lg:px-8'>
        <MotionPreset fade slide={{ direction: 'down', offset: 50 }} transition={{ duration: 0.45 }}>
          <div className='flex flex-col items-center gap-4 text-center'>
            <span className='text-muted-foreground inline-flex w-fit shrink-0 items-center justify-center gap-2 text-base whitespace-nowrap uppercase'>
              <span className='bg-primary size-4 rounded-full' aria-hidden='true' />
              services
            </span>
            <h2 className='text-2xl font-semibold md:text-3xl lg:text-4xl'>Trusted Dermatology, Visible Results</h2>
            <p className='text-muted-foreground max-w-2xl text-lg'>
              PureSkin combines expert consultation, advanced treatments, and personalized care for healthier, clearer
              skin.
            </p>
          </div>
        </MotionPreset>

        <MotionPreset fade slide={{ direction: 'down', offset: 50 }} transition={{ duration: 0.45 }} delay={0.2}>
          <HoverViewCursor label='View' className='overflow-visible'>
            {services.map(service => (
              <a href='#' key={service.id} className='group block border-b py-8'>
                <div className='flex items-center gap-4 transition-transform duration-300 group-hover:translate-x-4 max-sm:flex-col max-sm:items-start sm:gap-6'>
                  <img src={service.image} alt={service.title} className='h-23 w-33 shrink-0 rounded-xl object-cover' />
                  <div className='flex flex-1 items-center justify-between'>
                    <div>
                      <h3 className='text-foreground group-hover:text-primary text-lg font-semibold sm:text-2xl'>
                        {service.title}
                      </h3>
                      <p className='text-muted-foreground group-hover:text-primary text-base'>{service.description}</p>
                    </div>
                    <IconPlaceholder
                      lucide='ArrowRightIcon'
                      tabler='IconArrowRight'
                      hugeicons='ArrowRight02Icon'
                      phosphor='ArrowRightIcon'
                      remixicon='RiArrowRightLine'
                      className='text-muted-foreground group-hover:text-primary size-8 shrink-0 transition-transform duration-300 group-hover:-rotate-30'
                    />
                  </div>
                </div>
              </a>
            ))}
          </HoverViewCursor>
        </MotionPreset>
      </div>
    </section>
  )
}

export default Blog
