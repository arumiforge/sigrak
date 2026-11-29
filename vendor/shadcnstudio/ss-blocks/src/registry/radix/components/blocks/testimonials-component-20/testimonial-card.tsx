import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Rating } from '@/components/ui/rating'

export type TestimonialItem = {
  name: string
  handle: string
  avatar: string
  rating: number
  title: string
  content: string
  platformName: string
  platformImage: string
}

const TestimonialCard = ({ testimonial }: { testimonial: TestimonialItem }) => {
  return (
    <Card className='max-w-sm break-inside-avoid-column'>
      <CardHeader className='flex flex-wrap items-center justify-between gap-3'>
        {/* Ratings */}
        <Rating readOnly variant='yellow' size={24} value={testimonial.rating} precision={0.5} />

        {/* Platform Details */}
        <div className='flex items-center gap-1.5'>
          <img src={testimonial.platformImage} alt={testimonial.platformName} className='size-5.5' />
          <span className='text-sm'>{testimonial.platformName}</span>
        </div>
      </CardHeader>
      <CardContent className='space-y-2'>
        {/* Testimonial Content */}
        <h3 className='text-lg font-semibold'>{testimonial.title}</h3>
        <p className='text-muted-foreground text-base'>{testimonial.content}</p>
      </CardContent>
      <CardContent className='flex items-center gap-3'>
        {/* User Details */}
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
          <h4 className='text-base font-medium'>{testimonial.name}</h4>
          <p className='text-muted-foreground'>{testimonial.handle}</p>
        </div>
      </CardContent>
    </Card>
  )
}

export default TestimonialCard
