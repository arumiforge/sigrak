import WaitList from '@/components/shadcn-studio/blocks/waitlist-03/waitlist-03'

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
  return <WaitList navigationData={navigationData} />
}

export default WaitlistPage
