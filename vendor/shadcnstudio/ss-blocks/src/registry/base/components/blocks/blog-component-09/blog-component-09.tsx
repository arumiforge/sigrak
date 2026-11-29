import { cn } from '@/lib/utils'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardTitle } from '@/components/ui/card'
import { Carousel, CarouselContent, CarouselItem } from '@/components/ui/carousel'

type BlogSlide = {
  image: string
  alt: string
  badge: string
  badgeStyle: string
  title: string
  author: string
  authorImg: string
  blogLink: string
}[]

const Blog = ({ blogSlides }: { blogSlides: BlogSlide }) => {
  return (
    <section className='py-8 sm:py-16 lg:py-24'>
      <div className='mx-auto max-w-7xl px-4 sm:px-6 lg:px-8'>
        {/* Header */}
        <div className='mb-12 flex gap-8 max-lg:flex-col sm:mb-16 lg:mb-24'>
          <div className='space-y-4'>
            <div>
              <Badge variant='outline' className='h-auto text-sm font-normal'>
                Blog List
              </Badge>
            </div>
            <h2 className='text-2xl font-semibold md:text-3xl lg:text-4xl'>Latest From Our Blogs</h2>
            <p className='text-muted-foreground text-xl'>
              Discover tips, best practices, and the latest trends in Laravel development. Unlock your potential with
              expert guidance and technical insights to enhance your projects. Stay ahead of the curve by exploring
              innovative solutions and community-driven resources.
            </p>
          </div>

          <Button className='w-fit' size='lg' render={<a href='#' />} nativeButton={false}>
            See All Blogs
          </Button>
        </div>

        <Carousel
          opts={{
            align: 'start'
          }}
          className='w-full'
        >
          <CarouselContent>
            {blogSlides.map((slide, index) => (
              <CarouselItem key={index} className='pl-6 md:basis-1/2 lg:basis-1/3'>
                <a href={slide.blogLink}>
                  <Card className='relative h-127 py-0 ring-0'>
                    <img src={slide.image} alt={slide.alt} className='h-full w-full object-cover' />
                    <CardContent className='px-0'>
                      <div className='absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-b from-transparent to-black/40' />
                      <div className='absolute right-6 bottom-6 left-6 space-y-4'>
                        <Badge className={cn('h-auto rounded-sm text-sm', slide.badgeStyle)}>{slide.badge}</Badge>
                        <CardTitle className='text-xl font-semibold text-white'>{slide.title}</CardTitle>
                        <div className='flex items-center gap-2.5'>
                          <Avatar className='size-7'>
                            <AvatarImage src={slide.authorImg} alt={slide.author} />
                            <AvatarFallback>DA</AvatarFallback>
                          </Avatar>
                          <span className='text-base font-medium text-white'>{slide.author}</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </a>
              </CarouselItem>
            ))}
          </CarouselContent>
        </Carousel>
      </div>
    </section>
  )
}

export default Blog
