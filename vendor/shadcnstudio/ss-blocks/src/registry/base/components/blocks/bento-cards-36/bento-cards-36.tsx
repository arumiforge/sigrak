'use client'

// React Imports
import { useEffect, useRef, useState } from 'react'

// Third-party Imports
import { AnimatePresence, motion } from 'motion/react'

// Component Imports
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Card, CardContent, CardDescription, CardTitle } from '@/components/ui/card'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Marquee } from '@/components/shadcn-studio/illustrations/marquee/marquee'
import { MotionPreset } from '@/components/ui/motion-preset'

// Util Imports
import { cn } from '@/lib/utils'

type Payment = {
  time: string
  name: string
  avatar: string
  initials: string
  amount: string
  value: number
}

const avatarBase = 'https://cdn.shadcnstudio.com/ss-assets/landing-page/templates-page/skillsphere/images/cta-section'

const payments: Payment[] = [
  {
    time: '09:15',
    name: 'Riley Smith',
    avatar: `${avatarBase}/cta-avtar-1.png`,
    initials: 'RS',
    amount: '$2,000',
    value: 2000
  },
  {
    time: '11:45',
    name: 'Taylor Morgan',
    avatar: `${avatarBase}/cta-avtar-2.png`,
    initials: 'TM',
    amount: '$2,200',
    value: 2200
  },
  {
    time: '14:45',
    name: 'Alex Thomas',
    avatar: `${avatarBase}/cta-avtar-3.png`,
    initials: 'AT',
    amount: '$1,500',
    value: 1500
  },
  {
    time: '19:15',
    name: 'Jamie Parker',
    avatar: `${avatarBase}/cta-avtar-4.png`,
    initials: 'JP',
    amount: '$800',
    value: 800
  },
  {
    time: '18:30',
    name: 'Casey Reynolds',
    avatar: `${avatarBase}/cta-avtar-5.png`,
    initials: 'CR',
    amount: '$750',
    value: 750
  },
  {
    time: '09:15',
    name: 'Jordan Lee',
    avatar: `${avatarBase}/cta-avtar-6.png`,
    initials: 'JL',
    amount: '$3,250',
    value: 3250
  }
]

const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })

// Same speed for every row (like your Marquee06); each row starts from a different payment
const ROWS = 3
const MARQUEE_DURATION = 30
const rotate = <T,>(list: T[], by: number) => [...list.slice(by), ...list.slice(0, by)]

const PaymentItem = ({ payment, compact }: { payment: Payment; compact: boolean }) => (
  <div
    className={cn(
      'flex items-center gap-3 rounded-xl border py-1.5 pr-3 pl-2 hover:shadow-md',
      compact ? 'w-64 py-1' : 'w-70'
    )}
  >
    <Avatar className={cn('rounded-[12px] after:border-0', compact ? 'size-8' : 'size-9.5')}>
      <AvatarImage src={payment.avatar} alt={payment.name} loading='lazy' className='rounded-[12px]' />
      <AvatarFallback className='text-xs'>{payment.initials}</AvatarFallback>
    </Avatar>
    <div className='flex flex-1 flex-col items-start gap-0.5'>
      <span className='text-muted-foreground text-xs font-light'>{payment.time}</span>
      <span className='text-sm'>{payment.name}</span>
    </div>
    <span className='text-green-600 dark:text-green-400'>{payment.amount}</span>
  </div>
)

// pauseOnHover: hovering a row stops it
const PaymentRow = ({ items, reverse, compact }: { items: Payment[]; reverse: boolean; compact: boolean }) => (
  <Marquee pauseOnHover reverse={reverse} duration={MARQUEE_DURATION} gap={0.5} className='px-1 py-1'>
    {items.map((payment, index) => (
      <PaymentItem key={`${payment.name}-${index}`} payment={payment} compact={compact} />
    ))}
  </Marquee>
)

const LandingPayments = () => {
  const [index, setIndex] = useState(0)

  useEffect(() => {
    const id = setInterval(() => setIndex(current => (current + 1) % payments.length), 3000)

    return () => clearInterval(id)
  }, [])

  const payment = payments[index]
  const total = payments.slice(0, index + 1).reduce((sum, item) => sum + item.value, 0)

  return (
    <div className='mx-auto grid w-full max-w-190 shrink-0 gap-3 @lg:grid-cols-[1fr_1.4fr]'>
      <div className='bg-muted/40 flex flex-col gap-1.5 rounded-2xl border px-4 py-3'>
        <span className='text-muted-foreground flex items-center gap-2 text-xs'>
          <span className='relative flex size-2'>
            <span className='absolute inline-flex size-full animate-ping rounded-full bg-green-500/60' />
            <span className='relative inline-flex size-2 rounded-full bg-green-500' />
          </span>
          Received today
        </span>
        <AnimatePresence mode='wait' initial={false}>
          <motion.span
            key={total}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
            className='text-2xl font-semibold tabular-nums'
          >
            {currency.format(total)}
          </motion.span>
        </AnimatePresence>
        <span className='text-muted-foreground text-xs'>
          {index + 1} of {payments.length} payments
        </span>
      </div>

      <div className='bg-card flex flex-col gap-2 rounded-2xl border px-4 py-3'>
        <span className='text-muted-foreground text-xs'>Just landed</span>
        <AnimatePresence mode='wait' initial={false}>
          <motion.div
            key={payment.name}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25 }}
            className='flex items-center gap-3'
          >
            <Avatar className='size-9.5 rounded-[12px] after:border-0'>
              <AvatarImage src={payment.avatar} alt={payment.name} loading='lazy' className='rounded-[12px]' />
              <AvatarFallback className='text-xs'>{payment.initials}</AvatarFallback>
            </Avatar>
            <div className='flex min-w-0 flex-1 flex-col gap-0.5'>
              <span className='truncate text-sm font-medium'>{payment.name}</span>
              <span className='text-muted-foreground flex items-center gap-1 text-xs'>
                <IconPlaceholder
                  lucide='CircleCheckIcon'
                  tabler='IconCircleCheck'
                  hugeicons='CheckmarkCircle02Icon'
                  phosphor='CheckCircleIcon'
                  remixicon='RiCheckboxCircleFill'
                  className='size-3.5 text-green-600 dark:text-green-400'
                />
                Settled · {payment.time}
              </span>
            </div>
            <span className='text-lg font-semibold text-green-600 tabular-nums dark:text-green-400'>
              {payment.amount}
            </span>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}

const useSlotLayout = () => {
  const ref = useRef<HTMLDivElement>(null)
  const [layout, setLayout] = useState({ tall: false, compact: false })

  useEffect(() => {
    const el = ref.current

    if (!el) return

    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect
      const tall = height >= 380

      setLayout({ tall, compact: !tall && width < 380 })
    })

    observer.observe(el)

    return () => observer.disconnect()
  }, [])

  return { ref, ...layout }
}

export type BentoCardProps = {
  title: string
  description: string
  illustrationPosition?: 'top' | 'bottom'
  className?: string
}

const BentoCard = ({ title, description, illustrationPosition = 'top', className }: BentoCardProps) => {
  const { ref, tall, compact } = useSlotLayout()

  const illustrationSlot = (
    <div
      ref={ref}
      aria-hidden='true'
      className='flex min-h-0 flex-1 flex-col justify-center gap-6 overflow-hidden @2xl:gap-8'
    >
      <MotionPreset fade slide={{ direction: 'down', offset: 35 }} delay={0.3} transition={{ duration: 0.5 }}>
        {/* fades on both sides; the rows always use the full width of the card */}
        <div className='flex w-full flex-col gap-1 mask-[linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]'>
          {Array.from({ length: ROWS }).map((_, index) => (
            <PaymentRow
              key={index}
              items={rotate(payments, (index * 2) % payments.length)}
              reverse={index % 2 === 0}
              compact={compact}
            />
          ))}
        </div>
      </MotionPreset>

      {tall && <LandingPayments />}
    </div>
  )

  return (
    <Card className={cn('@container size-full min-h-0 overflow-hidden', className)}>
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
