import Navbar from '@/registry/radix/components/blocks/navbar-component-01/navbar-component-01'

const navigationData = [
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
  return (
    <div className='h-60'>
      <Navbar navigationData={navigationData} />
    </div>
  )
}

export default NavbarPage
