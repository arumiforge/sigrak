import type { ReactNode } from 'react'

import { cn } from '@/lib/utils'

export const cardCls = 'w-full max-w-[290px] rounded-2xl border bg-card text-card-foreground shadow-sm'

export const Chip = ({ children, className }: { children: ReactNode; className?: string }) => (
  <span className={cn('bg-primary/10 text-primary rounded-md px-2 py-0.5 text-[11px] font-medium', className)}>
    {children}
  </span>
)

export const MiniAvatar = ({ initial, className }: { initial: string; className?: string }) => (
  <span
    className={cn(
      'grid size-6 shrink-0 place-items-center rounded-full text-[11px] font-semibold text-white',
      className
    )}
  >
    {initial}
  </span>
)

export const Tick = ({ checked }: { checked: boolean }) => (
  <span
    aria-hidden
    className={cn(
      'grid size-[18px] shrink-0 place-items-center rounded-[5px] border-[1.5px]',
      checked ? 'border-primary bg-primary text-primary-foreground' : 'border-muted-foreground/60 bg-card'
    )}
  >
    {checked && (
      <svg
        viewBox='0 0 12 12'
        className='size-3'
        fill='none'
        stroke='currentColor'
        strokeWidth={2}
        strokeLinecap='round'
        strokeLinejoin='round'
      >
        <path d='M2.5 6.5l2.5 2.5 4.5-5' />
      </svg>
    )}
  </span>
)
