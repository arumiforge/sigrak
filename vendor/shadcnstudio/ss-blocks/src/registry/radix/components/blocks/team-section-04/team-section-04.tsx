import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardTitle } from '@/components/ui/card'

import { cn } from '@/lib/utils'

import FacebookIcon from '@/assets/svg/facebook-icon'
import GithubIcon from '@/assets/svg/github-icon'
import InstagramIcon from '@/assets/svg/instagram-icon'
import TwitterIcon from '@/assets/svg/twitter-icon'

type TeamMember = {
  image: string
  alt: string
  name: string
  role: string
  bgColor: string
  avatarBg: string
  socialLinkColor: string
  socialLinks: {
    facebook: string
    twitter: string
    github: string
    instagram: string
  }
}[]

const Team = ({ teamMembers }: { teamMembers: TeamMember }) => {
  return (
    <section className='py-8 sm:py-16 lg:py-24'>
      <div className='mx-auto max-w-7xl px-4 sm:px-6 lg:px-8'>
        <div className='mb-20 space-y-4 text-center lg:mb-24'>
          <div>
            <Badge variant='outline' className='h-auto text-sm font-normal'>
              Creative team
            </Badge>
          </div>
          <h2 className='text-2xl font-semibold md:text-3xl lg:text-4xl'>
            Meet the Brilliant Minds Behind Our Success
          </h2>
          <p className='text-muted-foreground text-xl'>
            A passionate team of innovators, creators, and problem-solvers working together to make an impact.
          </p>
        </div>

        {/* Team Members */}
        <div className='grid gap-x-6 gap-y-20 sm:grid-cols-6 lg:grid-cols-5'>
          {teamMembers.map((member, index) => (
            <Card
              key={index}
              className={cn(
                'group relative overflow-visible border-none pt-24 pb-6 shadow-none ring-0 sm:max-lg:col-span-2',
                index >= teamMembers.length - 2 && 'sm:max-lg:col-span-3',
                member.bgColor
              )}
            >
              <div className='border-card bg-card absolute -top-15 left-1/2 w-fit -translate-x-1/2 rounded-full border-6 p-0 transition-all duration-300 group-hover:shadow-xl'>
                <div className={cn('size-30 overflow-hidden rounded-full pt-4', member.avatarBg)}>
                  <img src={member.image} alt={member.alt} className='h-auto w-full' />
                </div>
              </div>
              <CardContent className='space-y-6 text-center'>
                <div className='space-y-2'>
                  <CardTitle className='text-lg font-semibold'>{member.name}</CardTitle>
                  <CardDescription className='text-base font-medium'>{member.role}</CardDescription>
                </div>
                <div className='flex justify-center gap-3'>
                  <a
                    href={member.socialLinks.facebook}
                    className={cn('transition-colors duration-300', member.socialLinkColor)}
                  >
                    <FacebookIcon className='size-5' />
                  </a>
                  <a
                    href={member.socialLinks.twitter}
                    className={cn('transition-colors duration-300', member.socialLinkColor)}
                  >
                    <TwitterIcon className='size-5' />
                  </a>
                  <a
                    href={member.socialLinks.github}
                    className={cn('transition-colors duration-300', member.socialLinkColor)}
                  >
                    <GithubIcon className='size-5' />
                  </a>
                  <a
                    href={member.socialLinks.instagram}
                    className={cn('transition-colors duration-300', member.socialLinkColor)}
                  >
                    <InstagramIcon className='size-5' />
                  </a>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}

export default Team
