'use client'

// React Imports
import { useMemo, useState } from 'react'

// Third-party Imports
import { format } from 'date-fns'

// Type Imports
import type {
  GanttProjectHealth,
  GanttProjectIcon,
  GanttProjectPriority,
  GanttProjectStatus
} from '@/components/shadcn-studio/blocks/gantt-chart-01/content/gantt-configs'
import type { TData, TimelineGroup } from '@/components/shadcn-studio/blocks/gantt-chart-01/content/gantt-timeline'
import type {
  GanttDisplayProperty,
  GanttGrouping,
  GanttOrdering
} from '@/components/shadcn-studio/blocks/gantt-chart-01/content/gantt-filters'

// Component Imports
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import {
  TimelineControl,
  TimelineContent,
  TimelineHeader,
  TimelineRows,
  TimelineProvider,
  useTimeline
} from '@/components/shadcn-studio/blocks/gantt-chart-01/content/gantt-timeline'
import {
  PROJECT_HEALTH_CONFIG,
  PROJECT_ICON_CONFIG,
  PROJECT_PRIORITY_CONFIG,
  PROJECT_STATUS_CONFIG,
  ProjectIconDisplay
} from '@/components/shadcn-studio/blocks/gantt-chart-01/content/gantt-configs'
import { GanttSettingsPopover } from '@/components/shadcn-studio/blocks/gantt-chart-01/content/gantt-settings-popover'
import { applyGrouping } from '@/components/shadcn-studio/blocks/gantt-chart-01/content/gantt-filters'

export type { GanttProjectStatus, GanttProjectHealth, GanttProjectPriority, GanttProjectIcon }

export type GanttLead = {
  id: string
  name: string
  avatar: string
  initials: string
}

export type GanttProject = TData & {
  id: string
  name: string
  status: GanttProjectStatus
  priority: GanttProjectPriority
  health: GanttProjectHealth
  icon: GanttProjectIcon
  leadId: string | null
  startDate: string | null
  targetDate: string | null
  issueCount: number
  updatedAt: string
}

const TIME_UNITS = ['day', 'week', 'month', 'quarter'] as const

type Props = {
  projects: GanttProject[]
  leads: GanttLead[]
}

const GanttChart01 = ({ projects: initialProjects, leads }: Props) => {
  // States
  const [projects, setProjects] = useState<GanttProject[]>(initialProjects)
  const [timeUnit, setTimeUnit] = useState<(typeof TIME_UNITS)[number]>('quarter')
  const [showPanel, setShowPanel] = useState(true)
  const [showClosed, setShowClosed] = useState(true)
  const [grouping, setGrouping] = useState<GanttGrouping>('lead')
  const [ordering, setOrdering] = useState<GanttOrdering>('manual')

  const [displayProperties, setDisplayProperties] = useState<GanttDisplayProperty[]>([
    'priority',
    'status',
    'health',
    'lead',
    'target-date',
    'issues'
  ])

  // Vars
  const leadsById = useMemo(() => new Map(leads.map(lead => [lead.id, lead])), [leads])

  const visible = showClosed
    ? projects
    : projects.filter(project => project.status !== 'completed' && project.status !== 'cancelled')

  const groups = applyGrouping(visible, grouping, ordering, leadsById)
  const filtered = groups.flatMap(group => group.projects)

  const timelineGroups: TimelineGroup<GanttProject>[] = groups.map(group => ({
    key: group.key,
    label: group.label,
    items: group.projects
  }))

  const toggleDisplayProperty = (prop: GanttDisplayProperty) =>
    setDisplayProperties(current =>
      current.includes(prop) ? current.filter(existing => existing !== prop) : [...current, prop]
    )

  const timeline = useTimeline({
    data: filtered,
    unit: timeUnit,
    field: {
      state: {
        header: project => project.name,
        startDate: project => (project.startDate ? new Date(project.startDate) : undefined),
        endDate: project => (project.targetDate ? new Date(project.targetDate) : undefined)
      },
      header: project => {
        const lead = project.leadId ? leadsById.get(project.leadId) : undefined

        const hasMetaLine =
          displayProperties.includes('lead') ||
          displayProperties.includes('target-date') ||
          displayProperties.includes('issues')

        return (
          <div className='flex min-w-0 flex-1 flex-col gap-1 overflow-hidden pr-1'>
            <div className='flex items-center gap-2'>
              <ProjectIconDisplay icon={project.icon} />
              <span className='min-w-0 flex-1 truncate text-sm font-medium'>{project.name}</span>
              <div className='flex shrink-0 items-center gap-1'>
                {displayProperties.includes('health') && PROJECT_HEALTH_CONFIG[project.health].icon}
                {displayProperties.includes('status') && PROJECT_STATUS_CONFIG[project.status].icon}
                {displayProperties.includes('priority') && PROJECT_PRIORITY_CONFIG[project.priority].icon}
              </div>
            </div>

            {hasMetaLine && (
              <div className='text-muted-foreground flex flex-wrap items-center gap-2 pl-7 text-xs'>
                {displayProperties.includes('lead') && lead && (
                  <span className='flex min-w-0 items-center gap-1'>
                    <Avatar className='size-4 shrink-0'>
                      <AvatarImage src={`${lead.avatar}?width=32&format=auto`} alt={lead.name} loading='lazy' />
                      <AvatarFallback className='text-[8px]'>{lead.initials}</AvatarFallback>
                    </Avatar>
                    <span className='truncate'>{lead.name}</span>
                  </span>
                )}
                {displayProperties.includes('target-date') && project.targetDate && (
                  <span className='shrink-0'>{format(new Date(project.targetDate), 'MMM d')}</span>
                )}
                {displayProperties.includes('issues') && <span className='shrink-0'>{project.issueCount} issues</span>}
              </div>
            )}
          </div>
        )
      },
      cellClassName: project => PROJECT_ICON_CONFIG[project.icon].barClass,
      cell: project => (
        <span className='truncate px-1 text-xs font-medium' title={project.name}>
          {project.startDate && project.targetDate
            ? `${format(new Date(project.startDate), 'MMM d')} → ${format(new Date(project.targetDate), 'MMM d, yyyy')}`
            : project.name}
        </span>
      ),
      onDrop: ({ item: project, startDate, endDate }) => {
        setProjects(current =>
          current.map(existing =>
            existing.id === project.id
              ? { ...existing, startDate: format(startDate, 'yyyy-MM-dd'), targetDate: format(endDate, 'yyyy-MM-dd') }
              : existing
          )
        )
      }
    }
  })

  return (
    <section className='p-3'>
      <div className='flex h-[calc(100dvh-2rem)] min-h-175 flex-col'>
        <div className='bg-card flex h-full flex-col overflow-hidden rounded-xl border'>
          <div className='flex flex-wrap items-center justify-between gap-2 border-b px-4 py-3'>
            <span className='text-muted-foreground text-sm'>{visible.length} projects</span>

            <GanttSettingsPopover
              grouping={grouping}
              onGroupingChange={setGrouping}
              ordering={ordering}
              onOrderingChange={setOrdering}
              showClosed={showClosed}
              onShowClosedChange={setShowClosed}
              displayProperties={displayProperties}
              onToggleDisplayProperty={toggleDisplayProperty}
            />
          </div>

          <TimelineProvider
            context={timeline}
            force
            hideRowHeader={!showPanel}
            className='min-h-0 flex-1 rounded-none border-0'
          >
            <TimelineControl className='justify-between gap-2 border-b px-4 py-2'>
              <div className='flex gap-1.5'>
                <Button size='icon' variant='outline' aria-label='Previous' onClick={() => timeline.navigate('prev')}>
                  <IconPlaceholder
                    lucide='ChevronLeftIcon'
                    tabler='IconChevronLeft'
                    hugeicons='ArrowLeft01Icon'
                    phosphor='CaretLeftIcon'
                    remixicon='RiArrowLeftSLine'
                    className='size-4'
                  />
                </Button>
                <Button variant='outline' className='gap-1.5' onClick={timeline.scrollToday}>
                  <IconPlaceholder
                    lucide='CalendarIcon'
                    tabler='IconCalendar'
                    hugeicons='Calendar04Icon'
                    phosphor='CalendarBlankIcon'
                    remixicon='RiCalendarLine'
                    className='size-3.5'
                  />
                  Today
                </Button>
                <Button size='icon' variant='outline' aria-label='Next' onClick={() => timeline.navigate('next')}>
                  <IconPlaceholder
                    lucide='ChevronRightIcon'
                    tabler='IconChevronRight'
                    hugeicons='ArrowRight01Icon'
                    phosphor='CaretRightIcon'
                    remixicon='RiArrowRightSLine'
                    className='size-4'
                  />
                </Button>
                <Button
                  variant={showPanel ? 'default' : 'outline'}
                  className='gap-1.5'
                  onClick={() => setShowPanel(current => !current)}
                >
                  <IconPlaceholder
                    lucide='PanelLeftIcon'
                    tabler='IconLayoutSidebar'
                    hugeicons='SidebarLeftIcon'
                    phosphor='SidebarIcon'
                    remixicon='RiSideBarLine'
                    className='size-3.5'
                  />
                  Panel
                </Button>
              </div>

              <div className='flex items-center'>
                <div className='bg-muted flex items-center gap-0.5 rounded-lg p-0.5'>
                  {TIME_UNITS.map(unit => (
                    <Button
                      key={unit}
                      variant={timeUnit === unit ? 'default' : 'ghost'}
                      className='px-2.5 text-xs capitalize'
                      onClick={() => setTimeUnit(unit)}
                    >
                      {unit}
                    </Button>
                  ))}
                </div>
              </div>
            </TimelineControl>

            <TimelineContent className='min-h-0 flex-1'>
              <TimelineHeader />
              <TimelineRows groups={timelineGroups} />
            </TimelineContent>
          </TimelineProvider>
        </div>
      </div>
    </section>
  )
}

export default GanttChart01
