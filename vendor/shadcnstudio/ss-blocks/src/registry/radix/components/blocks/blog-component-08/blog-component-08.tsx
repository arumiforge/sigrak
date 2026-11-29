import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import { Card, CardDescription, CardTitle } from '@/components/ui/card'

import { cn } from '@/lib/utils'

type BlogCard = {
  image: string
  alt: string
  title: string
  description: string
  blogLink: string
  classNames?: string
}[]

const Blog = ({ blogCards }: { blogCards: BlogCard }) => {
  return (
    <section className='py-8 sm:py-16 lg:py-24'>
      <div className='mx-auto max-w-7xl px-4 sm:px-6 lg:px-8'>
        {/* Blog Grid */}
        <div className='grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3'>
          <div className='space-y-4 self-center'>
            <h2 className='text-2xl font-semibold md:text-3xl lg:text-4xl'>The Blog Corner</h2>
            <p className='text-muted-foreground text-xl'>
              A dedicated space for innovation, learning, and sharing knowledge that makes a difference.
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

          {/* Blog Cards */}
          {blogCards.map((card, index) => (
            <Card key={index} className={cn('group relative py-0', card.classNames)}>
              <img src={card.image} alt={card.alt} className='h-72 w-full object-cover' />
              {/* Overlay gradients for hover effect */}
              <div className='absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-b from-black/0 to-black/85 transition-opacity duration-500 group-hover:opacity-0' />
              <div className='absolute inset-0 bg-black/40 opacity-0 transition-opacity duration-500 group-hover:opacity-100' />
              <div className='absolute right-6 bottom-6 left-6 flex items-end justify-between gap-3'>
                <div className='overflow-hidden'>
                  <CardTitle className='mb-1 text-lg font-semibold text-white'>{card.title}</CardTitle>
                  <CardDescription className='truncate text-base text-white'>{card.description}</CardDescription>
                </div>
                <Button
                  size='icon'
                  className='bg-muted text-primary hover:text-primary hover:bg-muted/90 [a]:hover:bg-muted/90 size-9 rounded-full'
                  asChild
                >
                  <a href={card.blogLink}>
                    <IconPlaceholder
                      lucide='ExternalLinkIcon'
                      tabler='IconExternalLink'
                      hugeicons='LinkSquare02Icon'
                      phosphor='ArrowSquareOutIcon'
                      remixicon='RiExternalLinkLine'
                      className='size-4'
                    />
                  </a>
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}

export default Blog
