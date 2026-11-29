'use client'

// Component Imports
import { Button } from '@/registry/base/ui/button'
import { Card, CardContent } from '@/registry/base/ui/card'
import { Input } from '@/registry/base/ui/input'

const CTA = () => {
  return (
    <section className='bg-muted py-8 sm:py-16 lg:py-24'>
      <div className='container mx-auto max-w-5xl px-4 sm:px-6 lg:px-8'>
        <Card className='shadow-none'>
          <CardContent>
            <div className='grid grid-cols-1 gap-6 lg:grid-cols-2'>
              {/* Left Column - Image */}
              <div className='relative h-64 sm:h-80 lg:h-auto'>
                <img
                  src='https://cdn.shadcnstudio.com/ss-assets/template/landing-page/ink/image-01.png'
                  alt='Workspace with laptop'
                  className='h-full w-full rounded-lg object-cover'
                />
              </div>

              {/* Right Column - Content */}
              <Card className='bg-muted rounded-lg ring-0'>
                <CardContent className='flex h-full flex-col justify-between gap-4'>
                  <h2 className='text-xl leading-tight font-semibold lg:text-2xl'>
                    Explore insights, stories, and strategies that help you build better products every day.
                  </h2>
                  <div>
                    <p className='text-muted-foreground mb-3 text-base'>
                      Join 1,000,000+ subscribers receiving expert tips on earning more, investing smarter and living
                      better, all in our free newsletter.
                    </p>
                    {/* Email Form */}
                    <form className='gap-3 py-1 max-sm:space-y-2 sm:flex sm:flex-row'>
                      <Input
                        type='email'
                        placeholder='Type here'
                        className='bg-background input-lg h-9 flex-1 md:text-base'
                      />
                      <Button size='lg' className='max-sm:w-full' type='submit'>
                        Subscribe
                      </Button>
                    </form>
                  </div>
                </CardContent>
              </Card>
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  )
}

export default CTA
