import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Card, CardContent, CardDescription, CardTitle } from '@/components/ui/card'
import { Marquee } from '@/components/shadcn-studio/illustrations/marquee/marquee'

import { cn } from '@/lib/utils'

import Logo from '@/assets/svg/logo'
import CardBannerEdge from '@/assets/svg/card-banner-edge'

type Viewer = {
  avatar: string
  alt: string
  initials: string
  date: string
}

type Purchase = {
  amount: string
}

const viewers: Viewer[] = [
  {
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-1.png',
    alt: 'John Doe',
    initials: 'JD',
    date: "12 Nov '25"
  },
  {
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-2.png',
    alt: 'Fanny Hansen',
    initials: 'FH',
    date: "28 Oct '25"
  },
  {
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-3.png',
    alt: 'Todd Payne',
    initials: 'TP',
    date: "19 Nov '25"
  },
  {
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-4.png',
    alt: 'Cecilia Manning',
    initials: 'CM',
    date: "3 Dec '25"
  }
]

const purchases: Purchase[] = [{ amount: '$149' }, { amount: '$89' }, { amount: '$279' }, { amount: '$325' }]

const ViewersToOrdersIllustration = () => {
  return (
    <div className='relative min-h-75 w-full max-w-xl'>
      <Marquee
        vertical
        reverse
        duration={20}
        className='absolute top-0 left-1/2 h-1/2 w-full max-w-60 -translate-x-1/2 mask-[linear-gradient(to_bottom,transparent,black_15%)]'
      >
        {viewers.map(viewer => (
          <div key={viewer.avatar} className='bg-card flex items-start gap-3 rounded-md border px-4 py-1.5'>
            <Avatar className='size-7 rounded-lg'>
              <AvatarImage src={`${viewer.avatar}?width=56&format=auto`} alt={viewer.alt} loading='lazy' />
              <AvatarFallback className='rounded-lg text-xs'>{viewer.initials}</AvatarFallback>
            </Avatar>
            <div className='flex flex-col'>
              <span className='font-medium'>Product viewer</span>
              <span className='text-muted-foreground text-sm'>{viewer.date}</span>
            </div>
          </div>
        ))}
      </Marquee>
      <Marquee
        vertical
        reverse
        duration={20}
        className='absolute bottom-0 left-1/2 h-1/2 w-full max-w-60 -translate-x-1/2 mask-[linear-gradient(to_top,transparent,black_15%)]'
      >
        {purchases.map(purchase => (
          <div key={purchase.amount} className='bg-card flex items-start gap-3 rounded-md border px-4 py-1.5'>
            <Avatar className='size-7 rounded-lg'>
              <AvatarFallback className='rounded-lg bg-green-600/10 text-xs dark:bg-green-400/10'>
                <IconPlaceholder
                  lucide='BadgeCheckIcon'
                  tabler='IconRosetteDiscountCheck'
                  hugeicons='CheckmarkBadge02Icon'
                  phosphor='SealCheckIcon'
                  remixicon='RiVerifiedBadgeLine'
                  className='size-4 text-green-600 dark:text-green-400'
                />
              </AvatarFallback>
            </Avatar>
            <div className='flex flex-col'>
              <span className='font-medium'>Product purchased</span>
              <span className='text-muted-foreground text-sm'>{purchase.amount}</span>
            </div>
          </div>
        ))}
      </Marquee>
      <div className='from-foreground/[0.07] absolute inset-x-0 bottom-1/2 h-15 w-full -translate-y-10.5 bg-linear-to-t to-transparent to-60% backdrop-blur-[2px]' />
      <div className='from-foreground/[0.07] absolute inset-x-0 top-1/2 h-15 w-full translate-y-10.5 bg-linear-to-b to-transparent to-60% backdrop-blur-[2px]' />
      <CardBannerEdge className='absolute top-1/2 left-0 -translate-y-1/2' />
      <CardBannerEdge className='absolute top-1/2 right-0 -translate-y-1/2 rotate-y-180' />
      <div className='bg-card absolute inset-x-0 top-1/2 flex h-21.5 w-full -translate-y-1/2 items-center justify-center'>
        <div className='text-card-foreground flex items-center gap-3.5'>
          <Logo className='size-11.5' />
          <span className='text-2xl font-semibold'>shadcn/studio</span>
        </div>
      </div>
      <div className='from-card pointer-events-none absolute inset-y-0 right-0 w-8 bg-linear-to-l to-transparent' />
      <div className='from-card pointer-events-none absolute inset-y-0 left-0 w-8 bg-linear-to-r to-transparent' />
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
      <ViewersToOrdersIllustration />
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
