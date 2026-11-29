import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Card, CardContent, CardDescription, CardTitle } from '@/components/ui/card'
import { Marquee } from '@/components/shadcn-studio/illustrations/marquee/marquee'

import { cn } from '@/lib/utils'

type Payment = {
  time: string
  name: string
  avatar: string
  initials: string
  amount: string
}

const payments: Payment[] = [
  {
    time: '09:15',
    name: 'Riley Smith',
    avatar:
      'https://cdn.shadcnstudio.com/ss-assets/landing-page/templates-page/skillsphere/images/cta-section/cta-avtar-1.png',
    initials: 'RS',
    amount: '$2,000'
  },
  {
    time: '11:45',
    name: 'Taylor Morgan',
    avatar:
      'https://cdn.shadcnstudio.com/ss-assets/landing-page/templates-page/skillsphere/images/cta-section/cta-avtar-2.png',
    initials: 'TM',
    amount: '$2,200'
  },
  {
    time: '14:45',
    name: 'Alex Thomas',
    avatar:
      'https://cdn.shadcnstudio.com/ss-assets/landing-page/templates-page/skillsphere/images/cta-section/cta-avtar-3.png',
    initials: 'AT',
    amount: '$1,500'
  },
  {
    time: '19:15',
    name: 'Jamie Parker',
    avatar:
      'https://cdn.shadcnstudio.com/ss-assets/landing-page/templates-page/skillsphere/images/cta-section/cta-avtar-4.png',
    initials: 'JP',
    amount: '$800'
  },
  {
    time: '18:30',
    name: 'Casey Reynolds',
    avatar:
      'https://cdn.shadcnstudio.com/ss-assets/landing-page/templates-page/skillsphere/images/cta-section/cta-avtar-5.png',
    initials: 'CR',
    amount: '$750'
  },
  {
    time: '09:15',
    name: 'Jordan Lee',
    avatar:
      'https://cdn.shadcnstudio.com/ss-assets/landing-page/templates-page/skillsphere/images/cta-section/cta-avtar-6.png',
    initials: 'JL',
    amount: '$3,250'
  }
]

const FADE_MASK = 'linear-gradient(to bottom, transparent, black 14%, black 86%, transparent)'

const VerticalPaymentsIllustration = () => {
  return (
    <div
      className='relative flex h-80 max-h-full min-h-0 w-full max-w-80 justify-center overflow-hidden'
      style={{ maskImage: FADE_MASK, WebkitMaskImage: FADE_MASK }}
    >
      <Marquee vertical pauseOnHover duration={8} gap={1} className='w-full p-0 px-2 py-0 [&>div]:w-full'>
        {payments.map((payment, index) => (
          <div
            key={index}
            className='hover:border-primary/40 flex w-full items-center gap-3 rounded-xl border py-1.5 pr-3 pl-2 transition-all duration-300 hover:scale-[1.02] hover:shadow-lg'
          >
            <Avatar className='size-9.5 rounded-[12px] after:border-0'>
              <AvatarImage
                src={`${payment.avatar}?width=76&format=auto`}
                alt={payment.name}
                loading='lazy'
                className='rounded-[12px]'
              />
              <AvatarFallback className='text-xs'>{payment.initials}</AvatarFallback>
            </Avatar>
            <div className='flex flex-1 flex-col items-start gap-0.5'>
              <span className='text-muted-foreground text-xs font-light'>{payment.time}</span>
              <span className='text-sm'>{payment.name}</span>
            </div>
            <span className='text-green-600 dark:text-green-400'>{payment.amount}</span>
          </div>
        ))}
      </Marquee>
    </div>
  )
}

export type BentoCardProps = {
  title: string
  description: string
  illustrationPosition?: 'top' | 'bottom'
  className?: string
}

const BentoCard = ({ title, description, illustrationPosition = 'top', className }: BentoCardProps) => {
  const illustrationSlot = (
    <div aria-hidden='true' className='flex min-h-0 flex-1 items-center justify-center overflow-hidden'>
      <VerticalPaymentsIllustration />
    </div>
  )

  return (
    <Card className={cn('size-full min-h-0 overflow-hidden', className)}>
      <CardContent className='flex h-full min-h-0 flex-col gap-6'>
        {illustrationPosition === 'top' && illustrationSlot}
        <div className='flex shrink-0 flex-col gap-2'>
          <CardTitle className='text-lg font-semibold'>{title}</CardTitle>
          <CardDescription className='text-sm'>{description}</CardDescription>
        </div>
        {illustrationPosition === 'bottom' && illustrationSlot}
      </CardContent>
    </Card>
  )
}

export default BentoCard
