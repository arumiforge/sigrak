import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import Pricing from '@/components/shadcn-studio/blocks/pricing-component-02/pricing-component-02'

const features = [
  [
    {
      icon: (
        <IconPlaceholder
          lucide='CloudUploadIcon'
          tabler='IconCloudUpload'
          hugeicons='CloudUploadIcon'
          phosphor='CloudArrowUpIcon'
          remixicon='RiUploadCloudLine'
          className='size-6'
        />
      ),
      title: 'Cloud Storage',
      description: 'Up to 100GB for works'
    },
    {
      icon: (
        <IconPlaceholder
          lucide='ComponentIcon'
          tabler='IconComponents'
          hugeicons='ComponentIcon'
          phosphor='DiamondsFourIcon'
          remixicon='RiFunctionLine'
          className='size-6'
        />
      ),
      title: 'API Access',
      description: 'Create anything you want'
    },
    {
      icon: (
        <IconPlaceholder
          lucide='MessageSquareTextIcon'
          tabler='IconMessage'
          hugeicons='Chat01Icon'
          phosphor='ChatTextIcon'
          remixicon='RiMessageLine'
          className='size-6'
        />
      ),
      title: 'Live Chat',
      description: 'Connect with your customers'
    }
  ],
  [
    {
      icon: (
        <IconPlaceholder
          lucide='UserIcon'
          tabler='IconUser'
          hugeicons='User02Icon'
          phosphor='UserIcon'
          remixicon='RiUserLine'
          className='size-6'
        />
      ),
      title: 'Unlimited Accounts',
      description: "We don't limit you to create accounts"
    },
    {
      icon: (
        <IconPlaceholder
          lucide='SparkleIcon'
          tabler='IconSparkles2'
          hugeicons='SparklesIcon'
          phosphor='StarFourIcon'
          remixicon='RiShining2Line'
          className='size-6'
        />
      ),
      title: 'Custom Domain',
      description: 'Add your custom domain'
    },
    {
      icon: (
        <IconPlaceholder
          lucide='Share2Icon'
          tabler='IconShare'
          hugeicons='Share08Icon'
          phosphor='ShareNetworkIcon'
          remixicon='RiShare2Line'
          className='size-6'
        />
      ),
      title: 'Share Information',
      description: 'Easily share your message'
    }
  ]
]

const PricingPage = () => {
  return <Pricing features={features} />
}

export default PricingPage
