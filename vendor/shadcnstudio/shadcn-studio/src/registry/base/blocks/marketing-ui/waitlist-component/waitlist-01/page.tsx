import Waitlist from '@/registry/base/components/blocks/waitlist-01/waitlist-01'

const threads = [
  {
    username: 'milly',
    date: '03/08/2024',
    body: 'Easy to adopt, powerful in practice. It helped our team move faster without sacrificing quality.',
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/waitlist/image-05.png'
  },
  {
    username: 'carter',
    date: '23/04/2024',
    body: "This software streamlined my workflow and removed a lot of repetitive tasks. It's become part of my daily process.",
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/waitlist/image-06.png'
  },
  {
    username: 'mark',
    date: '12/06/2024',
    body: 'The level of precision and reliability is impressive. It feels like working with an intelligent assistant rather than just another tool.',
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/waitlist/image-07.png'
  },
  {
    username: 'daniel_wong',
    date: '06/09/2024',
    body: 'Thoughtfully built and incredibly smooth. Every detail shows care for the user experience.',
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/waitlist/image-08.png'
  },
  {
    username: 'sofia',
    date: '18/07/2024',
    body: 'Onboarding was seamless. The interface is intuitive and the results speak for themselves.',
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/waitlist/img-19.png'
  }
]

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
    fallback: 'RH'
  }
]

const WaitlistPage = () => {
  return <Waitlist threads={threads} avatars={avatars} />
}

export default WaitlistPage
