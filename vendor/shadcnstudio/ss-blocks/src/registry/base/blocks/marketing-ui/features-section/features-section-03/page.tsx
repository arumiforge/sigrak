import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import Features from '@/components/shadcn-studio/blocks/features-section-03/features-section-03'

const featuresList = [
  {
    icon: (
      <IconPlaceholder
        lucide='LayersIcon'
        tabler='IconStack2'
        hugeicons='Layers01Icon'
        phosphor='StackIcon'
        remixicon='RiStackLine'
      />
    ),
    title: 'Solid Tech-Stack',
    description: 'Utilizes Laravel, Tailwind, Livewire, Alpine.JS, and FilamentPHP for a powerful experience.'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='PlaneTakeoffIcon'
        tabler='IconPlaneDeparture'
        hugeicons='AirplaneTakeOff01Icon'
        phosphor='AirplaneTakeoffIcon'
        remixicon='RiFlightTakeoffLine'
      />
    ),
    title: 'Ready for Production',
    description: 'No need to waste time on configurations; everything is set for deployment.'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='CodeXmlIcon'
        tabler='IconCode'
        hugeicons='SourceCodeIcon'
        phosphor='Code'
        remixicon='RiCodeSSlashLine'
      />
    ),
    title: 'Clean Code',
    description: 'A simple, clean, well-commented codebase that is fully customizable and easy to extend.'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='MousePointerClickIcon'
        tabler='IconClick'
        hugeicons='CursorMagicSelection04Icon'
        phosphor='CursorClickIcon'
        remixicon='RiCursorLine'
      />
    ),
    title: '1-Click Deployment',
    description: "Deploy your SaaS swiftly with Laravel's one-click deployment powered by PHP Deployer."
  }
]

const FeaturesPage = () => {
  return <Features featuresList={featuresList} />
}

export default FeaturesPage
