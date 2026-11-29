import { Card, CardContent, CardDescription, CardTitle } from '@/components/ui/card'
import { Marquee } from '@/components/shadcn-studio/illustrations/marquee/marquee'

import { cn } from '@/lib/utils'

const topRowImages = [
  'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/gallery/image-58.png',
  'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/gallery/image-59.png',
  'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/gallery/image-60.png',
  'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/gallery/image-61.png',
  'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/gallery/image-62.png'
]

const bottomRowImages = [
  'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/gallery/image-63.png',
  'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/gallery/image-64.png',
  'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/gallery/image-65.png',
  'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/gallery/image-66.png',
  'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/gallery/image-67.png'
]

const FADE_MASK = 'linear-gradient(to right, transparent, black 5%, black 95%, transparent)'

const MARQUEE_CLASS = 'w-full p-0 px-2 py-0'

const GalleryIllustration = () => {
  return (
    <div
      className='relative flex w-full max-w-xl flex-col gap-4 overflow-hidden'
      style={{ maskImage: FADE_MASK, WebkitMaskImage: FADE_MASK }}
    >
      <Marquee pauseOnHover gap={1} duration={20} className={MARQUEE_CLASS}>
        {topRowImages.map((src, index) => (
          <div
            key={index}
            className='size-20 shrink-0 overflow-hidden rounded-xl border transition-transform duration-300 ease-out hover:z-10 hover:scale-105'
          >
            <img
              src={`${src}?width=160&format=auto`}
              alt={`Gallery photo ${index + 1}`}
              loading='lazy'
              className='size-full object-cover'
            />
          </div>
        ))}
      </Marquee>
      <Marquee reverse pauseOnHover gap={1} duration={20} className={MARQUEE_CLASS}>
        {bottomRowImages.map((src, index) => (
          <div
            key={index}
            className='size-20 shrink-0 overflow-hidden rounded-xl border transition-transform duration-300 ease-out hover:z-10 hover:scale-105'
          >
            <img
              src={`${src}?width=160&format=auto`}
              alt={`Gallery photo ${index + 6}`}
              loading='lazy'
              className='size-full object-cover'
            />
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
      <GalleryIllustration />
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
