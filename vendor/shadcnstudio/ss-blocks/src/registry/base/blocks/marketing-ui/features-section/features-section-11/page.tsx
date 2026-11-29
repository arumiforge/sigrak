import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import Features from '@/components/shadcn-studio/blocks/features-section-11/features-section-11'

const leftSection = [
  {
    icon: (
      <IconPlaceholder
        lucide='CalendarRangeIcon'
        tabler='IconCalendarWeek'
        hugeicons='Calendar02Icon'
        phosphor='CalendarDotsIcon'
        remixicon='RiCalendarTodoLine'
      />
    ),
    title: 'User Onboarding Flows',
    description: 'Design custom onboarding experiences to guide users through your product'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='LayoutPanelLeftIcon'
        tabler='IconLayout'
        hugeicons='LayoutPanelLeft'
        phosphor='LayoutIcon'
        remixicon='RiLayoutLeftLine'
      />
    ),
    title: 'Result Tracking',
    description: 'Monitor the performance of your SaaS product with real-time analytics.'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='Layers2Icon'
        tabler='IconStack'
        hugeicons='LayerIcon'
        phosphor='StackSimpleIcon'
        remixicon='RiStackLine'
      />
    ),
    title: 'App Integrations',
    description: 'Bring all your tools & data together & join with many of other apps.'
  }
]

const rightSection = [
  {
    icon: (
      <IconPlaceholder
        lucide='PresentationIcon'
        tabler='IconPresentation'
        hugeicons='Presentation01Icon'
        phosphor='PresentationIcon'
        remixicon='RiSlideshow2Line'
      />
    ),
    title: 'Presentation',
    description: 'Create and share live product demos or pitch decks directly from the platform.'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='BookOpenIcon'
        tabler='IconBook'
        hugeicons='BookOpen01Icon'
        phosphor='BookOpenIcon'
        remixicon='RiBookOpenLine'
      />
    ),
    title: 'Special Guide',
    description: 'Step-by-step product-building guide to help launch faster.'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='DatabaseIcon'
        tabler='IconDatabase'
        hugeicons='DatabaseIcon'
        phosphor='DatabaseIcon'
        remixicon='RiDatabase2Line'
      />
    ),
    title: 'Data Reporting',
    description: 'Comprehensive dashboards to track usage, churn, MRR, and other SaaS KPIs.'
  }
]

const FeaturesPage = () => {
  return <Features leftSection={leftSection} rightSection={rightSection} />
}

export default FeaturesPage
