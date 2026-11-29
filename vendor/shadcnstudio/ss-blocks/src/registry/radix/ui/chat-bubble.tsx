'use client'

import * as React from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'

export type ChatBubbleContext<TPage extends string> = {
  activePage: TPage
  canGoBack: boolean
  open: boolean
  setOpen: (open: boolean) => void
  goToPage: (page: TPage) => void
  goBack: () => void
  reset: () => void
  close: () => void
}

export type ChatBubblePage<TPage extends string> = {
  id: TPage
  title: React.ReactNode
  icon: React.ReactNode
  hideHeader?: boolean
  hideBackButton?: boolean
  renderHeaderAction?: (ctx: ChatBubbleContext<TPage>) => React.ReactNode
  render: (ctx: ChatBubbleContext<TPage>) => React.ReactNode
}

type ChatBubbleProps<TPage extends string> = {
  pages: Array<ChatBubblePage<TPage>>
  initialPage: TPage
  triggerLabel?: string
  triggerClassName?: string
  contentClassName?: string
  side?: React.ComponentProps<typeof PopoverContent>['side']
  align?: React.ComponentProps<typeof PopoverContent>['align']
}

// Must match PopoverContent `duration-500` so page reset happens after close animation.
const CLOSE_ANIMATION_MS = 500

function ChatBubble<TPage extends string>({
  pages,
  initialPage,
  triggerLabel = 'Chat bubble',
  triggerClassName,
  contentClassName,
  side = 'top',
  align = 'end'
}: ChatBubbleProps<TPage>) {
  const [open, setOpen] = React.useState(true)
  const [history, setHistory] = React.useState<TPage[]>([initialPage])
  const iconRef = React.useRef<HTMLSpanElement>(null)
  const resetTimerRef = React.useRef<ReturnType<typeof setTimeout>>(undefined)

  const activePage = history[history.length - 1] ?? initialPage

  const pageMap = React.useMemo(() => {
    return new Map(pages.map(page => [page.id, page]))
  }, [pages])

  const currentPage = pageMap.get(activePage) ?? pages[0]

  const reset = React.useCallback(() => {
    setHistory([initialPage])
  }, [initialPage])

  const clearResetTimer = React.useCallback(() => {
    if (resetTimerRef.current) {
      clearTimeout(resetTimerRef.current)
      resetTimerRef.current = undefined
    }
  }, [])

  const scheduleReset = React.useCallback(() => {
    clearResetTimer()

    const prefersReducedMotion =
      typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

    resetTimerRef.current = setTimeout(
      () => {
        reset()
        resetTimerRef.current = undefined
      },
      prefersReducedMotion ? 0 : CLOSE_ANIMATION_MS
    )
  }, [clearResetTimer, reset])

  React.useEffect(() => clearResetTimer, [clearResetTimer])

  const goToPage = React.useCallback((page: TPage) => {
    setHistory(prev => (prev[prev.length - 1] === page ? prev : [...prev, page]))
  }, [])

  const goBack = React.useCallback(() => {
    setHistory(prev => (prev.length > 1 ? prev.slice(0, -1) : prev))
  }, [])

  const close = React.useCallback(() => {
    setOpen(false)
    scheduleReset()
  }, [scheduleReset])

  const canGoBack = history.length > 1

  const ctx = React.useMemo(() => {
    const context: ChatBubbleContext<TPage> = {
      activePage,
      canGoBack,
      open,
      setOpen,
      goToPage,
      goBack,
      reset,
      close
    }

    return context
  }, [activePage, canGoBack, open, setOpen, goToPage, goBack, reset, close])

  const handleOpenChange = React.useCallback(
    (nextOpen: boolean, details?: { reason?: string; cancel?: () => void }) => {
      if (!nextOpen && details?.reason === 'outside-press') {
        details.cancel?.()
        setOpen(true)

        return
      }

      setOpen(nextOpen)

      if (!nextOpen) {
        scheduleReset()
      } else {
        clearResetTimer()
      }
    },
    [scheduleReset, clearResetTimer]
  )

  React.useEffect(() => {
    const node = iconRef.current

    if (!node || typeof window === 'undefined') {
      return
    }

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return
    }

    node.animate(
      [
        { opacity: 0, transform: 'rotate(-45deg) scale(0.9)' },
        { opacity: 1, transform: 'rotate(0deg) scale(1)' }
      ],
      {
        duration: 220,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)'
      }
    )
  }, [activePage])

  if (!currentPage) {
    return null
  }

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>
        <Button size='icon' className={triggerClassName}>
          <span ref={iconRef}>{currentPage.icon}</span>
          <span className='sr-only'>{triggerLabel}</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent
        side={side}
        align={align}
        sideOffset={16}
        className={cn(
          'data-open:zoom-in-0! data-closed:zoom-out-0! ring-border w-80 origin-bottom-right overflow-hidden p-0 shadow-none duration-500 ease-in-out',
          contentClassName
        )}
      >
        <div className='grid'>
          {!currentPage.hideHeader && (
            <div className='flex items-center justify-between px-4 py-3.5'>
              <div className='flex items-center gap-2'>
                {!currentPage.hideBackButton && canGoBack && (
                  <Button variant='ghost' size='icon' onClick={goBack}>
                    <IconPlaceholder
                      lucide='ChevronLeftIcon'
                      tabler='IconChevronLeft'
                      hugeicons='ArrowLeft02Icon'
                      phosphor='ArrowsOutSimpleIcon'
                      remixicon='RiExpandDiagonalLine'
                      className='size-6'
                    />
                    <span className='sr-only'>Back</span>
                  </Button>
                )}
                <span className='font-medium'>{currentPage.title}</span>
              </div>

              {currentPage.renderHeaderAction && <RenderSlot render={currentPage.renderHeaderAction} ctx={ctx} />}
            </div>
          )}
          <RenderSlot render={currentPage.render} ctx={ctx} />
        </div>
      </PopoverContent>
    </Popover>
  )
}

function RenderSlot<TPage extends string>({
  render,
  ctx
}: {
  render: (ctx: ChatBubbleContext<TPage>) => React.ReactNode
  ctx: ChatBubbleContext<TPage>
}) {
  return <>{render(ctx)}</>
}

export { ChatBubble }
