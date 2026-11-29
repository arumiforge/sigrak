import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import AboutUs from '@/components/shadcn-studio/blocks/about-us-page-08/about-us-page-08'

const stats = [
  {
    icon: (
      <IconPlaceholder
        lucide='DownloadIcon'
        tabler='IconDownload'
        hugeicons='Download01Icon'
        phosphor='DownloadSimpleIcon'
        remixicon='RiDownload2Line'
      />
    ),
    number: '17M+',
    label: 'Downloads'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='UsersIcon'
        tabler='IconUsers'
        hugeicons='UserMultiple03Icon'
        phosphor='UsersIcon'
        remixicon='RiGroupLine'
      />
    ),
    number: '08M+',
    label: 'Followers'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='MessageSquareTextIcon'
        tabler='IconMessage'
        hugeicons='Chat01Icon'
        phosphor='ChatTextIcon'
        remixicon='RiMessageLine'
      />
    ),
    number: '2300+',
    label: 'Reviews'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='BoxIcon'
        tabler='IconBox'
        hugeicons='Blockchain01Icon'
        phosphor='CubeIcon'
        remixicon='RiBox3Line'
      />
    ),
    number: '150+',
    label: 'Couriers'
  }
]

const AboutUsPage = () => {
  return <AboutUs stats={stats} />
}

export default AboutUsPage
