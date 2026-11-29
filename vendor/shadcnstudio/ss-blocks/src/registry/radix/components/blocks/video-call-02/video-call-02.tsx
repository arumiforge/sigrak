'use client'

import { useEffect, useState } from 'react'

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
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet'
import { cn } from '@/lib/utils'

export type VideoCallFeed = {
  id: string
  name: string
  mediaType: 'image' | 'video'
  src: string
  poster?: string
  isMuted?: boolean
  isFeatured?: boolean
}

export type VideoCallParticipant = {
  id: string
  name: string
  avatar: string
  fallback: string
  isYou?: boolean
  isMuted?: boolean
  isCameraOff?: boolean
  hasHandRaised?: boolean
}

export type VideoCallData = {
  meeting: {
    title: string
    participantCount: number
    meetingId: string
    time: string
  }
  feeds: VideoCallFeed[]
  inMeeting: {
    label: string
    participants: VideoCallParticipant[]
  }
  invited: {
    label: string
    participants: VideoCallParticipant[]
  }
  offline: {
    label: string
    participants: VideoCallParticipant[]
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
    active
      ? 'bg-white text-primary dark:text-primary-foreground dark:bg-white hover:bg-white/90'
      : 'text-white dark:bg-background'
  )
}

function mobileRailControlClass(active: boolean) {
  return cn(
    'size-9 shrink-0 rounded-full',
    active
      ? 'bg-white text-primary hover:bg-white/90 dark:bg-white dark:text-primary-foreground'
      : 'text-white hover:bg-white/10 dark:bg-background'
  )
}

type CallControlsProps = {
  data: VideoCallData
  isMicOn: boolean
  isCameraOn: boolean
  isCaptionsOn: boolean
  participantsOpen: boolean
  isCompactScreen: boolean
  onMicToggle: () => void
  onCameraToggle: () => void
  onCaptionsToggle: () => void
  onParticipantsOpen: () => void
}

function MeetingInfo({ data, variant }: { data: VideoCallData; variant: 'footer' | 'rail' }) {
  if (variant === 'rail') {
    return (
      <div className='hidden flex-col items-center gap-1 px-1 pb-2 text-center sm:flex'>
        <p className='text-[10px] leading-tight font-medium'>{data.meeting.time}</p>
        <span className='flex items-center gap-0.5 text-[9px] opacity-80'>
          {data.meeting.meetingId}
          <Button variant='link' size='icon' className='size-5 text-white'>
            <IconPlaceholder
              lucide='CopyIcon'
              tabler='IconCopy'
              hugeicons='CopyIcon'
              phosphor='CopyIcon'
              remixicon='RiFileCopyLine'
              className='size-3!'
            />
          </Button>
        </span>
      </div>
    )
  }

  if (variant === 'footer') {
    return (
      <div className='flex flex-wrap items-center justify-center gap-2 text-sm sm:gap-3'>
        <p className='text-base font-medium sm:text-lg'>{data.meeting.time}</p>
        <Separator
          orientation='vertical'
          className='bg-white data-vertical:self-center data-[orientation=vertical]:h-5.5'
        />
        <span className='flex items-center gap-1 text-base font-medium sm:text-lg'>
          {data.meeting.meetingId}
          <Button variant='link' size='icon' className='size-8 text-white'>
            <IconPlaceholder
              lucide='CopyIcon'
              tabler='IconCopy'
              hugeicons='CopyIcon'
              phosphor='CopyIcon'
              remixicon='RiFileCopyLine'
              className='size-4.5!'
            />
          </Button>
        </span>
      </div>
    )
  }

  return null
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
  const controlClass = variant === 'rail' ? mobileRailControlClass : footerControlClass
  const buttonSize = variant === 'rail' ? 'icon' : 'icon-lg'
  const iconClass = variant === 'rail' ? 'size-4' : 'size-5'

  const containerClass =
    variant === 'rail' ? 'flex flex-col items-center gap-1.5' : 'flex flex-wrap items-center justify-center gap-2'

  return (
    <div className={containerClass}>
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
      <Button size={buttonSize} className={controlClass(isCaptionsOn)} onClick={onCaptionsToggle}>
        {isCaptionsOn ? (
          <IconPlaceholder
            lucide='CaptionsIcon'
            tabler='IconCaptions'
            hugeicons='SubtitleIcon'
            phosphor='SubtitlesIcon'
            remixicon='RiClosedCaptioningLine'
            className={iconClass}
          />
        ) : (
          <IconPlaceholder
            lucide='CaptionsOffIcon'
            tabler='IconSubtitlesOff'
            hugeicons='SubtitleIcon'
            phosphor='SubtitlesSlashIcon'
            remixicon='RiClosedCaptioningLine'
            className={iconClass}
          />
        )}
      </Button>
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
      <DropdownMenu>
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
      {variant === 'footer' ? (
        <>
          <Button size='lg' className='bg-destructive hover:bg-destructive/90 rounded-full text-white max-xl:hidden'>
            Leave the Meeting
          </Button>
          <Button
            size='icon-lg'
            className='bg-destructive hover:bg-destructive/90 shrink-0 rounded-full text-white xl:hidden'
          >
            <IconPlaceholder
              lucide='PhoneOffIcon'
              tabler='IconPhoneOff'
              hugeicons='CallEnd01Icon'
              phosphor='PhoneDisconnectIcon'
              remixicon='RiPhoneLine'
              className='size-4'
            />
          </Button>
        </>
      ) : (
        <Button size='icon' className='bg-destructive hover:bg-destructive/90 size-9 shrink-0 rounded-full text-white'>
          <IconPlaceholder
            lucide='PhoneOffIcon'
            tabler='IconPhoneOff'
            hugeicons='CallEnd01Icon'
            phosphor='PhoneDisconnectIcon'
            remixicon='RiPhoneLine'
            className='size-4'
          />
        </Button>
      )}
    </div>
  )
}

function SecondaryCallControls({
  data,
  variant,
  participantsOpen,
  isCompactScreen,
  onParticipantsOpen
}: Pick<CallControlsProps, 'data' | 'participantsOpen' | 'isCompactScreen' | 'onParticipantsOpen'> & {
  variant: 'footer' | 'rail'
}) {
  const containerClass =
    variant === 'rail' ? 'flex flex-col items-center gap-1.5' : 'flex items-center justify-center gap-1 lg:justify-end'

  const buttonClass =
    variant === 'rail'
      ? 'size-9 shrink-0 rounded-full text-white hover:bg-white/10'
      : 'size-9 hover:bg-white/10 hover:text-white'

  return (
    <div className={containerClass}>
      <Button variant='ghost' size='icon' className={buttonClass}>
        <IconPlaceholder
          lucide='InfoIcon'
          tabler='IconInfoCircle'
          hugeicons='InformationCircleIcon'
          phosphor='InfoIcon'
          remixicon='RiInformationLine'
          className='size-4'
        />
      </Button>
      <Button variant='ghost' size='icon' className={cn(buttonClass, 'relative')}>
        <IconPlaceholder
          lucide='BellIcon'
          tabler='IconBell'
          hugeicons='Notification01Icon'
          phosphor='BellIcon'
          remixicon='RiNotificationLine'
          className='size-4'
        />
        {data.controls.notifications?.participants ? (
          <Badge className='absolute -top-1 -right-1 size-4 rounded-full bg-white p-0 text-[10px] text-black'>
            {data.controls.notifications.participants}
          </Badge>
        ) : null}
      </Button>
      <Button variant='ghost' size='icon' className={cn(buttonClass, 'relative')}>
        <IconPlaceholder
          lucide='MessageSquareIcon'
          tabler='IconMessage'
          hugeicons='Comment02Icon'
          phosphor='Chat'
          remixicon='RiChat4Line'
          className='size-4'
        />
        {data.controls.notifications?.chat ? (
          <Badge className='absolute -top-1 -right-1 size-4 rounded-full bg-white p-0 text-[10px] text-black'>
            {data.controls.notifications.chat}
          </Badge>
        ) : null}
      </Button>
      <Button
        variant='ghost'
        size='icon'
        className={cn(buttonClass, 'relative', participantsOpen && 'bg-white/15')}
        onClick={() => isCompactScreen && onParticipantsOpen()}
      >
        <IconPlaceholder
          lucide='UsersIcon'
          tabler='IconUsers'
          hugeicons='UserMultiple03Icon'
          phosphor='UsersIcon'
          remixicon='RiGroupLine'
          className='size-4'
        />
      </Button>
      <Button variant='ghost' size='icon' className={buttonClass}>
        <IconPlaceholder
          lucide='LayoutGridIcon'
          tabler='IconLayoutGrid'
          hugeicons='GridViewIcon'
          phosphor='SquaresFourIcon'
          remixicon='RiFunctionLine'
          className='size-4'
        />
      </Button>
    </div>
  )
}

function MobileControlsRail(props: CallControlsProps) {
  return (
    <aside className='bg-primary dark:bg-background flex w-14 shrink-0 flex-col overflow-hidden border-l border-white/10 py-3 max-lg:flex sm:w-16 lg:hidden'>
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
          <Separator className='bg-white/20' />
          <SecondaryCallControls variant='rail' {...props} />
        </div>
      </ScrollArea>
    </aside>
  )
}

function CallControlsFooter(props: CallControlsProps) {
  return (
    <div className='bg-primary dark:bg-background hidden shrink-0 px-4 py-4 text-white lg:block lg:px-6'>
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

function MediaTile({
  feed,
  size = 'thumbnail',
  className
}: {
  feed: VideoCallFeed
  size?: 'featured' | 'thumbnail'
  className?: string
}) {
  const [isMuted, setIsMuted] = useState(feed.isMuted ?? false)
  const isFeatured = size === 'featured'

  return (
    <div className={cn('relative overflow-hidden rounded-md', className)}>
      {feed.mediaType === 'video' ? (
        <video src={feed.src} poster={feed.poster} autoPlay muted playsInline loop className='size-full object-cover' />
      ) : (
        <img
          src={feed.src}
          alt={feed.name}
          className={cn(
            'h-full w-full object-cover object-top',
            isFeatured ? 'min-h-48 lg:min-h-90 xl:max-h-[calc(100dvh-30.5rem)]' : 'max-lg:max-h-30 max-lg:min-h-28'
          )}
        />
      )}

      <div className={cn('absolute inset-x-0 top-0 flex justify-end', isFeatured ? 'p-4 lg:p-6' : 'p-3')}>
        <Button size='icon' className='size-6 rounded-full' onClick={() => setIsMuted(!isMuted)}>
          {isMuted ? (
            <IconPlaceholder
              lucide='MicOffIcon'
              tabler='IconMicrophoneOff'
              hugeicons='MicOff01Icon'
              phosphor='MicrophoneSlashIcon'
              remixicon='RiMicOffLine'
              className={isFeatured ? 'size-3' : 'size-2.5'}
            />
          ) : (
            <IconPlaceholder
              lucide='MicIcon'
              tabler='IconMicrophone'
              hugeicons='Mic02Icon'
              phosphor='MicrophoneIcon'
              remixicon='RiMicLine'
              className={isFeatured ? 'size-3' : 'size-2.5'}
            />
          )}
        </Button>
      </div>

      <div
        className={cn(
          'absolute inset-x-0 bottom-0 flex items-end justify-between bg-linear-to-t from-black/70 to-transparent',
          isFeatured ? 'p-4 pt-10 lg:p-6' : 'p-3 pt-10'
        )}
      >
        <p className={cn('text-white', isFeatured ? 'text-2xl font-semibold' : 'text-lg')}>{feed.name}</p>
        <DropdownMenu>
          <DropdownMenuTrigger>
            <IconPlaceholder
              lucide='EllipsisIcon'
              tabler='IconDots'
              hugeicons='MoreHorizontalIcon'
              phosphor='DotsThreeIcon'
              remixicon='RiMoreLine'
              className={cn('text-white focus:outline-none focus-visible:ring-0', isFeatured ? 'size-6' : 'size-4')}
            />
          </DropdownMenuTrigger>
          <DropdownMenuContent align='end' className='w-42'>
            <DropdownMenuItem>Pin {feed.name}</DropdownMenuItem>
            <DropdownMenuItem>Adjust volume</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant='destructive'>Remove from meeting</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  )
}

type ParticipantStatus = 'online' | 'invited' | 'offline'

const statusDotClass: Record<ParticipantStatus, string> = {
  online: 'bg-green-600',
  invited: 'bg-amber-600',
  offline: 'bg-border border border-border'
}

function ParticipantAvatar({ participant, status }: { participant: VideoCallParticipant; status: ParticipantStatus }) {
  return (
    <div className='relative w-fit shrink-0'>
      <Avatar className='rounded-md border after:size-8'>
        <AvatarImage src={participant.avatar} alt={participant.name} className='size-8 rounded-md' />
        <AvatarFallback className='rounded-md text-xs'>{participant.fallback}</AvatarFallback>
      </Avatar>
      <span
        className={cn('ring-background absolute right-0 bottom-0 size-2.5 rounded-full ring-2', statusDotClass[status])}
        aria-label={`${status} status`}
      />
    </div>
  )
}

function ParticipantRow({
  participant,
  status,
  muteAllSignal
}: {
  participant: VideoCallParticipant
  status: ParticipantStatus
  muteAllSignal?: number
}) {
  const [isMuted, setIsMuted] = useState(participant.isMuted ?? false)
  const [isCameraOff, setIsCameraOff] = useState(participant.isCameraOff ?? false)
  const isOnline = status === 'online'

  useEffect(() => {
    if (muteAllSignal) setIsMuted(true)
  }, [muteAllSignal])

  return (
    <div className='flex items-center gap-1.5 py-3 max-sm:flex-wrap'>
      <ParticipantAvatar participant={participant} status={status} />

      <p className='min-w-0 flex-1 truncate text-base'>
        {participant.name}
        {participant.isYou ? <span className='text-muted-foreground font-normal'> (You)</span> : null}
      </p>

      {isOnline ? (
        <div className='flex items-center gap-1'>
          {participant.hasHandRaised ? (
            <Button variant='ghost' size='icon' className='text-primary size-7'>
              <IconPlaceholder
                lucide='HandIcon'
                tabler='IconHandStop'
                hugeicons='HandGrabIcon'
                phosphor='HandIcon'
                remixicon='RiHand'
                className='size-4'
              />
            </Button>
          ) : null}

          <Button
            variant='ghost'
            size='icon'
            className={cn('size-7', isMuted ? 'text-destructive' : 'text-primary')}
            onClick={() => setIsMuted(!isMuted)}
          >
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

          <Button
            variant='ghost'
            size='icon'
            className={cn('size-7', isCameraOff ? 'text-destructive' : 'text-primary')}
            onClick={() => setIsCameraOff(!isCameraOff)}
          >
            {isCameraOff ? (
              <IconPlaceholder
                lucide='VideoOffIcon'
                tabler='IconVideoOff'
                hugeicons='VideoOffIcon'
                phosphor='VideoCameraSlashIcon'
                remixicon='RiVideoOffLine'
                className='size-4'
              />
            ) : (
              <IconPlaceholder
                lucide='VideoIcon'
                tabler='IconVideo'
                hugeicons='Video02Icon'
                phosphor='VideoCameraIcon'
                remixicon='RiVideoOnLine'
                className='size-4'
              />
            )}
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant='ghost' size='icon' className='text-primary size-7'>
                <IconPlaceholder
                  lucide='EllipsisIcon'
                  tabler='IconDots'
                  hugeicons='MoreHorizontalIcon'
                  phosphor='DotsThreeIcon'
                  remixicon='RiMoreLine'
                  className='size-4'
                />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align='end' className='w-42'>
              <DropdownMenuItem>Mute {participant.isYou ? 'yourself' : participant.name}</DropdownMenuItem>
              <DropdownMenuItem>Turn off camera</DropdownMenuItem>
              {!participant.isYou ? (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem variant='destructive'>Remove from meeting</DropdownMenuItem>
                </>
              ) : null}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      ) : null}
    </div>
  )
}

function ParticipantSection({
  label,
  participants,
  status,
  muteAllSignal,
  onMuteAll
}: {
  label: string
  participants: VideoCallParticipant[]
  status: ParticipantStatus
  muteAllSignal?: number
  onMuteAll?: () => void
}) {
  return (
    <div>
      <div className='mb-2 flex items-center justify-between'>
        <p className='text-muted-foreground text-base font-medium'>
          {label} ({participants.length})
        </p>
        {onMuteAll ? (
          <Button variant='secondary' size='xs' className='bg-primary/10 hover:bg-primary/20' onClick={onMuteAll}>
            <IconPlaceholder
              lucide='MicOffIcon'
              tabler='IconMicrophoneOff'
              hugeicons='MicOff01Icon'
              phosphor='MicrophoneSlash'
              remixicon='RiMicOffLine'
              className='size-4!'
            />
            Mute all
          </Button>
        ) : null}
      </div>

      {participants.map(participant => (
        <ParticipantRow key={participant.id} participant={participant} status={status} muteAllSignal={muteAllSignal} />
      ))}
    </div>
  )
}

function ParticipantsPanel({
  data,
  muteAllSignal,
  onMuteAll,
  onClose,
  className
}: {
  data: VideoCallData
  muteAllSignal: number
  onMuteAll: () => void
  onClose?: () => void
  className?: string
}) {
  return (
    <aside className={cn('bg-background flex w-full shrink-0 flex-col overflow-hidden lg:w-85', className)}>
      <Card className='rounded-none shadow-none ring-0'>
        <CardContent className='relative'>
          <h2 className='mb-1.5 text-xl font-medium'>Participants</h2>
          <Input placeholder='Find User' className='mb-3' />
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
              lucide='Share2Icon'
              tabler='IconShare'
              hugeicons='Share08Icon'
              phosphor='ShareNetworkIcon'
              remixicon='RiShare2Line'
              className='size-3.5'
            />
            Share invite
          </Button>
        </CardContent>
      </Card>

      <ScrollArea className='min-h-0 flex-1 lg:max-h-[calc(100dvh-18.5rem)]'>
        <Card className='rounded-none shadow-none ring-0'>
          <CardContent>
            <ParticipantSection
              label={data.inMeeting.label}
              participants={data.inMeeting.participants}
              status='online'
              muteAllSignal={muteAllSignal}
              onMuteAll={onMuteAll}
            />
          </CardContent>
          <CardContent>
            <Separator />
          </CardContent>
          <CardContent>
            <ParticipantSection label={data.invited.label} participants={data.invited.participants} status='invited' />
          </CardContent>
          <CardContent>
            <ParticipantSection label={data.offline.label} participants={data.offline.participants} status='offline' />
          </CardContent>
        </Card>
      </ScrollArea>
    </aside>
  )
}

const VideoCall = ({ data }: VideoCallProps) => {
  const [isMicOn, setIsMicOn] = useState(data.controls.isMicOn)
  const [isCameraOn, setIsCameraOn] = useState(data.controls.isCameraOn)
  const [isCaptionsOn, setIsCaptionsOn] = useState(data.controls.isCaptionsOn)
  const [muteAllSignal, setMuteAllSignal] = useState(0)
  const [participantsOpen, setParticipantsOpen] = useState(false)
  const isCompactScreen = useMedia('(max-width: 1023px)', false)

  useEffect(() => {
    if (!isCompactScreen) {
      setParticipantsOpen(false)
    }
  }, [isCompactScreen])

  const featuredFeed = data.feeds.find(feed => feed.isFeatured) ?? data.feeds[0]
  const thumbnailFeeds = data.feeds.filter(feed => feed.id !== featuredFeed?.id)

  const callControlsProps: CallControlsProps = {
    data,
    isMicOn,
    isCameraOn,
    isCaptionsOn,
    participantsOpen,
    isCompactScreen,
    onMicToggle: () => setIsMicOn(!isMicOn),
    onCameraToggle: () => setIsCameraOn(!isCameraOn),
    onCaptionsToggle: () => setIsCaptionsOn(!isCaptionsOn),
    onParticipantsOpen: () => setParticipantsOpen(true)
  }

  return (
    <div className='mx-auto flex h-screen max-w-7xl flex-col px-2 py-4 max-lg:px-4 max-lg:py-6 md:px-6 lg:px-8 lg:py-8'>
      <div className='ring-primary/10 flex max-h-[calc(100dvh-2rem)] min-h-0 flex-col overflow-hidden rounded-lg ring-8 max-lg:flex-1 lg:max-h-[calc(100dvh-4rem)] lg:overflow-y-auto lg:ring-12'>
        <div className='flex min-h-0 min-w-0 flex-1 flex-col max-lg:flex-row'>
          <div className='flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden lg:flex-row'>
            <Card className='bg-muted flex min-h-0 min-w-0 flex-1 flex-col gap-4 rounded-none py-0 shadow-none ring-0'>
              <Card className='rounded-none shadow-none ring-0 max-lg:py-0'>
                <CardContent className='flex items-start gap-3 py-4 max-lg:py-3'>
                  <Button
                    variant='secondary'
                    size='icon'
                    className='bg-primary/10 hover:bg-primary/15 mt-1.5 size-7 rounded-full transition-colors duration-300'
                  >
                    <IconPlaceholder
                      lucide='ArrowLeftIcon'
                      tabler='IconArrowLeft'
                      hugeicons='ArrowLeft02Icon'
                      phosphor='ArrowLeftIcon'
                      remixicon='RiArrowLeftLine'
                      className='size-4'
                    />
                  </Button>
                  <div>
                    <h2 className='text-lg font-medium sm:text-xl lg:text-2xl'>{data.meeting.title}</h2>
                    <p className='text-muted-foreground text-base lg:text-lg'>
                      {data.meeting.participantCount} Participants
                    </p>
                  </div>
                </CardContent>
              </Card>
              <CardContent className='flex min-h-0 flex-1 flex-col gap-4 px-4 pb-4 max-lg:px-3'>
                {featuredFeed ? (
                  <MediaTile feed={featuredFeed} size='featured' className='min-h-48 flex-1 rounded-md lg:min-h-0' />
                ) : null}
                {thumbnailFeeds.length > 0 ? (
                  <div className='flex shrink-0 gap-2 overflow-x-auto max-lg:pb-1 lg:grid lg:grid-cols-3 lg:gap-3.5 lg:overflow-visible'>
                    {thumbnailFeeds.map(feed => (
                      <MediaTile
                        key={feed.id}
                        feed={feed}
                        className='max-lg:min-w-51.25 max-lg:shrink-0 lg:min-h-0 xl:min-h-45'
                      />
                    ))}
                  </div>
                ) : null}
              </CardContent>
            </Card>

            <ParticipantsPanel
              data={data}
              muteAllSignal={muteAllSignal}
              onMuteAll={() => setMuteAllSignal(count => count + 1)}
              className='hidden lg:flex'
            />
          </div>

          <MobileControlsRail {...callControlsProps} />
        </div>

        <Sheet open={participantsOpen} onOpenChange={setParticipantsOpen}>
          <SheetContent side='right' showCloseButton={false} className='flex flex-col gap-0 overflow-hidden p-0'>
            <SheetTitle className='sr-only'>Participants</SheetTitle>
            <SheetDescription className='sr-only'>View and manage meeting participants.</SheetDescription>
            <ParticipantsPanel
              data={data}
              muteAllSignal={muteAllSignal}
              onMuteAll={() => setMuteAllSignal(count => count + 1)}
              onClose={() => setParticipantsOpen(false)}
              className='h-full'
            />
          </SheetContent>
        </Sheet>

        <CallControlsFooter {...callControlsProps} />
      </div>
    </div>
  )
}

export default VideoCall
