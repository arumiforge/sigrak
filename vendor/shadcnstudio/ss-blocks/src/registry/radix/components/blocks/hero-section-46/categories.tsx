// React Imports
import type { ReactNode } from 'react'

// Component Imports
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel'
import { Button } from '@/components/ui/button'
import { MotionPreset } from '@/components/ui/motion-preset'

type CategoriesProps = {
  categories: { title: string; courses: number; workshops: number; icon: ReactNode }[]
  viewCoursesIcon: ReactNode
}

const Categories = ({ categories, viewCoursesIcon }: CategoriesProps) => {
  return (
    <div className='pt-8 sm:pt-16 lg:pt-24'>
      <Carousel
        className='mx-auto flex max-w-7xl gap-8 **:data-[slot=carousel-content]:px-px max-sm:flex-col sm:items-center sm:gap-16 sm:px-6 lg:gap-24 lg:px-0'
        opts={{
          align: 'start',
          slidesToScroll: 1
        }}
      >
        {/* Left Content */}
        <MotionPreset
          fade
          slide={{ direction: 'left', offset: 40 }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
          className='space-y-4 sm:min-w-0 sm:flex-1'
        >
          <div className='flex flex-col gap-4'>
            <span className='text-primary text-sm leading-4 font-medium'>CATEGORIES</span>
            <h2 className='text-2xl font-semibold md:text-3xl lg:text-4xl'>Explore course categories</h2>
            <p className='text-muted-foreground text-xl font-normal'>
              User can see many courses from here and they can find the one course they need
            </p>
          </div>

          <div className='flex items-center gap-4'>
            <CarouselPrevious
              size='icon'
              variant='default'
              className='disabled:bg-primary/10 disabled:text-primary static translate-y-0 rounded-md disabled:opacity-100'
            />
            <CarouselNext
              size='icon'
              variant='default'
              className='disabled:bg-primary/10 disabled:text-primary static translate-y-0 rounded-md disabled:opacity-100'
            />
          </div>
        </MotionPreset>

        {/* Right Category Carousel */}
        <div className='relative px-2 sm:w-1/2 xl:w-165'>
          <CarouselContent className='ml-0 md:gap-4 lg:-ml-4 lg:gap-0'>
            {categories.map(category => (
              <CarouselItem
                key={category.title}
                className='basis-full py-0.5 pl-4 md:basis-full md:pl-0 lg:basis-3/5 lg:pl-4 xl:basis-2/5'
              >
                <Card className='group bg-card dark:hover:bg-card-foreground/10 h-full w-full transition-colors duration-100 hover:bg-gray-100'>
                  <CardHeader className='flex items-center gap-3'>
                    <span className='bg-muted dark:bg-muted-foreground/20 dark:group-hover:bg-muted-foreground/40 flex size-11.5 items-center justify-center rounded-full p-2 group-hover:bg-white'>
                      {category.icon}
                    </span>
                  </CardHeader>
                  <CardContent>
                    <div>
                      <h3 className='pb-1 text-xl font-semibold'>{category.title}</h3>
                      <p className='*:text-muted-foreground flex items-center gap-2.5 text-sm'>
                        <span>{category.courses} courses</span>
                        <span className='bg-muted-foreground inline-block h-fit rounded-full p-0.5'></span>
                        <span>{category.workshops} workshops</span>
                      </p>
                    </div>
                  </CardContent>
                  <CardContent>
                    <Button
                      variant='ghost'
                      size='lg'
                      asChild
                      className='group-hover:text-primary hover:text-primary h-auto! p-0! group-hover:bg-transparent hover:bg-transparent dark:hover:bg-transparent'
                    >
                      <a href='#'>
                        View Courses
                        <span className='ml-1.5'>{viewCoursesIcon}</span>
                      </a>
                    </Button>
                  </CardContent>
                </Card>
              </CarouselItem>
            ))}
          </CarouselContent>
          <div className='from-background pointer-events-none absolute inset-y-0 left-0 z-10 w-6 bg-linear-to-r to-transparent' />
          <div className='from-background pointer-events-none absolute inset-y-0 right-0 z-10 w-6 bg-linear-to-l to-transparent' />
        </div>
      </Carousel>
    </div>
  )
}

export default Categories
