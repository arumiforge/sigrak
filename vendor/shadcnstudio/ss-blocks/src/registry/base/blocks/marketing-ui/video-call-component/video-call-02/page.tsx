import VideoCall, { type VideoCallData } from '@/components/shadcn-studio/blocks/video-call-02/video-call-02'

const videoCallData: VideoCallData = {
  meeting: {
    title: 'Product Design Meeting',
    participantCount: 4,
    meetingId: 'wrs-qwer-pcv',
    time: '12:35 pm'
  },
  feeds: [
    {
      id: 'carla',
      name: 'Carla Franci',
      mediaType: 'image',
      src: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/video-call/image-06.png',
      isFeatured: true
    },
    {
      id: 'craig',
      name: 'Craig Vetrovs',
      mediaType: 'image',
      src: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/video-call/image-09.png'
    },
    {
      id: 'martin',
      name: 'Martin Rhiel Madsen',
      mediaType: 'image',
      src: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/video-call/image-08.png',
      isMuted: true
    },
    {
      id: 'marley',
      name: 'Marley Aminoff',
      mediaType: 'image',
      src: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/video-call/image-07.png'
    }
  ],
  inMeeting: {
    label: 'In the meeting',
    participants: [
      {
        id: 'carla',
        name: 'Carla Franci',
        avatar: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/video-call/img-36.png',
        fallback: 'CF'
      },
      {
        id: 'craig',
        name: 'Craig Vetrovs',
        avatar: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/video-call/img-35.png',
        fallback: 'CV'
      },
      {
        id: 'ann',
        name: 'Ann Bator',
        avatar: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/video-call/img-37.png',
        fallback: 'AB',
        hasHandRaised: true
      },
      {
        id: 'paityn',
        name: 'Paityn Curtis',
        avatar: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/video-call/img-33.png',
        fallback: 'PC',
        isYou: true,
        isCameraOff: true
      }
    ]
  },
  invited: {
    label: 'Invited',
    participants: [
      {
        id: 'marley',
        name: 'Marley Aminoff',
        avatar: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/video-call/img-32.png',
        fallback: 'MA'
      },
      {
        id: 'james',
        name: 'James Carter',
        avatar: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/video-call/img-31.png',
        fallback: 'JC'
      }
    ]
  },
  offline: {
    label: 'Offline',
    participants: [
      {
        id: 'alice',
        name: 'Alice Monroe',
        avatar: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/video-call/img-29.png',
        fallback: 'AM'
      },
      {
        id: 'ryan',
        name: 'Ryan Hughes',
        avatar: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/video-call/img-28.png',
        fallback: 'RH'
      },
      {
        id: 'daniel',
        name: 'Daniel Wong',
        avatar: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/video-call/img-27.png',
        fallback: 'DW'
      }
    ]
  },
  controls: {
    isMicOn: true,
    isCameraOn: false,
    isCaptionsOn: false,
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
