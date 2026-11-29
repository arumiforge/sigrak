// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import StatisticsSupportHealth, {
  type SupportStatistic
} from '@/components/shadcn-studio/blocks/statistics-support-health'

const statistics: SupportStatistic[] = [
  {
    title: 'Resolved',
    icon: (
      <IconPlaceholder
        lucide='CircleCheckBigIcon'
        tabler='IconCircleCheck'
        hugeicons='CheckmarkCircle02Icon'
        phosphor='CheckCircleIcon'
        remixicon='RiCheckboxCircleLine'
        className='size-4'
      />
    ),
    periods: {
      week: {
        value: 6310,
        previous: 6060,
        caption: 'Improving',
        data: [38, 43, 48, 53, 49, 45, 50, 56, 61, 66, 62, 58, 63, 68, 72, 76]
      },
      month: {
        value: 26480,
        previous: 24790,
        caption: 'Climbing',
        data: [36, 41, 47, 52, 58, 54, 49, 55, 61, 67, 63, 69, 74, 78, 75, 80]
      },
      year: {
        value: 312900,
        previous: 281400,
        caption: 'Growing',
        data: [34, 40, 46, 52, 57, 53, 58, 64, 70, 66, 61, 67, 73, 78, 82, 86]
      }
    }
  },
  {
    title: 'Escalated',
    icon: (
      <IconPlaceholder
        lucide='CircleAlertIcon'
        tabler='IconAlertCircle'
        hugeicons='Alert02Icon'
        phosphor='WarningCircleIcon'
        remixicon='RiErrorWarningLine'
        className='size-4'
      />
    ),
    periods: {
      week: {
        value: 215,
        previous: 218,
        caption: 'Easing',
        data: [70, 64, 58, 52, 57, 62, 56, 50, 44, 48, 42, 38, 43, 37, 33, 30]
      },
      month: {
        value: 934,
        previous: 967,
        caption: 'Cooling',
        data: [68, 62, 57, 62, 56, 50, 44, 39, 45, 50, 44, 38, 33, 37, 32, 28]
      },
      year: {
        value: 10860,
        previous: 11540,
        caption: 'Declining',
        data: [72, 66, 60, 54, 59, 53, 47, 42, 47, 52, 46, 40, 34, 30, 34, 28]
      }
    }
  },
  {
    title: 'Awaiting Reply',
    icon: (
      <IconPlaceholder
        lucide='MessageSquareIcon'
        tabler='IconMessage'
        hugeicons='MessageIcon'
        phosphor='ChatCircleIcon'
        remixicon='RiMessage2Line'
        className='size-4'
      />
    ),
    periods: {
      week: {
        value: 480,
        previous: 470,
        caption: 'Moving',
        data: [42, 46, 51, 56, 52, 48, 53, 58, 63, 60, 56, 61, 66, 70, 67, 72]
      },
      month: {
        value: 2015,
        previous: 1997,
        caption: 'Steady',
        data: [44, 48, 53, 49, 45, 50, 56, 61, 57, 53, 58, 63, 68, 64, 69, 73]
      },
      year: {
        value: 23740,
        previous: 24080,
        caption: 'Slowing',
        data: [60, 55, 50, 54, 59, 54, 49, 44, 48, 53, 48, 43, 47, 42, 38, 34]
      }
    }
  },
  {
    title: 'Stale Tickets',
    icon: (
      <IconPlaceholder
        lucide='ClockIcon'
        tabler='IconClock'
        hugeicons='Clock01Icon'
        phosphor='ClockIcon'
        remixicon='RiTimeLine'
        className='size-4'
      />
    ),
    periods: {
      week: {
        value: 92,
        previous: 92,
        caption: 'Stable',
        data: [50, 53, 57, 54, 50, 47, 50, 54, 57, 54, 51, 48, 50, 53, 55, 52]
      },
      month: {
        value: 388,
        previous: 388,
        caption: 'Holding',
        data: [50, 54, 58, 55, 51, 48, 51, 55, 58, 54, 50, 47, 50, 54, 52, 50]
      },
      year: {
        value: 4120,
        previous: 4215,
        caption: 'Clearing',
        data: [58, 55, 52, 49, 52, 55, 52, 48, 45, 48, 51, 47, 43, 40, 43, 41]
      }
    }
  }
]

const periodLabels = { week: 'this week', month: 'this month', year: 'this year' } as const

const footerTexts = Object.fromEntries(
  (Object.keys(periodLabels) as (keyof typeof periodLabels)[]).map(period => {
    const total = statistics.reduce((sum, { periods }) => sum + periods[period].value, 0)
    const resolved = statistics[0].periods[period].value
    const resolvedShare = Math.round((resolved / total) * 100)

    return [
      period,
      `${total.toLocaleString('en-US')} tickets tracked ${periodLabels[period]}. ${resolvedShare}% resolved.`
    ]
  })
) as Record<keyof typeof periodLabels, string>

const StatisticsCardPreview = () => {
  return (
    <div className='py-8 sm:py-16 lg:py-24'>
      <div className='mx-auto max-w-7xl px-4 sm:px-6 lg:px-8'>
        <StatisticsSupportHealth
          title='Support Health'
          description='Ticket volume, response pressure, and aging queues in one pass.'
          statistics={statistics}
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
