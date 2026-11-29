import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import Features from '@/components/shadcn-studio/blocks/features-section-19/features-section-19'

const features = [
  {
    title: 'Automated Task',
    description: 'Automatically assign tasks.',
    icon: (
      <IconPlaceholder
        lucide='SettingsIcon'
        tabler='IconSettings'
        hugeicons='SettingsIcon'
        phosphor='GearIcon'
        remixicon='RiSettings3Line'
      />
    )
  },
  {
    title: 'Smart Task Routing',
    description: 'Route tasks directly to team.',
    icon: (
      <IconPlaceholder
        lucide='SmartphoneNfcIcon'
        tabler='IconAccessPoint'
        hugeicons='SmartphoneNfcIcon'
        phosphor='ContactlessPaymentIcon'
        remixicon='RiRfidLine'
      />
    )
  },
  {
    title: 'Conditional Triggers',
    description: 'Set triggers to initate task actions.',
    icon: (
      <IconPlaceholder
        lucide='BrainIcon'
        tabler='IconBrain'
        hugeicons='AiBrain01Icon'
        phosphor='BrainIcon'
        remixicon='RiBrainLine'
      />
    )
  },
  {
    title: 'Integration Autos',
    description: 'Automate and integrate task.',
    icon: (
      <IconPlaceholder
        lucide='CopyIcon'
        tabler='IconCopy'
        hugeicons='CopyIcon'
        phosphor='CopyIcon'
        remixicon='RiFileCopyLine'
      />
    )
  }
]

const FeaturesPage = () => {
  return <Features features={features} />
}

export default FeaturesPage
