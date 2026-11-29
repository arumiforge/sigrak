// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import StatisticsMarketingPerformance, {
  type PerformanceMetric
} from '@/components/shadcn-studio/blocks/statistics-marketing-performance'

const metrics: PerformanceMetric[] = [
  {
    title: 'Leads',
    tone: 'green',
    icon: (
      <IconPlaceholder
        lucide='UsersIcon'
        tabler='IconUsers'
        hugeicons='UserGroup03Icon'
        phosphor='UsersIcon'
        remixicon='RiGroupLine'
        className='size-4'
      />
    ),
    periods: {
      week: {
        value: 412,
        previous: 399,
        goal: 530,
        data: [41, 42, 43, 45, 44, 42, 45, 49, 51, 52, 51, 50, 54, 57, 58, 59]
      },
      month: {
        value: 1764,
        previous: 1632,
        goal: 2000,
        data: [34, 36, 35, 34, 41, 45, 47, 49, 51, 49, 48, 55, 60, 62, 64, 66]
      },
      '3months': {
        value: 5210,
        previous: 4677,
        goal: 5600,
        data: [33, 35, 38, 38, 37, 42, 47, 49, 51, 53, 56, 55, 56, 61, 65, 67]
      }
    }
  },
  {
    title: 'Visitors',
    tone: 'blue',
    icon: (
      <IconPlaceholder
        lucide='GlobeIcon'
        tabler='IconWorld'
        hugeicons='Globe02Icon'
        phosphor='GlobeIcon'
        remixicon='RiGlobalLine'
        className='size-4'
      />
    ),
    periods: {
      week: {
        value: 9860,
        previous: 10120,
        goal: 16000,
        data: [58, 57, 56, 55, 56, 58, 55, 51, 49, 48, 49, 50, 46, 44, 43, 42]
      },
      month: {
        value: 41230,
        previous: 43560,
        goal: 55000,
        data: [62, 60, 61, 61, 57, 54, 52, 51, 49, 51, 51, 46, 43, 41, 40, 38]
      },
      '3months': {
        value: 118540,
        previous: 129200,
        goal: 228000,
        data: [66, 64, 62, 63, 65, 58, 53, 51, 49, 47, 45, 47, 46, 39, 36, 34]
      }
    }
  },
  {
    title: 'Click-through Rate',
    tone: 'purple',
    suffix: '%',
    decimals: 1,
    icon: (
      <IconPlaceholder
        lucide='PercentIcon'
        tabler='IconCirclePercentage'
        hugeicons='PercentIcon'
        phosphor='PercentIcon'
        remixicon='RiDiscountPercentLine'
        className='size-4'
      />
    ),
    periods: {
      week: {
        value: 2.9,
        previous: 2.8,
        goal: 3.1,
        data: [41, 42, 43, 44, 44, 42, 45, 49, 51, 52, 51, 50, 55, 57, 58, 59]
      },
      month: {
        value: 3.4,
        previous: 3.2,
        goal: 7.2,
        data: [37, 38, 38, 38, 43, 46, 47, 49, 51, 50, 49, 54, 58, 60, 62, 63]
      },
      '3months': {
        value: 3.7,
        previous: 3.4,
        goal: 5.4,
        data: [33, 35, 38, 38, 37, 42, 47, 49, 51, 53, 56, 55, 56, 61, 65, 67]
      }
    }
  },
  {
    title: 'Avg. Deal Size',
    tone: 'amber',
    prefix: '$',
    icon: (
      <IconPlaceholder
        lucide='CreditCardIcon'
        tabler='IconCreditCard'
        hugeicons='CreditCardIcon'
        phosphor='CreditCardIcon'
        remixicon='RiBankCardLine'
        className='size-4'
      />
    ),
    periods: {
      week: {
        value: 4310,
        previous: 4345,
        goal: 12300,
        data: [55, 55, 54, 53, 54, 57, 54, 50, 50, 49, 50, 52, 48, 46, 45, 45]
      },
      month: {
        value: 4820,
        previous: 4730,
        goal: 5900,
        data: [43, 44, 43, 42, 46, 48, 49, 50, 50, 48, 47, 51, 54, 55, 56, 57]
      },
      '3months': {
        value: 5140,
        previous: 4960,
        goal: 5400,
        data: [41, 42, 43, 42, 41, 45, 48, 49, 51, 52, 53, 51, 52, 56, 58, 59]
      }
    }
  }
]

const periodLabels = { week: 'this week', month: 'this month', '3months': 'in the last 3 months' } as const

const footerTexts = Object.fromEntries(
  (Object.keys(periodLabels) as (keyof typeof periodLabels)[]).map(period => {
    const leads = metrics[0].periods[period].value
    const visitors = metrics[1].periods[period].value
    const conversion = ((leads / visitors) * 100).toFixed(1)

    return [
      period,
      `${leads.toLocaleString('en-US')} leads from ${visitors.toLocaleString('en-US')} visitors ${periodLabels[period]}. ${conversion}% visitor-to-lead rate.`
    ]
  })
) as Record<keyof typeof periodLabels, string>

const StatisticsCardPreview = () => {
  return (
    <div className='py-8 sm:py-16 lg:py-24'>
      <div className='mx-auto max-w-7xl px-4 sm:px-6 lg:px-8'>
        <StatisticsMarketingPerformance
          title='Marketing Performance'
          description='Four headline metrics with progress toward this period’s goals.'
          metrics={metrics}
          footerTexts={footerTexts}
          footerIcon={
            <IconPlaceholder
              lucide='CircleQuestionMarkIcon'
              tabler='IconHelpCircle'
              hugeicons='HelpCircleIcon'
              phosphor='QuestionIcon'
              remixicon='RiQuestionLine'
              className='size-4'
            />
          }
          actionIcon={
            <IconPlaceholder
              lucide='ArrowRightIcon'
              tabler='IconArrowRight'
              hugeicons='ArrowRight01Icon'
              phosphor='ArrowRightIcon'
              remixicon='RiArrowRightLine'
              className='size-4'
            />
          }
        />
      </div>
    </div>
  )
}

export default StatisticsCardPreview
