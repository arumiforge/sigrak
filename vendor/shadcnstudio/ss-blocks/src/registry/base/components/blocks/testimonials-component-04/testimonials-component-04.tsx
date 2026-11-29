import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel'
import { Rating } from '@/components/ui/rating'

export type TestimonialItem = {
  name: string
  role: string
  company: string
  avatar: string
  rating: number
  content: string
}

type TestimonialsComponentProps = {
  testimonials: TestimonialItem[]
}

const TestimonialsComponent = ({ testimonials }: TestimonialsComponentProps) => {
  return (
    <section className='bg-muted py-8 sm:py-16 lg:py-24'>
      <div className='mx-auto max-w-7xl space-y-12 px-4 sm:space-y-16 sm:px-6 lg:space-y-24 lg:px-8'>
        {/* Header Content */}
        <div className='space-y-4 text-center'>
          <h2 className='text-2xl font-semibold md:text-3xl lg:text-4xl'>What our Clients Says</h2>
          <p className='text-muted-foreground text-xl'>
            Predictive analytics, and recommendations to optimize their processes and better business outcomes.
          </p>
        </div>

        {/* Testimonials Carousel */}
        <Carousel
          className='relative w-full space-y-12 **:data-[slot=carousel-content]:px-px sm:space-y-16 lg:space-y-24'
          opts={{
            align: 'start',
            slidesToScroll: 1
          }}
        >
          <CarouselContent className='ml-0 sm:-ml-6'>
            {testimonials.map((testimonial, index) => (
              <CarouselItem key={index} className='p-0.5 pl-6.5 max-sm:pl-1 md:basis-1/2 lg:basis-1/3'>
                <Card className='h-full shadow-none'>
                  <CardHeader>
                    <Rating readOnly variant='yellow' size={24} value={testimonial.rating} precision={0.5} />
                  </CardHeader>
                  <CardContent>
                    <p className='text-muted-foreground text-base'>{testimonial.content}</p>
                  </CardContent>
                  <CardContent className='flex items-center gap-3'>
                    <Avatar className='size-12'>
                      <AvatarImage src={testimonial.avatar} alt={testimonial.name} />
                      <AvatarFallback>
                        {testimonial.name
                          .split(' ', 2)
                          .map(n => n[0])
                          .join('')}
                      </AvatarFallback>
                    </Avatar>
                    <div className='space-y-0.5'>
                      <h3 className='text-base font-medium'>{testimonial.name}</h3>
                      <p className='text-muted-foreground text-xs'>
                        {testimonial.role} at{' '}
                        <span className='text-card-foreground font-medium'>{testimonial.company}</span>
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </CarouselItem>
            ))}
          </CarouselContent>

          {/* Next/Previous Controls */}
          <div className='flex items-center justify-center gap-4'>
            <CarouselPrevious
              size='icon'
              variant='default'
              className='disabled:bg-primary/10 disabled:text-primary static translate-y-0 disabled:opacity-100'
            />
            <CarouselNext
              size='icon'
              variant='default'
              className='disabled:bg-primary/10 disabled:text-primary static translate-y-0 disabled:opacity-100'
            />
          </div>
        </Carousel>
      </div>
    </section>
  )
}

export default TestimonialsComponent
