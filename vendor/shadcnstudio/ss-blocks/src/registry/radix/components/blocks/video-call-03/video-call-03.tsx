'use client'

import { type ReactElement, type ReactNode, useEffect, useRef, useState } from 'react'

import { useMedia } from 'react-use'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'

export type VideoCallFeed = {
  id: string
  name: string
  mediaType: 'image' | 'video'
  src: string
  poster?: string
  isMuted?: boolean
}

export type VideoCallAvatar = {
  avatar: string
  fallback: string
}

export type VideoCallMessage = {
  id: string
  sender: string
  avatar: string
  fallback: string
  text: string
  time: string
  isYou?: boolean
}

export type VideoCallData = {
  meeting: {
    title: string
    meetingId: string
    time: string
  }
  featuredFeed: VideoCallFeed
  participantFeeds: VideoCallFeed[]
  avatarGroup: {
    avatars: VideoCallAvatar[]
    overflowCount: number
  }
  chat: {
    messages: VideoCallMessage[]
    typingCount?: number
  }
  controls: {
    isMicOn: boolean
    isCameraOn: boolean
    isCaptionsOn: boolean
    notifications?: {
      participants?: number
      chat?: number
    }
  }
}

type VideoCallProps = {
  data: VideoCallData
}

function footerControlClass(active: boolean) {
  return cn(
    'rounded-full',
    active ? 'bg-primary text-primary-foreground hover:bg-primary/90' : 'text-primary bg-primary/10'
  )
}

function secondaryControlClass(active = false) {
  return cn('hover:bg-primary/10 size-9 shrink-0 rounded-full', active && 'bg-primary/15')
}

function ControlTooltip({
  variant,
  content,
  children
}: {
  variant: 'footer' | 'rail'
  content: ReactNode
  children: ReactElement
}) {
  if (variant !== 'footer') {
    return children
  }

  return (
    <Tooltip>
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      <TooltipContent>{content}</TooltipContent>
    </Tooltip>
  )
}

type CallControlsProps = {
  data: VideoCallData
  isMicOn: boolean
  isCameraOn: boolean
  isCaptionsOn: boolean
  chatOpen: boolean
  isCompactScreen: boolean
  onMicToggle: () => void
  onCameraToggle: () => void
  onCaptionsToggle: () => void
  onChatOpen: () => void
}

function MeetingInfo({ data, variant }: { data: VideoCallData; variant: 'footer' | 'rail' }) {
  if (variant === 'footer') {
    return (
      <div className='flex flex-wrap items-center justify-center gap-2 text-sm sm:gap-3'>
        <p className='text-base font-medium sm:text-lg'>{data.meeting.time}</p>
        <Separator orientation='vertical' className='data-vertical:self-center data-[orientation=vertical]:h-5.5' />
        <span className='flex items-center gap-1 text-base font-medium sm:text-lg'>
          {data.meeting.meetingId}
          <ControlTooltip variant='footer' content='Copy meeting ID'>
            <Button variant='link' size='icon' className='size-8'>
              <IconPlaceholder
                lucide='CopyIcon'
                tabler='IconCopy'
                hugeicons='CopyIcon'
                phosphor='CopyIcon'
                remixicon='RiFileCopyLine'
                className='size-4.5!'
              />
            </Button>
          </ControlTooltip>
        </span>
      </div>
    )
  }

  return null
}

function CaptionsButton({
  variant,
  isCaptionsOn,
  onCaptionsToggle
}: {
  variant: 'footer' | 'rail'
  isCaptionsOn: boolean
  onCaptionsToggle: () => void
}) {
  const controlClass = footerControlClass
  const buttonSize = variant === 'rail' ? 'icon' : 'icon-lg'
  const iconClass = variant === 'rail' ? 'size-4' : 'size-5'

  return (
    <ControlTooltip
      variant={variant}
      content={isCaptionsOn ? 'Turn off captions C or Shift + C' : 'Turn on captions C or Shift + C'}
    >
      <Button size={buttonSize} className={controlClass(isCaptionsOn)} onClick={onCaptionsToggle}>
        {isCaptionsOn ? (
          <IconPlaceholder
            lucide='CaptionsIcon'
            tabler='IconSubtitles'
            hugeicons='SubtitleIcon'
            phosphor='ClosedCaptioningIcon'
            remixicon='RiClosedCaptioningLine'
            className={iconClass}
          />
        ) : (
          <IconPlaceholder
            lucide='CaptionsOffIcon'
            tabler='IconSubtitlesOff'
            hugeicons='CaptionsOffIcon'
            phosphor='SubtitlesIcon'
            remixicon='RiClosedCaptioningLine'
            className={iconClass}
          />
        )}
      </Button>
    </ControlTooltip>
  )
}

function PrimaryCallControls({
  variant,
  isMicOn,
  isCameraOn,
  isCaptionsOn,
  onMicToggle,
  onCameraToggle,
  onCaptionsToggle
}: Pick<
  CallControlsProps,
  'isMicOn' | 'isCameraOn' | 'isCaptionsOn' | 'onMicToggle' | 'onCameraToggle' | 'onCaptionsToggle'
> & { variant: 'footer' | 'rail' }) {
  const controlClass = footerControlClass
  const buttonSize = variant === 'rail' ? 'icon' : 'icon-lg'
  const iconClass = variant === 'rail' ? 'size-4' : 'size-5'

  const containerClass =
    variant === 'rail' ? 'flex flex-col items-center gap-1.5' : 'flex flex-wrap items-center justify-center gap-2'

  return (
    <div className={containerClass}>
      <ControlTooltip variant={variant} content={isMicOn ? 'Mute microphone M' : 'Turn on microphone M'}>
        <Button size={buttonSize} className={controlClass(isMicOn)} onClick={onMicToggle}>
          {isMicOn ? (
            <IconPlaceholder
              lucide='MicIcon'
              tabler='IconMicrophone'
              hugeicons='Mic02Icon'
              phosphor='MicrophoneIcon'
              remixicon='RiMicLine'
              className={iconClass}
            />
          ) : (
            <IconPlaceholder
              lucide='MicOffIcon'
              tabler='IconMicrophoneOff'
              hugeicons='MicOff01Icon'
              phosphor='MicrophoneSlashIcon'
              remixicon='RiMicOffLine'
              className={iconClass}
            />
          )}
        </Button>
      </ControlTooltip>
      <ControlTooltip variant={variant} content={isCameraOn ? 'Turn off camera V' : 'Turn on camera V'}>
        <Button size={buttonSize} className={controlClass(isCameraOn)} onClick={onCameraToggle}>
          {isCameraOn ? (
            <IconPlaceholder
              lucide='VideoIcon'
              tabler='IconVideo'
              hugeicons='Video02Icon'
              phosphor='VideoCameraIcon'
              remixicon='RiVideoOnLine'
              className={iconClass}
            />
          ) : (
            <IconPlaceholder
              lucide='VideoOffIcon'
              tabler='IconVideoOff'
              hugeicons='VideoOffIcon'
              phosphor='VideoCameraSlashIcon'
              remixicon='RiVideoOffLine'
              className={iconClass}
            />
          )}
        </Button>
      </ControlTooltip>
      <CaptionsButton variant={variant} isCaptionsOn={isCaptionsOn} onCaptionsToggle={onCaptionsToggle} />
      <ControlTooltip variant={variant} content='Raise hand R'>
        <Button size={buttonSize} className={controlClass(false)}>
          <IconPlaceholder
            lucide='HandIcon'
            tabler='IconHandStop'
            hugeicons='HandGrabIcon'
            phosphor='HandIcon'
            remixicon='RiHand'
            className={iconClass}
          />
        </Button>
      </ControlTooltip>
      <ControlTooltip variant={variant} content='Open reactions E'>
        <Button size={buttonSize} className={controlClass(false)}>
          <IconPlaceholder
            lucide='SmileIcon'
            tabler='IconMoodSmile'
            hugeicons='SmileIcon'
            phosphor='SmileyIcon'
            remixicon='RiEmotionLine'
            className={iconClass}
          />
        </Button>
      </ControlTooltip>
      <DropdownMenu>
        <ControlTooltip variant={variant} content='More options'>
          <DropdownMenuTrigger asChild>
            <Button size={buttonSize} className={controlClass(false)}>
              <IconPlaceholder
                lucide='EllipsisIcon'
                tabler='IconDots'
                hugeicons='MoreHorizontalIcon'
                phosphor='DotsThreeIcon'
                remixicon='RiMoreLine'
                className={iconClass}
              />
            </Button>
          </DropdownMenuTrigger>
        </ControlTooltip>
        <DropdownMenuContent
          align={variant === 'rail' ? 'start' : 'center'}
          side={variant === 'rail' ? 'left' : 'top'}
          className='w-42'
        >
          <DropdownMenuItem>Record meeting</DropdownMenuItem>
          <DropdownMenuItem>Live captions</DropdownMenuItem>
          <DropdownMenuItem>Change background</DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem>Report a problem</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <ControlTooltip variant={variant} content='Leave call'>
        {variant === 'footer' ? (
          <Button className='bg-destructive hover:bg-destructive/90 w-15 rounded-full text-white'>
            <IconPlaceholder
              lucide='PhoneOffIcon'
              tabler='IconPhoneOff'
              hugeicons='CallDisabledIcon'
              phosphor='PhoneSlashIcon'
              remixicon='RiPhoneLine'
              className='size-4'
            />
          </Button>
        ) : (
          <Button
            size='icon'
            className='bg-destructive hover:bg-destructive/90 size-9 shrink-0 rounded-full text-white'
          >
            <IconPlaceholder
              lucide='PhoneOffIcon'
              tabler='IconPhoneOff'
              hugeicons='CallEnd01Icon'
              phosphor='PhoneIcon'
              remixicon='RiPhoneLine'
              className='size-4'
            />
          </Button>
        )}
      </ControlTooltip>
    </div>
  )
}

function SecondaryCallControls({
  data,
  variant,
  chatOpen,
  isCompactScreen,
  onChatOpen
}: Pick<CallControlsProps, 'data' | 'chatOpen' | 'isCompactScreen' | 'onChatOpen'> & { variant: 'footer' | 'rail' }) {
  const containerClass =
    variant === 'rail' ? 'flex flex-col items-center gap-1.5' : 'flex items-center justify-center gap-1 lg:justify-end'

  return (
    <div className={containerClass}>
      <ControlTooltip variant={variant} content='Meeting details'>
        <Button variant='ghost' size='icon' className={secondaryControlClass()}>
          <IconPlaceholder
            lucide='InfoIcon'
            tabler='IconInfoCircle'
            hugeicons='InformationCircleIcon'
            phosphor='InfoIcon'
            remixicon='RiInformationLine'
            className='size-4'
          />
        </Button>
      </ControlTooltip>
      <ControlTooltip variant={variant} content='Notifications'>
        <Button variant='ghost' size='icon' className={cn(secondaryControlClass(), 'relative')}>
          <IconPlaceholder
            lucide='BellIcon'
            tabler='IconBell'
            hugeicons='Notification01Icon'
            phosphor='BellIcon'
            remixicon='RiNotificationLine'
            className='size-4'
          />
          {data.controls.notifications?.participants ? (
            <Badge className='absolute -top-1 -right-1 size-4 rounded-full p-0 text-[10px]'>
              {data.controls.notifications.participants}
            </Badge>
          ) : null}
        </Button>
      </ControlTooltip>
      <ControlTooltip variant={variant} content='Open chat'>
        <Button
          variant='ghost'
          size='icon'
          className={cn(secondaryControlClass(chatOpen), 'relative')}
          onClick={() => isCompactScreen && onChatOpen()}
        >
          <IconPlaceholder
            lucide='MessageSquareIcon'
            tabler='IconMessage'
            hugeicons='Comment02Icon'
            phosphor='Chat'
            remixicon='RiChat4Line'
            className='size-4'
          />
          {data.controls.notifications?.chat ? (
            <Badge className='absolute -top-1 -right-1 size-4 rounded-full p-0 text-[10px]'>
              {data.controls.notifications.chat}
            </Badge>
          ) : null}
        </Button>
      </ControlTooltip>
      <ControlTooltip variant={variant} content='Show participants P'>
        <Button variant='ghost' size='icon' className={secondaryControlClass()}>
          <IconPlaceholder
            lucide='UsersIcon'
            tabler='IconUsers'
            hugeicons='UserMultiple03Icon'
            phosphor='UsersIcon'
            remixicon='RiGroupLine'
            className='size-4'
          />
        </Button>
      </ControlTooltip>
      <ControlTooltip variant={variant} content='Activities'>
        <Button variant='ghost' size='icon' className={secondaryControlClass()}>
          <IconPlaceholder
            lucide='ShapesIcon'
            tabler='IconShape'
            hugeicons='GeometricShapes01Icon'
            phosphor='ShapesIcon'
            remixicon='RiShapesLine'
            className='size-4'
          />
        </Button>
      </ControlTooltip>
    </div>
  )
}

function MobileControlsRail(props: CallControlsProps) {
  return (
    <aside className='bg-muted dark:bg-background flex w-14 shrink-0 flex-col overflow-hidden border-l py-3 max-lg:flex sm:w-16 lg:hidden'>
      <ScrollArea className='min-h-0 flex-1'>
        <div className='flex flex-col items-center gap-2.5 py-1 sm:px-1.5'>
          <PrimaryCallControls
            variant='rail'
            isMicOn={props.isMicOn}
            isCameraOn={props.isCameraOn}
            isCaptionsOn={props.isCaptionsOn}
            onMicToggle={props.onMicToggle}
            onCameraToggle={props.onCameraToggle}
            onCaptionsToggle={props.onCaptionsToggle}
          />
          <Separator />
          <SecondaryCallControls variant='rail' {...props} />
        </div>
      </ScrollArea>
    </aside>
  )
}

function CallControlsFooter(props: CallControlsProps) {
  return (
    <div className='bg-muted dark:bg-background hidden shrink-0 border-t-2 px-6 py-4 sm:px-6 lg:block'>
      <div className='mx-auto flex flex-col items-center gap-4 lg:flex-row lg:items-center lg:justify-between'>
        <MeetingInfo data={props.data} variant='footer' />
        <PrimaryCallControls
          variant='footer'
          isMicOn={props.isMicOn}
          isCameraOn={props.isCameraOn}
          isCaptionsOn={props.isCaptionsOn}
          onMicToggle={props.onMicToggle}
          onCameraToggle={props.onCameraToggle}
          onCaptionsToggle={props.onCaptionsToggle}
        />
        <SecondaryCallControls variant='footer' {...props} />
      </div>
    </div>
  )
}

function MainVideo({ feed, title }: { feed: VideoCallFeed; title: string }) {
  const [isMuted, setIsMuted] = useState(feed.isMuted ?? false)

  return (
    <div className='relative min-h-48 flex-1 overflow-hidden rounded-md lg:min-h-0'>
      {feed.mediaType === 'video' ? (
        <video src={feed.src} poster={feed.poster} autoPlay muted playsInline loop className='size-full object-cover' />
      ) : (
        <img
          src={feed.src}
          alt={title}
          className='h-full w-full object-cover object-top lg:max-h-[calc(100dvh-22rem)] xl:max-h-[calc(100dvh-22rem)]'
        />
      )}

      <div className='absolute inset-x-0 top-0 flex justify-end p-4 max-lg:p-3'>
        <Button size='icon' className='size-6 rounded-full' onClick={() => setIsMuted(!isMuted)}>
          {isMuted ? (
            <IconPlaceholder
              lucide='MicOffIcon'
              tabler='IconMicrophoneOff'
              hugeicons='MicOff01Icon'
              phosphor='MicrophoneSlashIcon'
              remixicon='RiMicOffLine'
              className='size-4'
            />
          ) : (
            <IconPlaceholder
              lucide='MicIcon'
              tabler='IconMicrophone'
              hugeicons='Mic02Icon'
              phosphor='MicrophoneIcon'
              remixicon='RiMicLine'
              className='size-4'
            />
          )}
        </Button>
      </div>

      <div className='absolute inset-x-0 bottom-0 bg-linear-to-t from-black/70 to-transparent p-4 pt-12 lg:p-6 lg:pt-16'>
        <p className='text-lg font-semibold text-white lg:text-2xl'>{title}</p>
      </div>
    </div>
  )
}

function StripVideoTile({ feed }: { feed: VideoCallFeed }) {
  const [isMuted, setIsMuted] = useState(feed.isMuted ?? false)

  return (
    <div className='relative max-h-45 flex-1 overflow-hidden rounded-md max-lg:min-h-28 max-lg:min-w-36 max-lg:shrink-0 lg:max-w-none'>
      {feed.mediaType === 'video' ? (
        <video src={feed.src} poster={feed.poster} autoPlay muted playsInline loop className='size-full object-cover' />
      ) : (
        <img src={feed.src} alt={feed.name} className='size-full object-cover object-top' />
      )}

      <div className='absolute inset-x-0 top-0 flex justify-end p-2'>
        <Button size='icon' className='size-6 rounded-full' onClick={() => setIsMuted(!isMuted)}>
          {isMuted ? (
            <IconPlaceholder
              lucide='MicOffIcon'
              tabler='IconMicrophoneOff'
              hugeicons='MicOff01Icon'
              phosphor='MicrophoneSlashIcon'
              remixicon='RiMicOffLine'
              className='size-3'
            />
          ) : (
            <IconPlaceholder
              lucide='MicIcon'
              tabler='IconMicrophone'
              hugeicons='Mic02Icon'
              phosphor='MicrophoneIcon'
              remixicon='RiMicLine'
              className='size-3'
            />
          )}
        </Button>
      </div>

      <div className='absolute inset-x-0 bottom-0 bg-linear-to-t from-black/70 to-transparent p-2 pt-8'>
        <p className='text-lg font-normal text-white'>{feed.name}</p>
      </div>
    </div>
  )
}

function AvatarGroupTile({ avatars, overflowCount }: { avatars: VideoCallAvatar[]; overflowCount: number }) {
  const cells = [...avatars.slice(0, 3), null]

  return (
    <div className='grid max-h-45 max-w-45 min-w-40 flex-1 grid-cols-2 gap-3 rounded-md lg:overflow-hidden'>
      {cells.map((item, index) =>
        item ? (
          <Avatar key={index} className='size-21 rounded-lg after:border-none'>
            <AvatarImage src={item.avatar} alt={item.fallback} className='rounded-sm object-cover' />
            <AvatarFallback className='rounded-lg text-xs'>{item.fallback}</AvatarFallback>
          </Avatar>
        ) : (
          <div
            key={index}
            className='bg-muted text-muted-foreground flex size-21 items-center justify-center rounded-lg border text-sm font-medium'
          >
            +{overflowCount}
          </div>
        )
      )}
    </div>
  )
}

function formatMessageTime(date = new Date()) {
  return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
}

function ChatMessage({ message }: { message: VideoCallMessage }) {
  if (message.isYou) {
    return (
      <div className='flex flex-col items-end gap-1'>
        <div className='bg-primary/10 max-w-60 rounded-md p-3'>
          <p className='text-sm wrap-break-word'>{message.text}</p>
        </div>
        <p className='text-muted-foreground text-xs font-light wrap-break-word'>{message.time}</p>
      </div>
    )
  }

  return (
    <div className='flex gap-3'>
      <Avatar className='size-10 shrink-0'>
        <AvatarImage src={message.avatar} alt={message.sender} />
        <AvatarFallback className='text-[10px]'>{message.fallback}</AvatarFallback>
      </Avatar>

      <div className='min-w-0 flex-1 space-y-1'>
        <p className='text-xs font-medium'>{message.sender}</p>
        <div className='bg-muted inline-block max-w-full rounded-lg rounded-tl-none p-3'>
          <p className='text-sm'>{message.text}</p>
        </div>
        <p className='text-muted-foreground text-right text-xs font-light'>{message.time}</p>
      </div>
    </div>
  )
}

function ChatSidebar({
  chat,
  onClose,
  className
}: {
  chat: VideoCallData['chat']
  onClose?: () => void
  className?: string
}) {
  const [messages, setMessages] = useState(chat.messages)
  const [draft, setDraft] = useState('')
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSend = () => {
    const text = draft.trim()

    if (!text) return

    setMessages(prev => [
      ...prev,
      {
        id: `you-${Date.now()}`,
        sender: 'You',
        avatar: '',
        fallback: 'Y',
        text,
        time: formatMessageTime(),
        isYou: true
      }
    ])
    setDraft('')
  }

  return (
    <aside className={cn('bg-card flex w-full shrink-0 flex-col gap-4 overflow-hidden lg:w-85 lg:border-l', className)}>
      <Card className='rounded-none py-4 shadow-none ring-0'>
        <CardContent className='relative'>
          <h2 className='mb-1.5 text-xl font-medium'>Message</h2>
          <Input placeholder='Type here' className='mb-3' />
          <Button variant='link' size='icon' className='absolute top-0 right-4 size-4' onClick={onClose}>
            <IconPlaceholder
              lucide='XIcon'
              tabler='IconX'
              hugeicons='Cancel01Icon'
              phosphor='XIcon'
              remixicon='RiCloseLine'
              className='size-4'
            />
          </Button>
          <Button variant='secondary' size='sm' className='bg-primary/10 hover:bg-primary/20 w-full gap-2'>
            <IconPlaceholder
              lucide='LinkIcon'
              tabler='IconLink'
              hugeicons='Link04Icon'
              phosphor='LinkIcon'
              remixicon='RiLink'
              className='size-3.5'
            />
            Share invite
          </Button>
        </CardContent>
      </Card>

      <ScrollArea className='bg-card min-h-0 flex-1 lg:max-h-[calc(100dvh-24.5rem)]'>
        <CardContent className='space-y-6 px-4 pb-2'>
          {messages.map(message => (
            <ChatMessage key={message.id} message={message} />
          ))}
          <div ref={scrollRef} />
        </CardContent>
      </ScrollArea>

      {chat.typingCount ? (
        <p className='text-muted-foreground bg-card px-6 pb-5 text-sm font-medium'>
          ... {chat.typingCount} people typing
        </p>
      ) : null}

      <Card className='rounded-none p-0 pb-4 shadow-none ring-0'>
        <CardContent>
          <form
            className='relative'
            onSubmit={event => {
              event.preventDefault()
              handleSend()
            }}
          >
            <InputGroup className='ring-0!'>
              <InputGroupInput
                type='text'
                placeholder='Type here'
                value={draft}
                onChange={event => setDraft(event.target.value)}
                className='focus:ring-0 focus-visible:shadow-none'
              />
              <InputGroupAddon align='inline-end' className='mr-0 pr-1.5'>
                <Button type='submit' size='icon' className='size-6!' disabled={!draft.trim()}>
                  <IconPlaceholder
                    lucide='SendIcon'
                    tabler='IconSend'
                    hugeicons='SentIcon'
                    phosphor='PaperPlaneTiltIcon'
                    remixicon='RiSendPlaneLine'
                    className='size-3'
                  />
                </Button>
              </InputGroupAddon>
            </InputGroup>
          </form>
        </CardContent>
      </Card>
    </aside>
  )
}

const VideoCall = ({ data }: VideoCallProps) => {
  const [isMicOn, setIsMicOn] = useState(data.controls.isMicOn)
  const [isCameraOn, setIsCameraOn] = useState(data.controls.isCameraOn)
  const [isCaptionsOn, setIsCaptionsOn] = useState(data.controls.isCaptionsOn)
  const [chatOpen, setChatOpen] = useState(false)
  const isCompactScreen = useMedia('(max-width: 1023px)', false)

  useEffect(() => {
    if (!isCompactScreen) {
      setChatOpen(false)
    }
  }, [isCompactScreen])

  const callControlsProps: CallControlsProps = {
    data,
    isMicOn,
    isCameraOn,
    isCaptionsOn,
    chatOpen,
    isCompactScreen,
    onMicToggle: () => setIsMicOn(!isMicOn),
    onCameraToggle: () => setIsCameraOn(!isCameraOn),
    onCaptionsToggle: () => setIsCaptionsOn(!isCaptionsOn),
    onChatOpen: () => setChatOpen(true)
  }

  return (
    <TooltipProvider>
      <div className='mx-auto flex h-screen max-w-7xl flex-col px-2 py-4 max-lg:px-4 max-lg:py-6 md:px-6 lg:px-8 lg:py-8'>
        <div className='ring-primary/10 flex max-h-[calc(100dvh-2rem)] min-h-0 flex-col overflow-hidden rounded-lg ring-8 max-lg:flex-1 lg:max-h-[calc(100dvh-4rem)] lg:overflow-y-auto lg:ring-12'>
          <div className='flex min-h-0 min-w-0 flex-1 flex-col max-lg:flex-row'>
            <div className='flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden lg:flex-row'>
              <Card className='flex min-h-0 min-w-0 flex-1 flex-col rounded-none py-0 shadow-none ring-0'>
                <CardContent className='flex min-h-0 flex-1 flex-col gap-3 p-4 max-lg:px-3'>
                  <MainVideo feed={data.featuredFeed} title={data.meeting.title} />

                  <div className='flex shrink-0 gap-2 overflow-x-auto max-lg:pb-1 lg:gap-3 lg:overflow-visible'>
                    {data.participantFeeds.map(feed => (
                      <StripVideoTile key={feed.id} feed={feed} />
                    ))}
                    <AvatarGroupTile
                      avatars={data.avatarGroup.avatars}
                      overflowCount={data.avatarGroup.overflowCount}
                    />
                  </div>
                </CardContent>
              </Card>

              <ChatSidebar chat={data.chat} className='hidden lg:flex' />
            </div>

            <MobileControlsRail {...callControlsProps} />
          </div>

          <Sheet open={chatOpen} onOpenChange={setChatOpen}>
            <SheetContent side='right' showCloseButton={false} className='flex flex-col gap-0 overflow-hidden p-0'>
              <SheetTitle className='sr-only'>Message</SheetTitle>
              <SheetDescription className='sr-only'>View and send meeting chat messages.</SheetDescription>
              <ChatSidebar chat={data.chat} onClose={() => setChatOpen(false)} className='h-full' />
            </SheetContent>
          </Sheet>

          <CallControlsFooter {...callControlsProps} />
        </div>
      </div>
    </TooltipProvider>
  )
}

export default VideoCall
