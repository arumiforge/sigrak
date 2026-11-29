'use client'

import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'

type VideoCallProps = {
  controler: {
    type: string
    icon: ReactNode
    tooltip: ReactNode
  }[]
}

const VideoCall = ({ controler }: VideoCallProps) => {
  const [seconds, setSeconds] = useState(0)
  const [isMicOn, setIsMicOn] = useState(true)
  const [isVideoOn, setIsVideoOn] = useState(true)

  useEffect(() => {
    const interval = setInterval(() => {
      setSeconds(prev => prev + 1)
    }, 1000)

    return () => clearInterval(interval)
  }, [])

  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const secs = seconds % 60

  const formattedTime =
    hours > 0
      ? `${hours.toString().padStart(2, '0')}:${minutes
          .toString()
          .padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
      : `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`

  const [callMembers, setCallMembers] = useState([
    {
      name: 'Roger Culhane',
      image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/video-call/image-04.png',
      isMuted: false
    },
    {
      name: 'Dulce George',
      image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/video-call/image-03.png',
      isMuted: false
    },
    {
      name: 'Terry Rhiel Madsen',
      image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/video-call/image-02.png',
      isMuted: false
    }
  ])

  const toggleMemberMic = (memberName: string) => {
    setCallMembers(prev =>
      prev.map(member =>
        member.name === memberName
          ? {
              ...member,
              isMuted: !member.isMuted
            }
          : member
      )
    )
  }

  const extraControls = controler.filter(control => control.type !== 'mic' && control.type !== 'video')

  return (
    <section className='flex h-screen flex-col justify-center py-12 md:py-16 lg:py-24'>
      <div className='mx-auto max-w-7xl px-8'>
        <div className='ring-primary/10 relative overflow-hidden rounded-lg ring-12'>
          <img
            src='https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/video-call/image-05.png'
            alt='Miracle Schleifer'
            className='h-[calc(100dvh-12rem)] w-auto rounded-lg object-cover object-center'
          />
          <div className='absolute top-7 left-3'>
            <div className='absolute inset-0 h-7 w-full rounded-full bg-black/80 blur-xl' />
            <p className='relative pl-4 text-xl font-semibold text-white md:text-2xl'>Miracle Schleifer</p>
          </div>
          <div className='absolute top-4 right-4 flex flex-col gap-2 max-md:hidden md:top-8 md:right-8 md:gap-3.5'>
            {callMembers.map(member => {
              return (
                <div key={member.name} className='relative h-28 w-40 sm:h-32 sm:w-48 md:h-40 md:w-60 lg:h-45 lg:w-68.5'>
                  <img src={member.image} alt={member.name} className='size-auto rounded-xl' />
                  <p className='absolute bottom-3 left-5 z-10 text-lg font-normal text-white'>{member.name}</p>
                  <Button
                    size='icon-xs'
                    className={`absolute top-5 right-5 rounded-full`}
                    onClick={() => toggleMemberMic(member.name)}
                    variant={member.isMuted ? 'default' : 'secondary'}
                  >
                    {member.isMuted ? (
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
                        hugeicons='Mic01Icon'
                        phosphor='MicrophoneIcon'
                        remixicon='RiMicLine'
                        className='size-3'
                      />
                    )}
                  </Button>
                  <div className='absolute bottom-0 h-11 w-full rounded-b-xl bg-linear-to-t from-black/80 via-black/30 to-transparent' />
                </div>
              )
            })}
          </div>
          <div className='absolute bottom-14 left-1/2 flex -translate-x-1/2 items-center justify-center gap-0.5 rounded-full bg-white/60 px-2 py-3 lg:gap-2.5 lg:px-5 lg:py-3.5 lg:max-xl:bottom-5 xl:bottom-16 xl:left-1/2 xl:-translate-x-1/2'>
            {controler.map((controls, i) => {
              if (controls.type === 'mic') {
                return (
                  <Tooltip key={i}>
                    <TooltipTrigger
                      render={
                        <Button
                          size='icon-lg'
                          className='rounded-full'
                          variant={isMicOn ? 'secondary' : 'default'}
                          onClick={() => setIsMicOn(prev => !prev)}
                        >
                          {isMicOn ? (
                            <IconPlaceholder
                              lucide='MicIcon'
                              tabler='IconMicrophone'
                              hugeicons='Mic01Icon'
                              phosphor='MicrophoneIcon'
                              remixicon='RiMicLine'
                              className='size-4'
                            />
                          ) : (
                            <IconPlaceholder
                              lucide='MicOffIcon'
                              tabler='IconMicrophoneOff'
                              hugeicons='MicOff01Icon'
                              phosphor='MicrophoneSlashIcon'
                              remixicon='RiMicOffLine'
                              className='size-4'
                            />
                          )}
                        </Button>
                      }
                    ></TooltipTrigger>
                    <TooltipContent>
                      <p>{controls.tooltip}</p>
                    </TooltipContent>
                  </Tooltip>
                )
              }

              if (controls.type === 'video') {
                return (
                  <Tooltip key={i}>
                    <TooltipTrigger
                      render={
                        <Button
                          size='icon-lg'
                          className='rounded-full'
                          variant={isVideoOn ? 'secondary' : 'default'}
                          onClick={() => setIsVideoOn(prev => !prev)}
                        >
                          {isVideoOn ? (
                            <IconPlaceholder
                              lucide='VideoIcon'
                              tabler='IconVideo'
                              hugeicons='Video02Icon'
                              phosphor='VideoCameraIcon'
                              remixicon='RiVideoOnLine'
                              className='size-4'
                            />
                          ) : (
                            <IconPlaceholder
                              lucide='VideoOffIcon'
                              tabler='IconVideoOff'
                              hugeicons='VideoOffIcon'
                              phosphor='VideoCameraSlashIcon'
                              remixicon='RiVideoOffLine'
                              className='size-4'
                            />
                          )}
                        </Button>
                      }
                    ></TooltipTrigger>
                    <TooltipContent>
                      <p>{controls.tooltip}</p>
                    </TooltipContent>
                  </Tooltip>
                )
              }

              return (
                <Tooltip key={i}>
                  <TooltipTrigger
                    render={
                      <Button size='icon-lg' className='hidden rounded-full xl:flex' variant='secondary'>
                        {controls.icon}
                      </Button>
                    }
                  ></TooltipTrigger>

                  <TooltipContent>
                    <p>{controls.tooltip}</p>
                  </TooltipContent>
                </Tooltip>
              )
            })}
            {/* ADDED: Tablet & Mobile More Menu */}
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button size='icon-lg' className='rounded-full xl:hidden' variant='secondary'>
                    <IconPlaceholder
                      lucide='EllipsisVerticalIcon'
                      tabler='IconDotsVertical'
                      hugeicons='MoreVerticalIcon'
                      phosphor='DotsThreeVerticalIcon'
                      remixicon='RiMore2Line'
                      className='size-4'
                    />
                  </Button>
                }
              ></DropdownMenuTrigger>

              <DropdownMenuContent align='center'>
                {extraControls.map((control, index) => (
                  <DropdownMenuItem key={index}>
                    <div className='flex items-center gap-2'>{control.icon}</div>
                    <div>{control.type}</div>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
            <Separator orientation='vertical' className='bg-primary/30 dark:bg-background/30 hidden w-4 lg:block' />
            <div className='flex items-center gap-2.5'>
              <Button size='icon-lg' className='rounded-full max-sm:hidden' variant='secondary'>
                <IconPlaceholder
                  lucide='CircleStopIcon'
                  tabler='IconPlayerPause'
                  hugeicons='StopCircleIcon'
                  phosphor='StopCircleIcon'
                  remixicon='RiStopCircleLine'
                  className='size-4'
                />
              </Button>
              <Badge className='flex gap-3 rounded-full px-3 py-4.5' variant='secondary'>
                <span className='flex size-3.5 items-center justify-center'>
                  <span className='bg-destructive outline-destructive/30 size-2 rounded-full outline-4'></span>
                </span>
                <p className='min-w-10 text-xs'>{formattedTime}</p>
              </Badge>
            </div>
            <Separator orientation='vertical' className='bg-primary/30 dark:bg-background/30 hidden lg:block' />

            <Button size='icon-lg' className='bg-destructive rounded-full'>
              <IconPlaceholder
                lucide='XIcon'
                tabler='IconX'
                hugeicons='Cancel01Icon'
                phosphor='XIcon'
                remixicon='RiCloseLine'
                className='size-4 text-white'
              />
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}

export default VideoCall
