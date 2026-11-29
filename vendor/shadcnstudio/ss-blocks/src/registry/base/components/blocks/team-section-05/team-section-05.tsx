import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardTitle } from '@/components/ui/card'

import { MotionPreset } from '@/components/ui/motion-preset'

import FacebookIcon from '@/assets/svg/facebook-icon'
import GithubIcon from '@/assets/svg/github-icon'
import InstagramIcon from '@/assets/svg/instagram-icon'
import TwitterIcon from '@/assets/svg/twitter-icon'

type TeamMember = {
  image: string
  alt: string
  name: string
  role: string
  description: string
  socialLinks: {
    facebook: string
    twitter: string
    github: string
    instagram: string
  }
}[]

const Team = ({ teamMembers }: { teamMembers: TeamMember }) => {
  return (
    <section className='bg-muted py-8 sm:py-16 lg:py-24'>
      <div className='mx-auto max-w-7xl px-4 sm:px-6 lg:px-8'>
        <div className='mb-12 space-y-4 text-center sm:mb-16 lg:mb-24'>
          <MotionPreset
            component='p'
            className='text-primary text-sm font-medium uppercase'
            fade
            slide={{ direction: 'up', offset: 50 }}
            blur
            transition={{ duration: 0.5 }}
          >
            Our Team
          </MotionPreset>

          <MotionPreset
            component='h2'
            className='text-2xl font-semibold md:text-3xl lg:text-4xl'
            fade
            slide={{ direction: 'up', offset: 50 }}
            blur
            transition={{ duration: 0.5 }}
            delay={0.3}
          >
            Get to Know the Team Powering Our Success!
          </MotionPreset>

          <MotionPreset
            component='p'
            className='text-muted-foreground text-xl'
            fade
            blur
            slide={{ direction: 'up', offset: 50 }}
            delay={0.6}
            transition={{ duration: 0.5 }}
          >
            A dedicated group of innovators, strategists, and creators working together to drive excellence.
          </MotionPreset>
        </div>

        {/* Team Members */}
        <div className='grid grid-cols-1 gap-6 sm:grid-cols-2'>
          {teamMembers.map((member, index) => (
            <MotionPreset
              key={index}
              fade
              blur
              slide={{ direction: 'up' }}
              delay={0.9 + index * 0.15}
              transition={{ duration: 0.85 }}
            >
              <Card className='h-full gap-0 overflow-hidden py-0 shadow-none transition-shadow duration-300 hover:shadow-md lg:flex-row'>
                <CardContent className='shrink-0 px-0 max-lg:max-h-55 lg:w-66'>
                  <img src={member.image} alt={member.alt} className='size-full object-cover lg:rounded-l-xl' />
                </CardContent>
                <Card className='grow gap-5 rounded-none bg-transparent shadow-none ring-0'>
                  <CardContent className='space-y-5'>
                    <div className='flex items-center justify-between gap-2'>
                      <CardTitle className='text-xl font-semibold'>{member.name}</CardTitle>
                      <span className='text-muted-foreground text-base'>{member.role}</span>
                    </div>
                    <CardDescription className='text-base'>{member.description}</CardDescription>

                    <div className='flex gap-2 border-t border-dashed pt-5'>
                      <Button
                        size='icon-sm'
                        render={<a href={member.socialLinks.facebook} />}
                        nativeButton={false}
                        className='bg-sky-600/10 text-sky-600 focus-visible:border-sky-600/40 focus-visible:ring-sky-600/20 dark:bg-sky-400/10 dark:text-sky-400 dark:hover:bg-sky-400/20 dark:focus-visible:border-sky-400/40 dark:focus-visible:ring-sky-400/40 [a]:hover:bg-sky-600/20'
                      >
                        <FacebookIcon />
                        <span className='sr-only'>Check</span>
                      </Button>
                      <Button
                        size='icon-sm'
                        render={<a href={member.socialLinks.twitter} />}
                        nativeButton={false}
                        className='bg-amber-600/10 text-amber-600 focus-visible:border-amber-600/40 focus-visible:ring-amber-600/20 dark:bg-amber-400/10 dark:text-amber-400 dark:hover:bg-amber-400/20 dark:focus-visible:border-amber-400/40 dark:focus-visible:ring-amber-400/40 [a]:hover:bg-amber-600/20'
                      >
                        <TwitterIcon />
                        <span className='sr-only'>Check</span>
                      </Button>
                      <Button
                        size='icon-sm'
                        render={<a href={member.socialLinks.github} />}
                        nativeButton={false}
                        className='bg-primary/10 text-primary focus-visible:border-primary/40 focus-visible:ring-primary/20 [a]:hover:bg-primary/20'
                      >
                        <GithubIcon />
                        <span className='sr-only'>Check</span>
                      </Button>
                      <Button
                        size='icon-sm'
                        render={<a href={member.socialLinks.instagram} />}
                        nativeButton={false}
                        variant='destructive'
                      >
                        <InstagramIcon />
                        <span className='sr-only'>Check</span>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </Card>
            </MotionPreset>
          ))}
        </div>
      </div>
    </section>
  )
}

export default Team
