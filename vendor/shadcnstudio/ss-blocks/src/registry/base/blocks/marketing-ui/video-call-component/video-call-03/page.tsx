import VideoCall, { type VideoCallData } from '@/components/shadcn-studio/blocks/video-call-03/video-call-03'

const videoCallData: VideoCallData = {
  meeting: {
    title: 'Design Team Meeting',
    meetingId: 'wrs-qwer-pcv',
    time: '12:35 pm'
  },
  featuredFeed: {
    id: 'main',
    name: 'Design Team Meeting',
    mediaType: 'image',
    src: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/video-call/image-23.png',
    isMuted: true
  },
  participantFeeds: [
    {
      id: 'roger-1',
      name: 'Roger Culhane',
      mediaType: 'image',
      src: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/video-call/image-22.png'
    },
    {
      id: 'roger-2',
      name: 'Roger Culhane',
      mediaType: 'image',
      src: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/video-call/image-21.png',
      isMuted: true
    },
    {
      id: 'roger-3',
      name: 'Roger Culhane',
      mediaType: 'image',
      src: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/video-call/image-20.png'
    }
  ],
  avatarGroup: {
    avatars: [
      {
        avatar: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/video-call/img-39.png',
        fallback: 'PM'
      },
      {
        avatar: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/video-call/img-37.png',
        fallback: 'MS'
      },
      {
        avatar: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/video-call/img-38.png',
        fallback: 'SD'
      }
    ],
    overflowCount: 10
  },
  chat: {
    messages: [
      {
        id: '1',
        sender: 'Priya Malik',
        avatar: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/video-call/img-39.png',
        fallback: 'PM',
        text: 'Branch learning for start emerging organic. The team is making great progress on the new design system.',
        time: '3:23 PM'
      },
      {
        id: '2',
        sender: 'Mirant Shah',
        avatar: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/video-call/img-37.png',
        fallback: 'MS',
        text: 'Let me know if anyone has questions about the latest mockups.',
        time: '3:24 PM'
      },
      {
        id: '3',
        sender: 'Sneha Dutta',
        avatar: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/video-call/img-38.png',
        fallback: 'SD',
        text: 'Hey, anyone else struggling with the new component library?',
        time: '3:24 PM'
      },
      {
        id: '4',
        sender: 'You',
        avatar: '',
        fallback: 'Y',
        text: 'Just a little intro John, I am a product designer with 5 years of experience.',
        time: '3:25 PM',
        isYou: true
      },
      {
        id: '5',
        sender: 'You',
        avatar: '',
        fallback: 'Y',
        text: '👏👏👏',
        time: '3:26 PM',
        isYou: true
      },
      {
        id: '6',
        sender: 'You',
        avatar: '',
        fallback: 'Y',
        text: 'Still waiting on the design updates?',
        time: '3:27 PM',
        isYou: true
      }
    ],
    typingCount: 4
  },
  controls: {
    isMicOn: false,
    isCameraOn: false,
    isCaptionsOn: true,
    notifications: {
      participants: 2,
      chat: 3
    }
  }
}

const VideoCallPage = () => {
  return <VideoCall data={videoCallData} />
}

export default VideoCallPage
