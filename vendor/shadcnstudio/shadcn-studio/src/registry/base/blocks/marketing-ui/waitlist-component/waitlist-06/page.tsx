import WaitList from '@/registry/base/components/blocks/waitlist-06/waitlist-06'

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
    src: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-13.png',
    name: 'Sofia Patel',
    fallback: 'SP'
  },
  {
    src: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-14.png',
    name: 'Ryan Hughes',
    fallback: '+2k'
  }
]

const WaitListPage = () => {
  return <WaitList avatars={avatars} />
}

export default WaitListPage
