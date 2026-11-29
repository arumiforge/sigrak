import Navbar from '@/components/shadcn-studio/blocks/navbar-component-09/navbar-component-09'

const navigationItems = [
  {
    title: 'Home',
    href: '#'
  },
  {
    title: 'Products',
    href: '#'
  },
  {
    title: 'About Us',
    href: '#'
  },
  {
    title: 'Pricing',
    href: '#'
  }
]

const NavbarPage = () => {
  return <Navbar navigationData={navigationItems} />
}

export default NavbarPage
