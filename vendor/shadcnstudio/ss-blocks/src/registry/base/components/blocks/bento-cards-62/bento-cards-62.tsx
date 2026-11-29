'use client'

// React Imports
import { useEffect, useRef, useState, type CSSProperties } from 'react'

// Component Imports
import { Card, CardContent, CardDescription, CardTitle } from '@/components/ui/card'
import DraggableCardStacking from '@/components/shadcn-studio/illustrations/card-stack/draggable-card-stacking'
import type { CardStackItem } from '@/components/shadcn-studio/illustrations/card-stack/draggable-card-stacking'

// Util Imports
import { cn } from '@/lib/utils'

const images = [
  {
    src: 'https://cdn.shadcnstudio.com/ss-assets/blocks/bento-grid/image-55.png?width=398&format=auto',
    srcDark: 'https://cdn.shadcnstudio.com/ss-assets/blocks/bento-grid/image-55-dark.png?width=398&format=auto'
  },
  {
    src: 'https://cdn.shadcnstudio.com/ss-assets/blocks/bento-grid/image-54.png?width=398&format=auto',
    srcDark: 'https://cdn.shadcnstudio.com/ss-assets/blocks/bento-grid/image-54-dark.png?width=398&format=auto'
  },
  {
    src: 'https://cdn.shadcnstudio.com/ss-assets/blocks/bento-grid/image-53.png?width=398&format=auto',
    srcDark: 'https://cdn.shadcnstudio.com/ss-assets/blocks/bento-grid/image-53-dark.png?width=398&format=auto'
  },
  {
    src: 'https://cdn.shadcnstudio.com/ss-assets/blocks/bento-grid/image-52.png?width=398&format=auto',
    srcDark: 'https://cdn.shadcnstudio.com/ss-assets/blocks/bento-grid/image-52-dark.png?width=398&format=auto'
  }
]

// ADDED: the stack is drawn up to 1.55x in the two-row sizes, so the CDN is also asked for larger versions (same images,
// larger `width` param) and the browser picks the one it needs. `sizes` is the largest card (~350px).
const srcSet = (src: string) =>
  [398, 796, 1194].map(width => `${src.replace('width=398', `width=${width}`)} ${width}w`).join(', ')

const IMAGE_SIZES = '360px'

const cards: CardStackItem[] = images.map((image, index) => ({
  id: index + 1,
  content: (
    <>
      <img
        src={image.src}
        srcSet={srcSet(image.src)}
        sizes={IMAGE_SIZES}
        alt={`Dashboard preview ${index + 1}`}
        loading='lazy'
        className='pointer-events-none size-full object-cover dark:hidden'
      />
      <img
        src={image.srcDark}
        srcSet={srcSet(image.srcDark)}
        sizes={IMAGE_SIZES}
        alt={`Dashboard preview ${index + 1}`}
        loading='lazy'
        className='pointer-events-none hidden size-full object-cover dark:block'
      />
    </>
  )
}))

// ADDED: same background as the chat card: a soft glow in the middle plus a dot pattern, both fading out toward the
// corners.
const DOT_SIZE = 20
const DOT_COLOR = 'color-mix(in srgb, var(--foreground) 14%, transparent)'
const GLOW_COLOR = 'color-mix(in srgb, var(--primary) 12%, transparent)'
const BG_FADE = 'radial-gradient(ellipse at center, black 45%, transparent 100%)'

const BG_STYLE: CSSProperties = {
  backgroundImage: `radial-gradient(ellipse 55% 50% at 50% 50%, ${GLOW_COLOR}, transparent 100%), radial-gradient(circle, ${DOT_COLOR} 1.2px, transparent 1.3px)`,
  backgroundSize: `100% 100%, ${DOT_SIZE}px ${DOT_SIZE}px`,
  backgroundPosition: 'center',
  maskImage: BG_FADE,
  WebkitMaskImage: BG_FADE
}

// The stack at its actual size: a 322px column (pt-15 pr-16 pl-8 around 226px-wide cards)
const STACK_WIDTH = 322
const STACK_PADDING = { top: 60, right: 64, left: 32 } // pt-15 pr-16 pl-8

// CHANGED: two sizes, like the chat card. One-row slots (1x1, 2x1, 3x1) show the stack at its actual size (scale 1);
// two-row slots (1x2, 2x2, 3x2) show it at LARGE_SCALE, which makes it ~360px tall, the same as the actual chat there.
// Either way FittedStack shrinks it if the slot is smaller, so it is never cut. FIT_MARGIN keeps a little air around it.
const LARGE_SCALE = 1.55
const LARGE_MIN_HEIGHT = 380 // slot height from which the large stack is used (same switch as the chat card)
const FIT_MARGIN = 16

// CHANGED: scaled by size, not by the CSS `scale` property. The column and its padding grow by `scale` and the cards
// follow (they are as wide as the column minus the padding), so the cards are laid out at their real size and the
// images stay sharp. At scale 1 this is exactly the original: a 322px column with pt-15 pr-16 pl-8.
const CardStackIllustration = ({ scale }: { scale: number }) => (
  <div
    className='shrink-0'
    style={{
      width: STACK_WIDTH * scale,
      paddingTop: STACK_PADDING.top * scale,
      paddingRight: STACK_PADDING.right * scale,
      paddingLeft: STACK_PADDING.left * scale
    }}
  >
    <DraggableCardStacking
      transformOrigin='bottom right'
      layout='fan'
      cards={cards}
      cardClassName='bg-card size-full overflow-hidden rounded-xl border shadow-sm'
    />
  </div>
)

// Fits the stack to the slot: `maxScale` when it fits, otherwise just enough smaller to fit. It measures the stack's
// size at scale 1 once the images have loaded (the measured height divided by the current scale, since everything
// grows in proportion), so the fit follows the real image ratio.
const FittedStack = ({ maxScale, width, height }: { maxScale: number; width: number; height: number }) => {
  const ref = useRef<HTMLDivElement>(null)
  const scaleRef = useRef(1)
  const [natural, setNatural] = useState<{ width: number; height: number } | null>(null)

  useEffect(() => {
    const element = ref.current?.firstElementChild as HTMLElement | null

    if (!element) return

    const observer = new ResizeObserver(() => {
      const next = { width: STACK_WIDTH, height: Math.round(element.offsetHeight / scaleRef.current) }

      setNatural(prev => (prev && prev.height === next.height ? prev : next))
    })

    observer.observe(element)

    return () => observer.disconnect()
  }, [])

  const scale =
    natural && width && height
      ? Math.min(maxScale, (width - FIT_MARGIN) / natural.width, (height - FIT_MARGIN) / natural.height)
      : 1

  scaleRef.current = scale

  return (
    <div
      ref={ref}
      className='relative flex shrink-0 items-center justify-center'
      style={natural ? undefined : { visibility: 'hidden' }}
    >
      <CardStackIllustration scale={scale} />
    </div>
  )
}

const useSlotSize = () => {
  const ref = useRef<HTMLDivElement>(null)
  const [slot, setSlot] = useState({ width: 0, height: 0 })

  useEffect(() => {
    const element = ref.current

    if (!element) return

    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect

      setSlot(prev => (prev.width === width && prev.height === height ? prev : { width, height }))
    })

    observer.observe(element)

    return () => observer.disconnect()
  }, [])

  return { ref, slot }
}

export type BentoCardProps = {
  title: string
  description: string
  illustrationPosition?: 'top' | 'bottom'
  className?: string
}

const BentoCard = ({ title, description, illustrationPosition = 'top', className }: BentoCardProps) => {
  const { ref, slot } = useSlotSize()
  const large = slot.height >= LARGE_MIN_HEIGHT

  const illustrationSlot = (
    <div ref={ref} className='relative flex min-h-0 flex-1 items-center justify-center overflow-hidden'>
      {/* ADDED: background, fills the whole slot and sits behind the stack (the stack is positioned, so it paints on top) */}
      <div className='pointer-events-none absolute inset-0' style={BG_STYLE} />
      <FittedStack maxScale={large ? LARGE_SCALE : 1} width={slot.width} height={slot.height} />
    </div>
  )

  return (
    <Card className={cn('size-full min-h-0 overflow-hidden', className)} data-stack={large ? 'large' : 'actual'}>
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
