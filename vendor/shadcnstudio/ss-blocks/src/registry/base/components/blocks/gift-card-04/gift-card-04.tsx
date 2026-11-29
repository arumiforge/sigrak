'use client'

// React Imports
import { useState } from 'react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'

type GiftCardOffer = {
  id: string
  title: string
  image: string
  imageAlt: string
  value: string
  description: string
  validUntil: string
  code: string
  isRedeemed?: boolean
}

const GIFT_CARDS: GiftCardOffer[] = [
  {
    id: 'essentials',
    title: 'Essentials Card',
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/ecommerce/gift-card/image-02.png',
    imageAlt: 'Everyday Essentials gift card artwork',
    value: '$25',
    description: 'Perfect for groceries, coffee runs, and everyday treats at any partner store.',
    validUntil: '2026-12-31',
    code: 'ESSN-25XK'
  },
  {
    id: 'style',
    title: 'Style & Fashion Card',
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/ecommerce/gift-card/image-04.png',
    imageAlt: 'Style and Fashion gift card artwork',
    value: '$50',
    description: 'Refresh a wardrobe with apparel, accessories, and footwear from top brands.',
    validUntil: '2026-11-30',
    code: 'STYL-50QM'
  },
  {
    id: 'tech',
    title: 'Tech & Gadgets Card',
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/ecommerce/gift-card/image-06.png',
    imageAlt: 'Tech and Gadgets gift card artwork',
    value: '$100',
    description: 'Redeemable on electronics, accessories, and the latest gadgets in store.',
    validUntil: '2026-10-15',
    code: 'TECH-100PZ',
    isRedeemed: true
  },
  {
    id: 'travel',
    title: 'Travel & Getaway Card',
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/ecommerce/gift-card/image-09.png',
    imageAlt: 'Travel and Getaway gift card artwork',
    value: '$200',
    description: 'Put it toward flights, stays, or a well-earned getaway with our travel partners.',
    validUntil: '2027-01-20',
    code: 'TRVL-200LR'
  }
]

const GiftCardTicket = ({ offer, copied, onCopy }: { offer: GiftCardOffer; copied: boolean; onCopy: () => void }) => {
  const validUntilLabel = new Date(offer.validUntil).toLocaleDateString('en-US', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  })

  return (
    <Card className='relative gap-0 overflow-hidden py-0 data-[used=true]:opacity-60' data-used={offer.isRedeemed}>
      <img
        src={`${offer.image}?width=400&format=auto`}
        alt={offer.imageAlt}
        loading='lazy'
        className='h-36 w-full object-cover transition-transform duration-300 hover:scale-105'
      />

      {offer.isRedeemed && (
        <Badge
          variant='secondary'
          className='absolute top-3 left-3 gap-1.5 bg-white/90 text-neutral-900 shadow-sm backdrop-blur dark:bg-neutral-900/80 dark:text-neutral-100'
        >
          <IconPlaceholder
            lucide='CheckIcon'
            tabler='IconCheck'
            hugeicons='Tick02Icon'
            phosphor='CheckIcon'
            remixicon='RiCheckLine'
            className='size-3'
          />
          Redeemed
        </Badge>
      )}

      <div className='flex'>
        <CardContent className='flex flex-1 flex-col gap-3 py-4'>
          <div>
            <h3 className='text-primary text-lg font-semibold text-balance'>{offer.title}</h3>
            <p className='text-muted-foreground mt-1 text-xs font-medium tracking-wide uppercase'>Card Value</p>
            <p className='text-primary text-3xl font-bold'>{offer.value}</p>
          </div>

          <p className='text-muted-foreground line-clamp-2 text-sm'>{offer.description}</p>

          <div className='text-muted-foreground mt-auto flex items-center gap-1.5 text-xs'>
            <IconPlaceholder
              lucide='CalendarIcon'
              tabler='IconCalendar'
              hugeicons='Calendar04Icon'
              phosphor='CalendarBlankIcon'
              remixicon='RiCalendarLine'
              className='size-3.5'
            />
            Valid till {validUntilLabel}
          </div>
        </CardContent>

        <div className='border-primary/40 flex w-9 shrink-0 items-center justify-center border-l border-dashed'>
          <span
            className='text-primary rotate-180 text-xs font-semibold tracking-widest'
            style={{ writingMode: 'vertical-rl' }}
          >
            {offer.code}
          </span>
        </div>
      </div>

      <CardContent className='border-t py-4'>
        <Button
          className='w-full gap-1.5'
          variant={copied ? 'secondary' : 'default'}
          disabled={offer.isRedeemed}
          onClick={onCopy}
          aria-label={
            offer.isRedeemed
              ? `Gift card code ${offer.code} already redeemed`
              : copied
                ? `Gift card code ${offer.code} copied`
                : `Copy gift card code ${offer.code}`
          }
        >
          {offer.isRedeemed ? 'Redeemed' : copied ? 'Copied' : 'Copy Code'}
          {copied ? (
            <IconPlaceholder
              lucide='CheckIcon'
              tabler='IconCheck'
              hugeicons='Tick02Icon'
              phosphor='CheckIcon'
              remixicon='RiCheckLine'
              className='size-3.5'
            />
          ) : (
            <IconPlaceholder
              lucide='CopyIcon'
              tabler='IconCopy'
              hugeicons='CopyIcon'
              phosphor='CopyIcon'
              remixicon='RiFileCopyLine'
              className='size-3.5'
            />
          )}
        </Button>
      </CardContent>
    </Card>
  )
}

const GiftCard = () => {
  const [copiedId, setCopiedId] = useState<string | null>(null)

  const handleCopy = async (offer: GiftCardOffer) => {
    if (offer.isRedeemed) return

    try {
      await navigator.clipboard.writeText(offer.code)
      setCopiedId(offer.id)
      setTimeout(() => setCopiedId(current => (current === offer.id ? null : current)), 2000)
    } catch (err) {
      console.error('Failed to copy gift card code: ', err)
    }
  }

  return (
    <div>
      <div className='mx-auto mb-10 max-w-2xl space-y-4 text-center sm:mb-16'>
        <h2 className='text-2xl font-semibold sm:text-3xl lg:text-4xl'>Gift Cards Worth Sharing</h2>
        <p className='text-muted-foreground text-lg'>
          Pick a digital gift card, copy the code, and send it to someone who deserves a treat.
        </p>
      </div>

      <div className='grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4'>
        {GIFT_CARDS.map(offer => (
          <GiftCardTicket
            key={offer.id}
            offer={offer}
            copied={copiedId === offer.id}
            onCopy={() => handleCopy(offer)}
          />
        ))}
      </div>
    </div>
  )
}

export default GiftCard
