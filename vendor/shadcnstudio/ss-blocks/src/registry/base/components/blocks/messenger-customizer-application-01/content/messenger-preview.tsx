'use client'

// React Imports
import { cloneElement, useEffect, useRef, useState } from 'react'
import type { CSSProperties, ReactElement } from 'react'

// Third-party Imports
import { useTheme } from 'next-themes'

// Type Imports
import type {
  MessengerAppearance,
  MessengerContent
} from '@/components/shadcn-studio/blocks/messenger-customizer-application-01/messenger-customizer-application-01'

// Component Imports
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  launcherIconMap,
  launcherIconSizeClass,
  launcherShapeClass,
  launcherSizeClass,
  panelRadiusClass,
  readableForeground
} from '@/components/shadcn-studio/blocks/messenger-customizer-application-01/messenger-customizer-application-01'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { cn } from '@/lib/utils'
import Logo from '@/assets/svg/logo'

// Explicit surface palette so the preview renders its chosen theme regardless of
// the page's current theme (a `.dark` cascade can't force light inside a dark page).
const SURFACE = {
  light: {
    '--mp-page': '#f4f4f5',
    '--mp-card': '#ffffff',
    '--mp-muted': '#f4f4f5',
    '--mp-fg': '#18181b',
    '--mp-muted-fg': '#71717a',
    '--mp-border': '#e4e4e7'
  },
  dark: {
    '--mp-page': '#0c0c0e',
    '--mp-card': '#161618',
    '--mp-muted': '#232326',
    '--mp-fg': '#fafafa',
    '--mp-muted-fg': '#a1a1aa',
    '--mp-border': '#2a2a2e'
  }
} as const

// Launcher pixel heights per size — used to sit the panel just above the launcher.
const LAUNCHER_PX: Record<'sm' | 'md' | 'lg', number> = { sm: 44, md: 52, lg: 60 }

type MessengerPreviewProps = {
  appearance: MessengerAppearance
  content: MessengerContent
}

const MessengerPreview = ({ appearance, content }: MessengerPreviewProps) => {
  const { resolvedTheme } = useTheme()
  const [open, setOpen] = useState(true)
  const launcherIconRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const node = launcherIconRef.current

    if (!node || typeof window === 'undefined' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    node.animate(
      [
        { opacity: 0, transform: 'rotate(-45deg) scale(0.9)' },
        { opacity: 1, transform: 'rotate(0deg) scale(1)' }
      ],
      { duration: 220, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
    )
  }, [open, appearance.launcherIcon])

  const isDark = appearance.theme === 'dark' || (appearance.theme === 'system' && resolvedTheme === 'dark')
  const accent = appearance.accentColor
  const accentFg = readableForeground(accent)

  const headerColor =
    appearance.headerText === 'auto' ? accentFg : appearance.headerText === 'black' ? '#0a0a0a' : '#ffffff'

  const launcherIcon = launcherIconMap[appearance.launcherIcon]
  const iconSize = launcherIconSizeClass[appearance.launcherSize]
  const onLeft = appearance.position === 'left'

  // Clamp spacing so large values don't push the widget out of the small frame.
  const side = Math.min(Math.max(appearance.sideSpacing, 0), 40)
  const bottom = Math.min(Math.max(appearance.bottomSpacing, 0), 40)
  const launcherPx = LAUNCHER_PX[appearance.launcherSize]

  const surfaceVars = SURFACE[isDark ? 'dark' : 'light'] as unknown as CSSProperties
  const posSide: CSSProperties = onLeft ? { left: side } : { right: side }

  const headerStyle: CSSProperties =
    appearance.background === 'gradient'
      ? { backgroundImage: `linear-gradient(135deg, ${accent}, ${accent}b3)`, color: headerColor }
      : { backgroundColor: accent, color: headerColor }

  const inputStyle: CSSProperties = {
    backgroundColor: 'var(--mp-card)',
    borderColor: 'var(--mp-border)',
    color: 'var(--mp-fg)'
  }

  const spaceItems = [
    content.spaces.home && {
      key: 'home',
      label: 'Home',
      icon: (
        <IconPlaceholder
          lucide='HomeIcon'
          tabler='IconHome'
          hugeicons='Home03Icon'
          phosphor='HouseIcon'
          remixicon='RiHome4Line'
        />
      )
    },
    content.spaces.messages && {
      key: 'messages',
      label: 'Messages',
      icon: launcherIconMap.chat
    },
    content.spaces.help && {
      key: 'help',
      label: 'Help',
      icon: launcherIconMap.help
    }
  ].filter(Boolean) as { key: string; label: string; icon: ReactElement<{ className?: string }> }[]

  const visibleLinks = content.externalLinks.filter(link => link.label.trim())

  return (
    <div className='space-y-3'>
      <div className='text-muted-foreground flex items-center justify-between px-1 text-xs'>
        <span className='font-medium'>Live preview</span>
        <Button variant='ghost' size='sm' className='h-7' onClick={() => setOpen(prev => !prev)}>
          {open ? 'Hide widget' : 'Show widget'}
        </Button>
      </div>

      <div
        style={{ ...surfaceVars, backgroundColor: 'var(--mp-page)' }}
        className='relative h-175 overflow-hidden rounded-2xl border sm:h-190'
      >
        {/* Faux site chrome so the widget reads as an in-context overlay */}
        <div className='flex items-center gap-1.5 border-b border-[color:var(--mp-border)] px-4 py-3'>
          <span className='size-2.5 rounded-full bg-red-400/70' />
          <span className='size-2.5 rounded-full bg-amber-400/70' />
          <span className='size-2.5 rounded-full bg-green-400/70' />
        </div>

        {open && (
          <div
            style={{
              backgroundColor: 'var(--mp-card)',
              color: 'var(--mp-fg)',
              ...posSide,
              bottom: bottom + launcherPx + 12
            }}
            className={cn(
              'animate-in fade-in zoom-in-95 absolute flex max-h-140 w-[90%] flex-col overflow-hidden border border-[color:var(--mp-border)] shadow-xl duration-300 md:max-h-157.5 md:w-95 lg:w-100',
              onLeft ? 'origin-bottom-left' : 'origin-bottom-right',
              panelRadiusClass[appearance.cornerRadius]
            )}
          >
            <div style={headerStyle} className='shrink-0 space-y-3 p-4'>
              <div className='flex items-start justify-between'>
                <div className='flex items-center gap-2'>
                  <Avatar className='shrink-0 overflow-hidden rounded-lg after:rounded-lg'>
                    {content.logoUrl && <AvatarImage src={content.logoUrl} alt='Brand logo' />}
                    <AvatarFallback>
                      <Logo className='size-full' />
                    </AvatarFallback>
                  </Avatar>
                  <span className='text-sm font-medium'>{content.brandName}</span>
                </div>
                {appearance.showTeammateAvatars && (
                  <span className='flex size-7 items-center justify-center rounded-full bg-black/15'>
                    <IconPlaceholder
                      lucide='UserRoundIcon'
                      tabler='IconUser'
                      hugeicons='UserIcon'
                      phosphor='UserIcon'
                      remixicon='RiUserLine'
                      className='size-4'
                    />
                  </span>
                )}
              </div>
              <div className='space-y-0.5'>
                <p className='text-xl font-semibold'>{content.greetingHeadline}</p>
                <p className='text-sm opacity-90'>{content.greetingSubtitle}</p>
              </div>
            </div>

            <div className='min-h-0 flex-1 space-y-3 overflow-y-auto p-4'>
              {content.teamIntro && (
                <p style={{ color: 'var(--mp-muted-fg)' }} className='text-xs'>
                  {content.teamIntro}
                </p>
              )}

              <div
                style={{ backgroundColor: 'var(--mp-muted)' }}
                className='flex items-center justify-between gap-2 rounded-xl border border-[color:var(--mp-border)] p-3'
              >
                <div>
                  <p className='text-sm font-medium'>{content.conversationButtonText}</p>
                  <p style={{ color: 'var(--mp-muted-fg)' }} className='text-xs'>
                    {content.replyTimeText}
                  </p>
                </div>
                <IconPlaceholder
                  lucide='SendIcon'
                  tabler='IconSend'
                  hugeicons='SentIcon'
                  phosphor='PaperPlaneTiltIcon'
                  remixicon='RiSendPlaneLine'
                  style={{ color: accent }}
                  className='size-5 shrink-0'
                />
              </div>

              {content.showKbSearch && (
                <div className='relative'>
                  <IconPlaceholder
                    lucide='SearchIcon'
                    tabler='IconSearch'
                    hugeicons='SearchIcon'
                    phosphor='MagnifyingGlassIcon'
                    remixicon='RiSearchLine'
                    style={{ color: 'var(--mp-muted-fg)' }}
                    className='pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2'
                  />
                  <Input readOnly placeholder='Search for help' style={inputStyle} className='pl-9' />
                </div>
              )}

              {visibleLinks.length > 0 && (
                <div
                  style={{ backgroundColor: 'var(--mp-card)' }}
                  className='divide-y divide-[color:var(--mp-border)] overflow-hidden rounded-xl border border-[color:var(--mp-border)]'
                >
                  {visibleLinks.map(link => (
                    <div key={link.id} className='flex items-center justify-between gap-2 px-3 py-2.5 text-sm'>
                      <span className='truncate'>{link.label}</span>
                      <IconPlaceholder
                        lucide='ExternalLinkIcon'
                        tabler='IconExternalLink'
                        hugeicons='LinkSquare02Icon'
                        phosphor='ArrowSquareOutIcon'
                        remixicon='RiExternalLinkLine'
                        style={{ color: 'var(--mp-muted-fg)' }}
                        className='size-4 shrink-0'
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className='shrink-0 border-t border-[color:var(--mp-border)] p-3'>
              <div className='flex items-center gap-2'>
                <Input readOnly placeholder='Write a message…' style={inputStyle} className='h-9' />
                <Button
                  size='icon'
                  style={{ backgroundColor: accent, color: accentFg }}
                  className='size-9 shrink-0'
                  aria-label='Send'
                >
                  <IconPlaceholder
                    lucide='SendIcon'
                    tabler='IconSend'
                    hugeicons='SentIcon'
                    phosphor='PaperPlaneTiltIcon'
                    remixicon='RiSendPlaneLine'
                    className='size-4'
                  />
                </Button>
              </div>
              {content.showPoweredBy && (
                <p style={{ color: 'var(--mp-muted-fg)' }} className='mt-2 text-center text-[11px]'>
                  Powered by {content.brandName}
                </p>
              )}
            </div>

            {spaceItems.length > 1 && (
              <div
                style={{ backgroundColor: 'var(--mp-card)' }}
                className='flex shrink-0 border-t border-[color:var(--mp-border)]'
              >
                {spaceItems.map((space, index) => (
                  <div
                    key={space.key}
                    style={{ color: index === 0 ? accent : 'var(--mp-muted-fg)' }}
                    className='flex flex-1 flex-col items-center gap-1 py-2 text-[11px] font-medium'
                  >
                    {cloneElement(space.icon, { className: 'size-5' })}
                    {space.label}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {content.showLauncher ? (
          <Button
            onClick={() => setOpen(prev => !prev)}
            style={{ backgroundColor: accent, color: accentFg, ...posSide, bottom }}
            className={cn(
              'absolute p-0 shadow-lg',
              launcherShapeClass[appearance.launcherShape],
              launcherSizeClass[appearance.launcherSize]
            )}
            aria-label={open ? 'Close messenger' : 'Open messenger'}
          >
            <span ref={launcherIconRef} className={cn('inline-flex', iconSize)}>
              {open ? (
                <IconPlaceholder
                  lucide='ChevronDownIcon'
                  tabler='IconChevronDown'
                  hugeicons='ArrowDown01Icon'
                  phosphor='CaretDownIcon'
                  remixicon='RiArrowDownSLine'
                />
              ) : (
                cloneElement(launcherIcon, { className: iconSize })
              )}
            </span>
          </Button>
        ) : (
          !open && (
            <p className='text-muted-foreground absolute inset-x-0 bottom-4 text-center text-xs'>
              Launcher hidden — visitors can’t open the Messenger.
            </p>
          )
        )}
      </div>
    </div>
  )
}

export default MessengerPreview
