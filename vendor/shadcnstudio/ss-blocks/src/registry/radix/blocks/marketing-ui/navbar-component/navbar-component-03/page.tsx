import Navbar from '@/components/shadcn-studio/blocks/navbar-component-03/navbar-component-03'

const navigationData = [
  {
    title: 'How to use',
    href: '#'
  },
  {
    title: 'Careers',
    href: '#'
  },
  {
    title: 'Blogs',
    href: '#'
  },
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
    title: 'Contact Us',
    href: '#'
  }
]

const NavbarPage = () => {
  return <Navbar navigationData={navigationData} />
}

export default NavbarPage
