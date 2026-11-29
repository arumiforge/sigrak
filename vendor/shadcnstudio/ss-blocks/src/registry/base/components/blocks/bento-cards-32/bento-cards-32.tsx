'use client'

import { useEffect, useState, type CSSProperties } from 'react'

import { AnimatePresence, motion } from 'motion/react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

import { Avatar, AvatarFallback, AvatarGroup, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'

import { cn } from '@/lib/utils'

interface GroupParticipant {
  id: string
  name: string
  avatarSrc: string
  avatarClass: string
  bubbleClass: string
}

const PARTICIPANTS: GroupParticipant[] = [
  {
    id: 'priya',
    name: 'Priya',
    avatarSrc:
      'https://cdn.shadcnstudio.com/ss-assets/landing-page/templates-page/skillsphere/images/cta-section/cta-avtar-1.png',
    avatarClass: 'bg-chart-1 text-white',
    bubbleClass: 'bg-chart-1/10 text-chart-1'
  },
  {
    id: 'leo',
    name: 'Leo',
    avatarSrc:
      'https://cdn.shadcnstudio.com/ss-assets/landing-page/templates-page/skillsphere/images/cta-section/cta-avtar-2.png',
    avatarClass: 'bg-chart-2 text-white',
    bubbleClass: 'bg-chart-2/10 text-chart-2'
  },
  {
    id: 'emma',
    name: 'Emma',
    avatarSrc:
      'https://cdn.shadcnstudio.com/ss-assets/landing-page/templates-page/skillsphere/images/cta-section/cta-avtar-3.png',
    avatarClass: 'bg-chart-5 text-white',
    bubbleClass: 'bg-chart-5/10 text-chart-5'
  }
]

interface GroupMessage {
  id: number
  participantId: string
  text: string
  time: string
}

const MESSAGES: GroupMessage[] = [
  { id: 1, participantId: 'priya', text: 'Pushed the new spacing tokens.', time: '09:10' },
  { id: 2, participantId: 'leo', text: 'Testing them now, looks solid.', time: '09:11' },
  { id: 3, participantId: 'me', text: 'Nice work team!', time: '09:12' },
  { id: 4, participantId: 'emma', text: 'Should we bump the release?', time: '09:13' }
]

const MESSAGE_INTERVAL = 1400
const LOOP_RESET_DELAY = 3200
const TYPING_PRE_DELAY = 700

const MESSAGE_TRANSITION = {
  duration: 0.5,
  ease: 'easeOut' as const,
  layout: { duration: 0.4, ease: 'easeInOut' as const }
}

const CHAT_SCALE = 0.65

// Background behind the chat: a soft glow in the middle plus a dot pattern, both fading out toward the corners.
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

const getParticipant = (id: string) => PARTICIPANTS.find(participant => participant.id === id)

const ParticipantAvatar = ({ participant }: { participant: GroupParticipant }) => (
  <Avatar size='sm' aria-label={participant.name} className='size-5 shrink-0'>
    <AvatarImage src={`${participant.avatarSrc}?width=40&format=auto`} alt={participant.name} loading='lazy' />
    <AvatarFallback className={participant.avatarClass}>
      <IconPlaceholder
        lucide='UserIcon'
        tabler='IconUser'
        hugeicons='User02Icon'
        phosphor='UserIcon'
        remixicon='RiUserLine'
        className='size-2.5'
      />
    </AvatarFallback>
  </Avatar>
)

const GroupChatIllustration = () => {
  const [visibleCount, setVisibleCount] = useState(0)
  const [typingParticipantId, setTypingParticipantId] = useState<string | null>(null)

  useEffect(() => {
    if (visibleCount >= MESSAGES.length) {
      const timer = setTimeout(() => setVisibleCount(0), LOOP_RESET_DELAY)

      return () => clearTimeout(timer)
    }

    const nextMessage = MESSAGES[visibleCount]

    if (nextMessage.participantId !== 'me' && !typingParticipantId) {
      const timer = setTimeout(() => setTypingParticipantId(nextMessage.participantId), TYPING_PRE_DELAY)

      return () => clearTimeout(timer)
    }

    const timer = setTimeout(() => {
      setTypingParticipantId(null)
      setVisibleCount(count => count + 1)
    }, MESSAGE_INTERVAL)

    return () => clearTimeout(timer)
  }, [typingParticipantId, visibleCount])

  const visibleMessages = MESSAGES.slice(0, visibleCount)
  const typingParticipant = typingParticipantId ? getParticipant(typingParticipantId) : undefined

  return (
    <div
      className='relative isolate flex shrink-0 items-center justify-center'
      style={{
        // Layout width is inflated by 1 / scale so the *visual* width after scaling fits the slot...
        width: `calc(100% / ${CHAT_SCALE})`,

        // ...but capped at 20rem, so the chat keeps its size and the background stays visible around it
        maxWidth: '20rem',
        scale: CHAT_SCALE,
        transformOrigin: 'center'
      }}
    >
      <div
        aria-hidden='true'
        className='border-foreground/10 bg-muted/40 absolute -inset-1.5 -z-10 rounded-3xl border backdrop-blur-sm'
      />

      <div className='bg-card relative w-full divide-y overflow-hidden rounded-2xl border shadow-md'>
        <div className='flex items-center gap-3 px-4 py-3'>
          <AvatarGroup>
            {PARTICIPANTS.map(participant => (
              <Avatar key={participant.id} size='sm'>
                <AvatarImage
                  src={`${participant.avatarSrc}?width=48&format=auto`}
                  alt={participant.name}
                  loading='lazy'
                />
                <AvatarFallback className={participant.avatarClass}>
                  <IconPlaceholder
                    lucide='UserIcon'
                    tabler='IconUser'
                    hugeicons='User02Icon'
                    phosphor='UserIcon'
                    remixicon='RiUserLine'
                    className='size-3'
                  />
                </AvatarFallback>
              </Avatar>
            ))}
          </AvatarGroup>
          <div>
            <p className='text-sm font-semibold'>Design Team</p>
            <p className='text-muted-foreground text-xs'>4 members &middot; Active now</p>
          </div>
        </div>

        <div className='flex h-52 flex-col justify-end gap-3 overflow-hidden p-4'>
          <AnimatePresence initial={false}>
            {visibleMessages.map(message => {
              const isMe = message.participantId === 'me'
              const participant = isMe ? undefined : getParticipant(message.participantId)

              return (
                <motion.div
                  key={message.id}
                  layout
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={MESSAGE_TRANSITION}
                  className={cn('flex items-end gap-1.5', isMe ? 'flex-row-reverse' : 'flex-row')}
                >
                  {!isMe && participant && <ParticipantAvatar participant={participant} />}
                  <div className={cn('flex flex-col gap-1', isMe ? 'items-end' : 'items-start')}>
                    <div
                      className={cn(
                        'max-w-46 rounded-2xl px-3 py-2 text-xs',
                        isMe
                          ? 'bg-primary text-primary-foreground rounded-br-sm'
                          : cn(participant?.bubbleClass, 'rounded-bl-sm')
                      )}
                    >
                      {message.text}
                    </div>
                    <span className='text-muted-foreground px-1 text-[10px]'>{message.time}</span>
                  </div>
                </motion.div>
              )
            })}

            {typingParticipant && (
              <motion.div
                key='typing-indicator'
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={MESSAGE_TRANSITION}
                className='flex items-end gap-1.5'
              >
                <ParticipantAvatar participant={typingParticipant} />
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

        <div className='flex items-center gap-2 p-3'>
          <Input
            tabIndex={-1}
            placeholder='Message Design Team...'
            className='bg-muted h-9 rounded-full border-0 px-4 text-base md:text-base'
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
      </div>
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
    <div aria-hidden='true' className='relative flex min-h-0 flex-1 items-center justify-center overflow-hidden p-2'>
      {/* Background: fills the whole slot and sits behind the chat (the chat is positioned, so it paints on top) */}
      <div className='pointer-events-none absolute inset-0' style={BG_STYLE} />
      <GroupChatIllustration />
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
