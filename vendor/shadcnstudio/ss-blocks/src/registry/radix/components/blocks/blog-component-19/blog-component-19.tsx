import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'

export type BlogPost = {
  slug: string
  image: string
  category: string
  title: string
  description: string
  publishedAt: string
  readTime: string
}

const Blog = ({ posts }: { posts: BlogPost[] }) => {
  return (
    <section className='bg-muted py-8 sm:py-16 lg:py-24'>
      <div className='mx-auto max-w-7xl space-y-16 px-4 py-8 sm:px-6 lg:px-8'>
        <div className='flex flex-col items-center gap-4 text-center'>
          <span className='text-muted-foreground inline-flex w-fit shrink-0 items-center justify-center gap-2 text-base whitespace-nowrap uppercase'>
            <span className='bg-primary size-4 rounded-full' aria-hidden='true' />
            Insights
          </span>
          <h2 className='text-2xl font-semibold md:text-3xl lg:text-4xl'>Expert Guidance for Healthier Skin</h2>
          <p className='text-muted-foreground text-lg'>
            Explore PureSkin insights on common concerns, treatment options, and practical ways to care for your skin.
          </p>
        </div>
        <div className='grid grid-cols-1 gap-6 md:grid-cols-2'>
          {posts[2] && (
            <a href='#' key={posts[2].slug}>
              <Card className='border-border/10 hover:border-border h-full overflow-hidden border shadow-none ring-0 transition-all duration-300'>
                <CardContent className='space-y-5'>
                  <div className='mb-6 overflow-hidden rounded-lg sm:mb-7.5'>
                    <img src={posts[2].image} alt={posts[2].title} className='max-h-45 w-full object-cover' />
                  </div>
                  <div>
                    <Badge className='h-auto rounded-full text-sm'>{posts[2].category}</Badge>
                  </div>
                  <h3 className='line-clamp-2 text-2xl font-semibold'>{posts[2].title}</h3>
                  <p className='text-muted-foreground line-clamp-2 text-base'>{posts[2].description}</p>
                  <Separator />
                  <div className='text-muted-foreground flex items-center justify-between text-base'>
                    <span>
                      {new Date(posts[2].publishedAt ?? '').toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: '2-digit'
                      })}
                    </span>
                    <div>{posts[2].readTime}</div>
                  </div>
                </CardContent>
              </Card>
            </a>
          )}

          <div className='flex flex-1 flex-col gap-6'>
            {posts.slice(0, 2).map(post => (
              <a href='#' key={post.slug}>
                <Card className='border-border/10 hover:border-border h-full flex-1 overflow-hidden border shadow-none ring-0 transition-all duration-300'>
                  <CardContent className='grid h-full gap-7.5 sm:grid-cols-2'>
                    <div className='shrink-0 overflow-hidden rounded-lg'>
                      <img src={post.image} alt={post.title} className='size-full object-cover' />
                    </div>
                    <div className='flex flex-col gap-4'>
                      <Badge className='h-auto rounded-full text-sm'>{post.category}</Badge>
                      <h3 className='line-clamp-2 text-2xl font-semibold'>{post.title}</h3>
                      <Separator />
                      <div className='text-muted-foreground flex flex-wrap items-center justify-between gap-3 text-base'>
                        <span>
                          {new Date(post.publishedAt ?? '').toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'long',
                            day: '2-digit'
                          })}
                        </span>
                        <span>{post.readTime}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

export default Blog
