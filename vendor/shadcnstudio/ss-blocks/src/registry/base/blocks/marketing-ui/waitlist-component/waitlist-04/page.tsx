import Waitlist from '@/components/shadcn-studio/blocks/waitlist-04/waitlist-04'

const avatars = [
  {
    src: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-11.png',
    name: 'Alice Monroe',
    fallback: 'AM'
  },
  {
    src: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-12.png',
    name: 'James Carter',
    fallback: 'JC'
  },
  {
    src: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-14.png',
    name: 'Sofia Patel',
    fallback: 'SP'
  },
  {
    src: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-13.png',
    name: 'Ryan Hughes',
    fallback: 'RH'
  }
]

const WaitlistPage = () => {
  return <Waitlist avatars={avatars} />
}

export default WaitlistPage
