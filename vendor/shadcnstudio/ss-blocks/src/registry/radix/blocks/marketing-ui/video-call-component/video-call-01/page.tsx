import VideoCall from '@/components/shadcn-studio/blocks/video-call-01/video-call-01'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Kbd } from '@/components/ui/kbd'

type ControllerItem = {
  type: string
  icon: React.ReactNode
  tooltip: React.ReactNode
}

const VideoCallPage = () => {
  const controler: ControllerItem[] = [
    {
      type: 'mic',
      icon: (
        <IconPlaceholder
          lucide='MicIcon'
          tabler='IconMicrophone'
          hugeicons='Mic01Icon'
          phosphor='MicrophoneIcon'
          remixicon='RiMicLine'
          className='text- size-4'
        />
      ),
      tooltip: (
        <>
          Mute microphone <Kbd>M</Kbd>
        </>
      )
    },
    {
      type: 'video',
      icon: (
        <IconPlaceholder
          lucide='VideoIcon'
          tabler='IconVideo'
          hugeicons='Video02Icon'
          phosphor='VideoCameraIcon'
          remixicon='RiVideoOnLine'
          className='text- size-4'
        />
      ),
      tooltip: (
        <>
          Turn off camera <Kbd>V</Kbd>
        </>
      )
    },
    {
      type: 'caption',
      icon: (
        <IconPlaceholder
          lucide='CaptionsIcon'
          tabler='IconSubtitles'
          hugeicons='SubtitleIcon'
          phosphor='ClosedCaptioningIcon'
          remixicon='RiClosedCaptioningLine'
          className='text- size-4'
        />
      ),
      tooltip: (
        <>
          Turn on captions <Kbd>C</Kbd> or <Kbd>Shift + C</Kbd>
        </>
      )
    },
    {
      type: 'raise hand',
      icon: (
        <IconPlaceholder
          lucide='HandIcon'
          tabler='IconHandGrab'
          hugeicons='HandGrabIcon'
          phosphor='HandGrabbingIcon'
          remixicon='RiHand'
          className='text- size-4'
        />
      ),
      tooltip: (
        <>
          Raise hand <Kbd>R</Kbd>
        </>
      )
    },
    {
      type: 'users',
      icon: (
        <IconPlaceholder
          lucide='UsersIcon'
          tabler='IconUsers'
          hugeicons='UserGroup03Icon'
          phosphor='UsersIcon'
          remixicon='RiGroupLine'
          className='text- size-4'
        />
      ),
      tooltip: (
        <>
          Show participants <Kbd>P</Kbd>
        </>
      )
    },
    {
      type: 'message',
      icon: (
        <IconPlaceholder
          lucide='MessageSquareMoreIcon'
          tabler='IconMessageCircle'
          hugeicons='MessageIcon'
          phosphor='ChatCircleDotsIcon'
          remixicon='RiMessage2Line'
          className='text- size-4'
        />
      ),
      tooltip: (
        <>
          Open chat <Kbd>Enter</Kbd>
        </>
      )
    },
    {
      type: 'reactions',
      icon: (
        <IconPlaceholder
          lucide='SmileIcon'
          tabler='IconMoodSmile'
          hugeicons='SmileIcon'
          phosphor='SmileyIcon'
          remixicon='RiEmotionHappyLine'
          className='text- size-4'
        />
      ),
      tooltip: (
        <>
          Open reactions <Kbd>E</Kbd>
        </>
      )
    },
    {
      type: 'more',
      icon: (
        <IconPlaceholder
          lucide='EllipsisVerticalIcon'
          tabler='IconDotsVertical'
          hugeicons='MoreVerticalCircle01Icon'
          phosphor='DotsThreeVerticalIcon'
          remixicon='RiMore2Line'
          className='text- size-4'
        />
      ),
      tooltip: <>More options</>
    }
  ]

  return <VideoCall controler={controler} />
}

export default VideoCallPage
