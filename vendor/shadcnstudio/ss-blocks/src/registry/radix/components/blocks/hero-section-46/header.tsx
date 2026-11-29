import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import Navbar from '@/components/shadcn-studio/blocks/navbar-component-16/navbar-component-16'
import SkillsphereLogo from '@/assets/svg/skillsphere-logo'

const featuredCourse = {
  title: 'Product Strategy & Business Scaling',
  description: 'Learn how to shape product direction and scale a business from early traction to sustainable growth.',
  image:
    'https://cdn.shadcnstudio.com/ss-assets/landing-page/templates-page/skillsphere/images/course-section/course-2.png'
}

const courseMenuGroups = [
  {
    title: 'Foundations of Product Strategy',
    links: [
      {
        label: 'Why Product Strategy Isn’t Just a Roadmap',
        icon: (
          <IconPlaceholder
            lucide='CirclePlayIcon'
            tabler='IconPlayerPlay'
            hugeicons='PlayCircleIcon'
            phosphor='PlayCircleIcon'
            remixicon='RiPlayCircleLine'
            className='size-4'
          />
        )
      },
      {
        label: 'The Four Pillars of Product Strategy',
        icon: (
          <IconPlaceholder
            lucide='BookOpenIcon'
            tabler='IconBook'
            hugeicons='BookOpen01Icon'
            phosphor='BookOpenIcon'
            remixicon='RiBookOpenLine'
            className='size-4'
          />
        )
      },
      {
        label: 'Setting Up Your Strategy Workspace',
        icon: (
          <IconPlaceholder
            lucide='BookOpenIcon'
            tabler='IconBook'
            hugeicons='BookOpen01Icon'
            phosphor='BookOpenIcon'
            remixicon='RiBookOpenLine'
            className='size-4'
          />
        )
      },
      {
        label: 'L2 Foundations of Product Strategy',
        icon: (
          <IconPlaceholder
            lucide='ClipboardCheckIcon'
            tabler='IconClipboardCheck'
            hugeicons='Task01Icon'
            phosphor='ClipboardTextIcon'
            remixicon='RiClipboardLine'
            className='size-4'
          />
        )
      }
    ]
  }
]

const megaMenuColumns = [
  {
    title: 'Company',
    links: [
      { label: 'Mentor List' },
      { label: 'Career' },
      { label: 'Blog List' },
      { label: 'Affiliation Program' },
      { label: 'Support' },
      { label: 'Privacy Policy' }
    ]
  },
  {
    title: 'Authentication',
    links: [
      { label: 'Login' },
      { label: 'Register' },
      { label: 'Forgot Password' },
      { label: 'Reset Password' },
      { label: 'Two Factor Authentication' },
      { label: 'Verify Email' }
    ]
  },
  {
    title: 'Profile Pages',
    links: [
      { label: 'My Profile' },
      { label: 'Wishlist' },
      { label: 'Purchased Courses' },
      { label: 'My Certificates' },
      { label: 'Create Course' }
    ]
  },
  {
    title: 'Account & Billing',
    links: [
      { label: 'Course Dashboard' },
      { label: 'Payment Methods' },
      { label: 'Subscription' },
      { label: 'Credits' },
      { label: 'Refer a Friend' }
    ]
  }
]

const labels = {
  home: 'Home',
  courses: 'Courses',
  pages: 'Pages',
  successStories: 'Success Stories',
  pricing: 'Pricing',
  about: 'About Us',
  profile: 'Profile',
  module: 'Module 01',
  browseCourses: 'Browse all courses',
  viewCourse: 'View Course',
  brand: 'SkillSphere',
  homeLabel: 'SkillSphere home',
  navigation: 'Main navigation',
  searchLabel: 'Search',
  notificationsLabel: 'Open notifications',
  profileLabel: 'Open profile',
  openMenu: 'Open menu',
  closeMenu: 'Close menu',
  menuDescription: 'Main navigation menu',
  wishlistLabel: 'Open wishlist with {count} courses'
}

const routes = {
  home: '#',
  courses: '#',
  successStories: '#',
  pricing: '#',
  about: '#',
  profile: '#'
}

const profile = {
  firstName: 'Charlotte',
  lastName: 'Rose',
  avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-1.png'
}

const wishlistCount = 0
const activeKey = 'home' as const

const icons = {
  chevronDown: (
    <IconPlaceholder
      lucide='ChevronDownIcon'
      tabler='IconChevronDown'
      hugeicons='ArrowDown01Icon'
      phosphor='CaretDownIcon'
      remixicon='RiArrowDownSLine'
      className='size-4'
    />
  ),
  chevronDownSmall: (
    <IconPlaceholder
      lucide='ChevronDownIcon'
      tabler='IconChevronDown'
      hugeicons='ArrowDown01Icon'
      phosphor='CaretDownIcon'
      remixicon='RiArrowDownSLine'
      className='size-3.5'
    />
  ),
  arrowRight: (
    <IconPlaceholder
      lucide='ArrowRightIcon'
      tabler='IconArrowRight'
      hugeicons='ArrowRight02Icon'
      phosphor='ArrowRightIcon'
      remixicon='RiArrowRightLine'
      className='size-4'
    />
  ),
  arrowRightSmall: (
    <IconPlaceholder
      lucide='ArrowRightIcon'
      tabler='IconArrowRight'
      hugeicons='ArrowRight02Icon'
      phosphor='ArrowRightIcon'
      remixicon='RiArrowRightLine'
      className='size-3.5'
    />
  ),
  search: (
    <IconPlaceholder
      lucide='SearchIcon'
      tabler='IconSearch'
      hugeicons='SearchIcon'
      phosphor='MagnifyingGlassIcon'
      remixicon='RiSearchLine'
      className='size-4.5'
    />
  ),
  heart: (
    <IconPlaceholder
      lucide='HeartIcon'
      tabler='IconHeart'
      hugeicons='FavouriteIcon'
      phosphor='HeartIcon'
      remixicon='RiHeartLine'
      className='size-4.5'
    />
  ),
  bell: (
    <IconPlaceholder
      lucide='BellIcon'
      tabler='IconBell'
      hugeicons='Notification01Icon'
      phosphor='BellIcon'
      remixicon='RiNotificationLine'
      className='size-4.5'
    />
  ),
  close: (
    <IconPlaceholder
      lucide='XIcon'
      tabler='IconX'
      hugeicons='Cancel01Icon'
      phosphor='XIcon'
      remixicon='RiCloseLine'
      className='size-4.5'
    />
  ),
  menu: (
    <IconPlaceholder
      lucide='MenuIcon'
      tabler='IconMenu2'
      hugeicons='Menu01Icon'
      phosphor='ListIcon'
      remixicon='RiMenuLine'
      className='size-4.5'
    />
  )
}

const Header = () => {
  return (
    <Navbar
      logo={<SkillsphereLogo className='size-8.5' />}
      featuredCourse={featuredCourse}
      courseMenuGroups={courseMenuGroups}
      megaMenuColumns={megaMenuColumns}
      profile={profile}
      wishlistCount={wishlistCount}
      activeKey={activeKey}
      labels={labels}
      routes={routes}
      icons={icons}
    />
  )
}

export default Header
