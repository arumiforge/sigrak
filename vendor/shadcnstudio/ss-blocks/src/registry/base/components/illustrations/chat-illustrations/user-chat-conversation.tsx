'use client'

import * as React from 'react'
import { useEffect, useState } from 'react'

import { AnimatePresence, motion } from 'motion/react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Avatar, AvatarBadge, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

import { cn } from '@/lib/utils'

export interface UserChatMessage {
  id: string | number
  sender: 'me' | 'them'
  text: string
  time: string
  read?: boolean
}

const GRADIENT_BG = 'bg-[linear-gradient(90deg,#ff4242,#a1ff42,#42a1ff,#42d0ff,#a142ff)]'

const MESSAGE_INTERVAL = 1400
const LOOP_RESET_DELAY = 3200
const TYPING_PRE_DELAY = 700

const MESSAGE_TRANSITION = {
  duration: 0.5,
  ease: 'easeOut' as const,
  layout: { duration: 0.4, ease: 'easeInOut' as const }
}

export interface UserChatConversationProps extends React.HTMLAttributes<HTMLDivElement> {
  contactName: string
  status?: string
  messages: UserChatMessage[]
  avatarSrc?: string
  gradient?: boolean
  isometric?: boolean
  typingIndicator?: boolean
  instant?: boolean
  showHeader?: boolean
  showFooter?: boolean
  messagesHeightClassName?: string
  messagesGapClassName?: string
}

const UserChatConversation = (props: UserChatConversationProps) => {
  const {
    contactName,
    status = 'Online',
    messages,
    avatarSrc,
    gradient = false,
    isometric = false,
    typingIndicator = false,
    instant = false,
    showHeader = true,
    showFooter = true,
    messagesHeightClassName = 'h-52',
    messagesGapClassName = 'gap-3',
    className,
    ...rest
  } = props

  const [visibleCount, setVisibleCount] = useState(instant ? messages.length : 0)
  const [typing, setTyping] = useState(false)

  const [isometricScale, setIsometricScale] = useState(0.9)

  useEffect(() => {
    if (!isometric) return

    const mdQuery = window.matchMedia('(min-width: 640px) and (max-width: 1023px)')
    const lgQuery = window.matchMedia('(min-width: 1024px)')

    const update = () => setIsometricScale(lgQuery.matches ? 0.9 : mdQuery.matches ? 0.75 : 0.72)

    update()
    mdQuery.addEventListener('change', update)
    lgQuery.addEventListener('change', update)

    return () => {
      mdQuery.removeEventListener('change', update)
      lgQuery.removeEventListener('change', update)
    }
  }, [isometric])

  useEffect(() => {
    if (instant) return

    if (visibleCount >= messages.length) {
      const timer = setTimeout(() => setVisibleCount(0), LOOP_RESET_DELAY)

      return () => clearTimeout(timer)
    }

    const nextMessage = messages[visibleCount]

    if (typingIndicator && nextMessage?.sender === 'them' && !typing) {
      const timer = setTimeout(() => setTyping(true), TYPING_PRE_DELAY)

      return () => clearTimeout(timer)
    }

    const timer = setTimeout(() => {
      setTyping(false)
      setVisibleCount(count => count + 1)
    }, MESSAGE_INTERVAL)

    return () => clearTimeout(timer)
  }, [instant, messages, typing, typingIndicator, visibleCount])

  const visibleMessages = instant ? messages : messages.slice(0, visibleCount)

  const messageInitial = isometric ? { opacity: 0, scale: 0.9 } : { opacity: 0, y: 12 }
  const messageExit = isometric ? { opacity: 0, scale: 0.9 } : { opacity: 0, y: -6 }

  const isometricMotionProps = isometric
    ? {
        initial: { opacity: 0, rotateX: 0, rotateZ: 0, scale: isometricScale * 0.71 },
        animate: { opacity: 1, rotateX: 40, rotateZ: -45, scale: isometricScale },
        transition: { duration: 0.8, ease: 'easeOut' as const },
        style: { transformStyle: 'preserve-3d' as const }
      }
    : { initial: false as const, animate: undefined, transition: undefined, style: undefined }

  return (
    <div
      className={cn('relative isolate inline-flex h-fit items-center justify-center self-start', className)}
      {...rest}
    >
      <motion.div
        aria-hidden='true'
        {...isometricMotionProps}
        className='border-foreground/10 bg-muted/40 absolute -inset-2 -z-10 rounded-3xl border backdrop-blur-sm'
      />

      {gradient && (
        <>
          <div
            aria-hidden='true'
            className={cn(
              'absolute inset-x-[2px] -bottom-[2px] -z-10 h-[26px] w-full rounded-full opacity-[0.38] blur-[17px]',
              GRADIENT_BG
            )}
          />
          <div
            aria-hidden='true'
            className={cn(
              'absolute inset-x-3 bottom-px -z-10 h-2.5 w-full rounded-full opacity-[0.26] blur-[9px]',
              GRADIENT_BG
            )}
          />
        </>
      )}

      <motion.div
        {...isometricMotionProps}
        className='bg-card relative w-75 divide-y overflow-hidden rounded-2xl border shadow-md md:w-70 lg:w-80'
      >
        {showHeader && (
          <div className='flex items-center gap-3 px-4 py-3'>
            <Avatar className='ring-border ring-2'>
              {avatarSrc && <AvatarImage src={avatarSrc} alt={contactName} />}
              <AvatarFallback className='bg-muted text-muted-foreground'>
                <IconPlaceholder
                  lucide='UserIcon'
                  tabler='IconUser'
                  hugeicons='User02Icon'
                  phosphor='UserIcon'
                  remixicon='RiUserLine'
                  className='size-4'
                />
              </AvatarFallback>
              <AvatarBadge className='ring-background bg-primary' />
            </Avatar>
            <div>
              <p className='text-sm font-semibold'>{contactName}</p>
              <p className='text-primary text-xs'>{status}</p>
            </div>
          </div>
        )}

        <div
          className={cn('flex flex-col justify-end overflow-hidden p-4', messagesHeightClassName, messagesGapClassName)}
        >
          <AnimatePresence initial={false}>
            {visibleMessages.map(message => (
              <motion.div
                key={message.id}
                layout
                initial={messageInitial}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={messageExit}
                transition={MESSAGE_TRANSITION}
                className={cn('flex flex-col gap-1', {
                  'items-end': message.sender === 'me',
                  'items-start': message.sender === 'them'
                })}
              >
                <div
                  className={cn('max-w-57 rounded-2xl px-3 py-2 text-xs', {
                    'bg-primary text-primary-foreground rounded-br-sm': message.sender === 'me',
                    'bg-muted text-foreground rounded-bl-sm': message.sender === 'them'
                  })}
                >
                  {message.text}
                </div>
                <div className='text-muted-foreground flex items-center gap-1 text-[10px]'>
                  <span>{message.time}</span>
                  {message.sender === 'me' && message.read && (
                    <IconPlaceholder
                      lucide='CheckCheckIcon'
                      tabler='IconChecks'
                      hugeicons='TickDouble02Icon'
                      phosphor='ChecksIcon'
                      remixicon='RiCheckDoubleLine'
                      className='size-3'
                    />
                  )}
                </div>
              </motion.div>
            ))}

            {typing && (
              <motion.div
                key='typing-indicator'
                layout
                initial={messageInitial}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={messageExit}
                transition={MESSAGE_TRANSITION}
                className='flex items-start'
              >
                <div className='bg-muted flex items-center gap-1 rounded-2xl rounded-bl-sm px-3 py-2.5'>
                  {[0, 1, 2].map(dot => (
                    <motion.span
                      key={dot}
                      className='bg-muted-foreground size-1.5 rounded-full'
                      animate={{ opacity: [0.3, 1, 0.3] }}
                      transition={{ duration: 1, repeat: Infinity, delay: dot * 0.15, ease: 'easeInOut' }}
                    />
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {showFooter && (
          <div className='flex items-center gap-2 p-3'>
            <Input
              tabIndex={-1}
              placeholder='Type a message...'
              className='bg-muted h-9 rounded-full border-0 px-4 text-xs'
            />
            <Button
              size='icon'
              tabIndex={-1}
              className='bg-primary text-primary-foreground hover:bg-primary/90 size-9 shrink-0 rounded-full'
            >
              <IconPlaceholder
                lucide='ArrowUpIcon'
                tabler='IconArrowUp'
                hugeicons='ArrowUp02Icon'
                phosphor='ArrowUpIcon'
                remixicon='RiArrowUpLine'
                className='size-4'
              />
            </Button>
          </div>
        )}
      </motion.div>
    </div>
  )
}

export default UserChatConversation
