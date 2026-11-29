import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Card, CardContent } from '@/components/ui/card'

type Testimonial = {
  name: string
  role: string
  avatar: string
  content: string
}

const TestimonialCard = ({ testimonial }: { testimonial: Testimonial }) => {
  return (
    <Card className='bg-muted max-w-sm border-0 shadow-none ring-0'>
      <CardContent>
        <p className='text-primary text-6xl'>&ldquo;</p>
        <p className='text-muted-foreground -mt-4 line-clamp-3 text-base font-medium'>{testimonial.content}</p>
      </CardContent>
      <CardContent className='flex items-center gap-2'>
        <Avatar size='lg'>
          <AvatarImage src={testimonial.avatar} alt={testimonial.name} />
          <AvatarFallback>
            {testimonial.name
              .split(' ', 2)
              .map(n => n[0])
              .join('')}
          </AvatarFallback>
        </Avatar>
        <div>
          <h4 className='text-base font-medium'>{testimonial.name}</h4>
          <p className='text-muted-foreground text-sm'>{testimonial.role}</p>
        </div>
      </CardContent>
    </Card>
  )
}

export default TestimonialCard
