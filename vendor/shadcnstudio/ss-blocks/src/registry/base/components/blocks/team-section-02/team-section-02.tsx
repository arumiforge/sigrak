import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

import { MotionPreset } from '@/components/ui/motion-preset'

import FacebookIcon from '@/assets/svg/facebook-icon'
import InstagramIcon from '@/assets/svg/instagram-icon'
import TwitterIcon from '@/assets/svg/twitter-icon'

type TeamMember = {
  image: string
  alt: string
  name: string
  role: string
  socialLinks: {
    facebook: string
    twitter: string
    instagram: string
  }
}[]

const Team = ({ teamMembers }: { teamMembers: TeamMember }) => {
  return (
    <section className='py-8 sm:py-16 lg:py-24'>
      <div className='mx-auto max-w-7xl px-4 sm:px-6 lg:px-8'>
        <div className='mb-12 space-y-4 text-center sm:mb-16 lg:mb-24'>
          <MotionPreset
            component='p'
            className='text-primary text-sm font-medium uppercase'
            fade
            slide={{ direction: 'down', offset: 50 }}
            blur
            transition={{ duration: 0.5 }}
          >
            Our Team
          </MotionPreset>

          <MotionPreset
            component='h2'
            className='text-2xl font-semibold md:text-3xl lg:text-4xl'
            fade
            slide={{ direction: 'down', offset: 50 }}
            blur
            transition={{ duration: 0.5 }}
            delay={0.3}
          >
            Meet Our{' '}
            <span className='relative z-10'>
              <span>Incredible</span>
              <span className='bg-primary absolute bottom-1 left-0 -z-10 h-px w-full' aria-hidden='true' />
            </span>{' '}
            Team
          </MotionPreset>

          <MotionPreset
            component='p'
            className='text-muted-foreground text-xl'
            fade
            blur
            slide={{ direction: 'down', offset: 50 }}
            delay={0.6}
            transition={{ duration: 0.5 }}
          >
            We have a diverse group of talented individuals who bring unique skills and perspectives to our projects.
          </MotionPreset>
        </div>

        {/* Team Members */}
        <div className='grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4'>
          {teamMembers.map((member, index) => (
            <MotionPreset
              key={index}
              fade
              blur
              slide={{ offset: 50 }}
              delay={0.8 + index * 0.15}
              transition={{ duration: 0.7 }}
            >
              <Card className='group relative overflow-hidden border-0 py-0 shadow-none'>
                <CardContent className='aspect-4/5 max-h-100 w-full px-0'>
                  <img
                    src={member.image}
                    alt={member.alt}
                    className='scale-110 object-cover transition-all duration-500 group-hover:scale-100'
                  />
                </CardContent>
                <div className='absolute right-6 bottom-6 left-6'>
                  <Card className='bg-card ring-card group-hover:bg-primary group-hover:ring-background gap-3 rounded-md text-center ring-2 transition-all duration-500 group-hover:shadow-xl'>
                    <CardHeader>
                      <CardTitle className='group-hover:text-primary-foreground text-lg font-semibold transition-all duration-500'>
                        {member.name}
                      </CardTitle>
                      <CardDescription className='group-hover:text-primary-foreground text-base transition-all duration-500'>
                        {member.role}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className='flex justify-center gap-2'>
                      <Button
                        size='icon-sm'
                        render={<a href={member.socialLinks.facebook} />}
                        nativeButton={false}
                        className='bg-sky-600/10 text-sky-600 focus-visible:border-sky-600/40 focus-visible:ring-sky-600/20 dark:bg-sky-400/10 dark:text-sky-400 dark:hover:bg-sky-400/20 dark:focus-visible:border-sky-400/40 dark:focus-visible:ring-sky-400/40 [a]:hover:bg-sky-600/20'
                      >
                        <FacebookIcon />
                        <span className='sr-only'>Facebook</span>
                      </Button>
                      <Button
                        size='icon-sm'
                        render={<a href={member.socialLinks.twitter} />}
                        nativeButton={false}
                        className='bg-primary/10 text-primary group-hover:text-primary-foreground focus-visible:border-primary/40 focus-visible:ring-primary/20 group-hover:focus-visible:border-primary-foreground/40 group-hover:focus-visible:ring-primary-foreground/20 [a]:hover:bg-primary/20 transition-all duration-500'
                      >
                        <TwitterIcon />
                        <span className='sr-only'>Twitter</span>
                      </Button>
                      <Button
                        size='icon-sm'
                        render={<a href={member.socialLinks.instagram} />}
                        nativeButton={false}
                        variant='destructive'
                      >
                        <InstagramIcon />
                        <span className='sr-only'>Instagram</span>
                      </Button>
                    </CardContent>
                  </Card>
                </div>
              </Card>
            </MotionPreset>
          ))}
        </div>
      </div>
    </section>
  )
}

export default Team
