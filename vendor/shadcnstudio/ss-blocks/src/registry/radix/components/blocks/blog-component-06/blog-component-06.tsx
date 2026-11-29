import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'

type BlogCard = {
  image: string
  alt: string
  tags: string[]
  title: string
  date: string
  blogLink: string
}[]

const Blog = ({ blogCards }: { blogCards: BlogCard }) => {
  return (
    <section className='py-8 sm:py-16 lg:py-24'>
      <div className='mx-auto max-w-7xl px-4 sm:px-6 lg:px-8'>
        {/* Header */}
        <div className='mb-12 grid grid-cols-1 gap-16 sm:mb-16 md:grid-cols-2 lg:mb-24'>
          <div className='space-y-4'>
            <p className='text-primary text-sm font-medium uppercase'>world-class project</p>
            <h2 className='text-2xl font-semibold md:text-3xl lg:text-4xl'>
              Get daily updates and inspiration from our team!
            </h2>
            <p className='text-muted-foreground text-xl'>
              Check out cool new spots, try out yummy local foods, and dive into different cultures.
            </p>
            <Button className='group' size='lg' asChild>
              <a href='#'>
                See All Blogs
                <IconPlaceholder
                  lucide='ArrowRightIcon'
                  tabler='IconArrowRight'
                  hugeicons='ArrowRight02Icon'
                  phosphor='ArrowRightIcon'
                  remixicon='RiArrowRightLine'
                  className='transition-transform duration-200 group-hover:translate-x-0.5'
                />
              </a>
            </Button>
          </div>

          {/* Newsletter Card */}
          <Card className='h-fit gap-6 py-6'>
            <CardHeader className='flex gap-4 px-6'>
              <Avatar className='size-11.5'>
                <AvatarFallback className='bg-primary/10 text-primary'>
                  <IconPlaceholder
                    lucide='MailIcon'
                    tabler='IconMail'
                    hugeicons='MailIcon'
                    phosphor='EnvelopeIcon'
                    remixicon='RiMailLine'
                    className='size-7.5'
                  />
                </AvatarFallback>
              </Avatar>
              <div className='flex flex-col gap-0.5'>
                <CardTitle className='text-lg font-semibold'>Link your email for messaging.</CardTitle>
                <CardDescription className='text-lg'>
                  Check out our portfolio for examples of our world-class websites and apps.
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent className='px-6'>
              <div className='border-primary flex items-center gap-2.5 rounded-xl border-2 px-3 py-2'>
                <Input
                  type='email'
                  placeholder='Email address'
                  className='h-10 border-0 bg-transparent! shadow-none focus-visible:ring-0'
                />
                <Button size='lg'>Subscribe</Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Blog Grid */}
        <div className='grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3'>
          {blogCards.map((card, index) => (
            <a href={card.blogLink} key={index}>
              <Card className='max-lg:last:col-span-full'>
                <img src={card.image} alt={card.alt} className='max-h-60 w-full object-cover' />
                <CardContent>
                  <div className='gap-4 space-y-4'>
                    <div className='mb-4 flex flex-wrap gap-2'>
                      {card.tags.map((tag, index) => (
                        <Badge key={index} className='bg-primary/10 text-primary h-6 border-none px-3 py-1 text-sm'>
                          {tag}
                        </Badge>
                      ))}
                    </div>
                    <CardTitle className='text-xl font-medium'>{card.title}</CardTitle>
                    <CardDescription className='flex items-center gap-1.5 py-1 text-base'>
                      <IconPlaceholder
                        lucide='ClockIcon'
                        tabler='IconClock'
                        hugeicons='Clock01Icon'
                        phosphor='ClockIcon'
                        remixicon='RiTimeLine'
                        className='text-muted-foreground size-5'
                      />
                      <span className='text-muted-foreground'>{card.date}</span>
                    </CardDescription>
                  </div>
                </CardContent>
              </Card>
            </a>
          ))}
        </div>
      </div>
    </section>
  )
}

export default Blog
