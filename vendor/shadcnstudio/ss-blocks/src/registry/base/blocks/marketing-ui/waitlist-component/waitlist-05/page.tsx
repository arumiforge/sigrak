import Waitlist from '@/components/shadcn-studio/blocks/waitlist-05/waitlist-05'

const navigationData = [
  {
    title: 'Home',
    href: '#'
  },
  {
    title: 'About Us',
    href: '#'
  },
  {
    title: 'Features',
    href: '#'
  }
]

const WaitlistPage = () => {
  return <Waitlist navigationData={navigationData} />
}

export default WaitlistPage
