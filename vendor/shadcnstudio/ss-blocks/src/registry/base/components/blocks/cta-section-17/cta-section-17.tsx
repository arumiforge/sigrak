// Third-party Imports
import * as motion from 'motion/react-client'

// Type imports
import type { AvatarProps } from '@/registry/base/blocks/marketing-ui/cta-section/cta-section-17/page'

// Component Imports
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import { MotionPreset } from '@/components/ui/motion-preset'
import { Magnetic } from '@/components/ui/magnet-effect'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

const CTA = ({ ctaData }: { ctaData: AvatarProps[] }) => {
  return (
    <section className='bg-muted py-8 sm:py-16 lg:py-24'>
      <div className='mx-auto max-w-7xl px-4 sm:px-6 lg:px-8'>
        <div className='bg-background relative flex min-h-80 items-center justify-center overflow-hidden rounded-3xl shadow-sm max-lg:px-6 lg:min-h-105'>
          {/* Center Content */}
          <div className='relative z-10 flex max-w-3xl flex-col items-center text-center'>
            <MotionPreset
              fade
              slide={{ direction: 'down', offset: 50 }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
            >
              <div className='flex flex-col gap-6'>
                <h2 className='text-2xl font-semibold md:text-3xl lg:text-4xl'>Explore Our Courses and Keep Growing</h2>

                <p className='text-muted-foreground text-lg font-normal'>
                  Join thousands of learners who are building practical skills, gaining confidence, and advancing their
                  careers through structured, real-world learning.
                </p>

                <Button
                  size='lg'
                  className='group flex w-fit cursor-pointer items-center gap-2 self-center'
                  render={<a href='#' />}
                  nativeButton={false}
                >
                  Explore all courses
                </Button>
              </div>
            </MotionPreset>
          </div>

          {/* Floating Avatars */}
          <MotionPreset fade delay={1} className='absolute inset-0'>
            {ctaData.map((item, index) => (
              <motion.div
                key={index}
                className={cn('absolute max-lg:hidden', item.className)}
                initial={{ scale: 1.1, opacity: 0 }}
                animate={{
                  scale: [1.1, 1, 1.1],
                  opacity: 1
                }}
                transition={{
                  scale: {
                    duration: item.duration + 2,
                    repeat: Infinity,
                    ease: 'easeInOut'
                  },
                  opacity: {
                    duration: 0.5,
                    delay: index * 0.1
                  }
                }}
              >
                <Magnetic strength={0.5} range={120}>
                  <Avatar className={cn('ring-background ring-2', item.sizeClass)}>
                    <AvatarImage src={item.src} alt={item.name} />

                    <AvatarFallback>{item.fallback}</AvatarFallback>
                  </Avatar>
                </Magnetic>
              </motion.div>
            ))}
          </MotionPreset>
        </div>
      </div>
    </section>
  )
}

export default CTA
