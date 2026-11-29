import Navbar from '@/components/shadcn-studio/blocks/navbar-component-15/navbar-component-15'

const navigationData = [
  { title: 'Home', href: '#' },
  {
    title: 'Tour Packages',
    items: [
      { title: 'Packages', href: '#' },
      { title: 'Special Offers', href: '#' }
    ]
  },
  {
    title: 'Destinations',
    items: [
      { title: 'Egypt', href: '#' },
      { title: 'Jordan', href: '#' },
      { title: 'Mexico', href: '#' }
    ]
  },
  { title: 'About Us', href: '#' }
]

const NavbarPage = () => {
  return <Navbar navigationData={navigationData} />
}

export default NavbarPage
