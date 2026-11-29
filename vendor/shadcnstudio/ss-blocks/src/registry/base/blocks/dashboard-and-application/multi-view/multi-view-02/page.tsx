// Component Imports
import MultiView02 from '@/components/shadcn-studio/blocks/multi-view-02/multi-view-02'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

// Type Imports
import type { ProjectGroup, ProjectIcons } from '@/components/shadcn-studio/blocks/multi-view-02/multi-view-02'

const icons: ProjectIcons = {
  list: (
    <IconPlaceholder
      lucide='ListTodoIcon'
      tabler='IconListDetails'
      hugeicons='LeftToRightListBulletIcon'
      phosphor='ListChecksIcon'
      remixicon='RiListCheck2'
      className='size-3.5'
    />
  ),
  board: (
    <IconPlaceholder
      lucide='PanelsTopLeftIcon'
      tabler='IconColumns3'
      hugeicons='LayoutThreeColumnIcon'
      phosphor='SquareSplitHorizontalIcon'
      remixicon='RiLayoutColumnLine'
      className='size-3.5'
    />
  ),
  plus: (
    <IconPlaceholder
      lucide='PlusIcon'
      tabler='IconPlus'
      hugeicons='PlusSignIcon'
      phosphor='PlusIcon'
      remixicon='RiAddLine'
      className='size-3.5'
    />
  ),
  chevron: (
    <IconPlaceholder
      lucide='ChevronRightIcon'
      tabler='IconChevronRight'
      hugeicons='ArrowRight01Icon'
      phosphor='CaretRightIcon'
      remixicon='RiArrowRightSLine'
      className='size-3.5'
    />
  ),
  calendar: (
    <IconPlaceholder
      lucide='CalendarIcon'
      tabler='IconCalendar'
      hugeicons='Calendar04Icon'
      phosphor='CalendarBlankIcon'
      remixicon='RiCalendarLine'
      className='size-3.5'
    />
  ),
  user: (
    <IconPlaceholder
      lucide='UserIcon'
      tabler='IconUser'
      hugeicons='UserIcon'
      phosphor='UserIcon'
      remixicon='RiUserLine'
      className='size-3.5'
    />
  ),
  box: (
    <IconPlaceholder
      lucide='BoxIcon'
      tabler='IconBox'
      hugeicons='PackageIcon'
      phosphor='CubeIcon'
      remixicon='RiBox3Line'
      className='size-3.5'
    />
  ),
  star: (
    <IconPlaceholder
      lucide='StarIcon'
      tabler='IconStar'
      hugeicons='StarIcon'
      phosphor='StarIcon'
      remixicon='RiStarLine'
      className='size-3.5'
    />
  ),
  starFilled: (
    <IconPlaceholder
      lucide='StarIcon'
      tabler='IconStarFilled'
      hugeicons='StarIcon'
      phosphor='StarIcon'
      remixicon='RiStarFill'
      className='size-3.5 fill-current text-yellow-500'
    />
  ),
  trash: (
    <IconPlaceholder
      lucide='TrashIcon'
      tabler='IconTrash'
      hugeicons='Delete01Icon'
      phosphor='TrashSimpleIcon'
      remixicon='RiDeleteBin7Line'
      className='size-3.5'
    />
  )
}

const health = {
  track: {
    label: 'On track',
    className: 'text-green-500',
    icon: (
      <IconPlaceholder
        lucide='WifiIcon'
        tabler='IconWifi'
        hugeicons='Wifi01Icon'
        phosphor='WifiHighIcon'
        remixicon='RiWifiLine'
        className='size-3.5'
      />
    )
  },
  risk: {
    label: 'At risk',
    className: 'text-amber-500',
    icon: (
      <IconPlaceholder
        lucide='TriangleAlertIcon'
        tabler='IconAlertTriangle'
        hugeicons='Alert02Icon'
        phosphor='WarningIcon'
        remixicon='RiAlertLine'
        className='size-3.5'
      />
    )
  },
  none: {
    label: 'No updates',
    className: 'text-muted-foreground',
    icon: (
      <IconPlaceholder
        lucide='MinusIcon'
        tabler='IconMinus'
        hugeicons='MinusSignIcon'
        phosphor='MinusIcon'
        remixicon='RiSubtractLine'
        className='size-3.5'
      />
    )
  }
}

const priority = {
  high: {
    label: 'High',
    icon: (
      <IconPlaceholder
        lucide='ChartNoAxesColumnIncreasingIcon'
        tabler='IconAntennaBars5'
        hugeicons='ChartNoAxesColumnIncreasingIcon'
        phosphor='CellSignalFullIcon'
        remixicon='RiSignalCellular3Line'
        className='size-3.5 text-orange-500'
      />
    )
  },
  medium: {
    label: 'Medium',
    icon: (
      <IconPlaceholder
        lucide='ChartNoAxesColumnIncreasingIcon'
        tabler='IconAntennaBars5'
        hugeicons='ChartNoAxesColumnIncreasingIcon'
        phosphor='CellSignalFullIcon'
        remixicon='RiSignalCellular3Line'
        className='size-3.5 text-yellow-500'
      />
    )
  },
  low: {
    label: 'Low',
    icon: (
      <IconPlaceholder
        lucide='ChartNoAxesColumnIncreasingIcon'
        tabler='IconAntennaBars5'
        hugeicons='ChartNoAxesColumnIncreasingIcon'
        phosphor='CellSignalFullIcon'
        remixicon='RiSignalCellular3Line'
        className='size-3.5 text-blue-500'
      />
    )
  },
  urgent: {
    label: 'Urgent',
    icon: (
      <IconPlaceholder
        lucide='CircleAlertIcon'
        tabler='IconAlertCircle'
        hugeicons='AlertCircleIcon'
        phosphor='WarningCircleIcon'
        remixicon='RiErrorWarningLine'
        className='size-3.5 text-red-500'
      />
    )
  }
}

const status = {
  progress: {
    label: 'In progress',
    icon: (
      <IconPlaceholder
        lucide='LoaderCircleIcon'
        tabler='IconLoader2'
        hugeicons='Loading03Icon'
        phosphor='CircleNotchIcon'
        remixicon='RiLoader4Line'
        className='size-3.5 text-orange-500'
      />
    )
  },
  completed: {
    label: 'Completed',
    icon: (
      <IconPlaceholder
        lucide='CircleCheckIcon'
        tabler='IconCircleCheck'
        hugeicons='CheckmarkCircle02Icon'
        phosphor='CheckCircleIcon'
        remixicon='RiCheckboxCircleLine'
        className='size-3.5 text-green-500'
      />
    )
  },
  backlog: {
    label: 'Backlog',
    icon: (
      <IconPlaceholder
        lucide='CircleIcon'
        tabler='IconCircle'
        hugeicons='CircleIcon'
        phosphor='CircleIcon'
        remixicon='RiCircleLine'
        className='text-muted-foreground size-3.5'
      />
    )
  },
  paused: {
    label: 'Paused',
    icon: (
      <IconPlaceholder
        lucide='PauseIcon'
        tabler='IconPlayerPause'
        hugeicons='PauseIcon'
        phosphor='PauseIcon'
        remixicon='RiPauseLine'
        className='text-muted-foreground size-3.5'
      />
    )
  }
}

const groups: ProjectGroup[] = [
  {
    id: 'alex',
    name: 'Alex Turner',
    lead: { name: 'Alex Turner', avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-1.png', initials: 'AT' },
    projects: [
      {
        id: 'proj-1',
        name: 'Q3 Sprint',
        summary: 'Core Q3 feature delivery',
        icon: (
          <span className='flex size-5 items-center justify-center rounded-md bg-blue-500/10 text-blue-500'>
            <IconPlaceholder
              lucide='BoxIcon'
              tabler='IconBox'
              hugeicons='PackageIcon'
              phosphor='CubeIcon'
              remixicon='RiBox3Line'
              className='size-3.5'
            />
          </span>
        ),
        health: health.track,
        priority: priority.high,
        status: status.progress,
        targetDate: 'Sep 30th, 2026',
        dateRange: 'Jun 1 → Sep 30, 2026',
        issues: 9,
        progress: 11
      },
      {
        id: 'proj-5',
        name: 'Authentication Revamp',
        summary: 'OAuth 2.0 migration',
        icon: (
          <span className='flex size-5 items-center justify-center rounded-md bg-green-500/10 text-green-500'>
            <IconPlaceholder
              lucide='BoxIcon'
              tabler='IconBox'
              hugeicons='PackageIcon'
              phosphor='CubeIcon'
              remixicon='RiBox3Line'
              className='size-3.5'
            />
          </span>
        ),
        health: health.track,
        priority: priority.high,
        status: status.completed,
        targetDate: 'May 30th, 2026',
        dateRange: 'Jan 15 → May 30, 2026',
        issues: 2,
        progress: 100
      }
    ]
  },
  {
    id: 'sofia',
    name: 'Sofia Chen',
    lead: { name: 'Sofia Chen', avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-4.png', initials: 'SC' },
    projects: [
      {
        id: 'proj-2',
        name: 'Marketing Campaign',
        summary: 'Q3 product launch campaign',
        icon: (
          <span className='flex size-5 items-center justify-center rounded-md bg-orange-500/10 text-orange-500'>
            <IconPlaceholder
              lucide='BoxIcon'
              tabler='IconBox'
              hugeicons='PackageIcon'
              phosphor='CubeIcon'
              remixicon='RiBox3Line'
              className='size-3.5'
            />
          </span>
        ),
        health: health.none,
        priority: priority.medium,
        status: status.backlog,
        targetDate: 'Oct 1st, 2026',
        dateRange: 'Aug 1 → Oct 1, 2026',
        issues: 6,
        progress: 0
      }
    ]
  },
  {
    id: 'raj',
    name: 'Raj Patel',
    lead: { name: 'Raj Patel', avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-3.png', initials: 'RP' },
    projects: [
      {
        id: 'proj-3',
        name: 'Infrastructure Upgrade',
        summary: 'Cloud migration and service upgrade',
        icon: (
          <span className='flex size-5 items-center justify-center rounded-md bg-red-500/10 text-red-500'>
            <IconPlaceholder
              lucide='BoxIcon'
              tabler='IconBox'
              hugeicons='PackageIcon'
              phosphor='CubeIcon'
              remixicon='RiBox3Line'
              className='size-3.5'
            />
          </span>
        ),
        health: health.risk,
        priority: priority.urgent,
        status: status.progress,
        targetDate: 'Aug 15th, 2026',
        dateRange: 'May 1 → Aug 15, 2026',
        issues: 2,
        progress: 0
      }
    ]
  },
  {
    id: 'emma',
    name: 'Emma Wilson',
    lead: { name: 'Emma Wilson', avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-2.png', initials: 'EW' },
    projects: [
      {
        id: 'proj-4',
        name: 'UI Redesign',
        summary: 'Full product UI redesign',
        icon: (
          <span className='flex size-5 items-center justify-center rounded-md bg-purple-500/10 text-purple-500'>
            <IconPlaceholder
              lucide='BoxIcon'
              tabler='IconBox'
              hugeicons='PackageIcon'
              phosphor='CubeIcon'
              remixicon='RiBox3Line'
              className='size-3.5'
            />
          </span>
        ),
        health: health.none,
        priority: priority.medium,
        status: status.paused,
        targetDate: 'Dec 1st, 2026',
        dateRange: 'Apr 1 → Dec 1, 2026',
        issues: 7,
        progress: 14
      }
    ]
  },
  {
    id: 'no-lead',
    name: 'No Lead',

    projects: [
      {
        id: 'proj-6',
        name: 'Mobile App',
        summary: 'iOS + Android native app',
        icon: (
          <span className='flex size-5 items-center justify-center rounded-md bg-teal-500/10 text-teal-500'>
            <IconPlaceholder
              lucide='BoxIcon'
              tabler='IconBox'
              hugeicons='PackageIcon'
              phosphor='CubeIcon'
              remixicon='RiBox3Line'
              className='size-3.5'
            />
          </span>
        ),
        health: health.none,
        priority: priority.low,
        status: status.backlog,

        issues: 3,
        progress: 0
      }
    ]
  }
]

const MultiView02Page = () => (
  <MultiView02
    groups={groups}
    icons={icons}
    statusOptions={status}
    priorityOptions={priority}
    defaultHealth={health.none}
  />
)

export default MultiView02Page
