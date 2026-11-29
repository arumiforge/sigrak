// Type Imports
import type {
  ActivityFileType,
  ActivityLogItem
} from '@/components/shadcn-studio/blocks/user-profile-application-01/user-profile-application-01'

// Component Imports
import { Avatar, AvatarFallback, AvatarGroup, AvatarGroupCount, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import {
  Timeline,
  TimelineContent,
  TimelineDot,
  TimelineHeading,
  TimelineItem,
  TimelineLine
} from '@/components/ui/timeline'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

// Utils Imports
import { cn } from '@/lib/utils'

type IconComponent = React.ComponentType<{ className?: string }>

const PdfIcon: IconComponent = ({ className }) => (
  <IconPlaceholder
    lucide='FileTextIcon'
    tabler='IconFileText'
    hugeicons='File02Icon'
    phosphor='FileTextIcon'
    remixicon='RiFileTextLine'
    className={className}
  />
)

const ImageAttachmentIcon: IconComponent = ({ className }) => (
  <IconPlaceholder
    lucide='ImageIcon'
    tabler='IconPhoto'
    hugeicons='Image02Icon'
    phosphor='ImageIcon'
    remixicon='RiImageLine'
    className={className}
  />
)

const DocIcon: IconComponent = ({ className }) => (
  <IconPlaceholder
    lucide='FileIcon'
    tabler='IconFile'
    hugeicons='FileEmpty02Icon'
    phosphor='FileIcon'
    remixicon='RiFile3Line'
    className={className}
  />
)

const ExcelIcon: IconComponent = ({ className }) => (
  <IconPlaceholder
    lucide='FileSpreadsheetIcon'
    tabler='IconFileSpreadsheet'
    hugeicons='FileSpreadsheetIcon'
    phosphor='FileTextIcon'
    remixicon='RiFileTextLine'
    className={className}
  />
)

const ATTACHMENT_FILE_ICONS: Record<ActivityFileType, IconComponent> = {
  pdf: PdfIcon,
  image: ImageAttachmentIcon,
  doc: DocIcon,
  excel: ExcelIcon
}

const ATTACHMENT_BADGE_STYLES: Record<ActivityFileType, string> = {
  pdf: 'border-red-600 text-red-600 dark:border-red-400 dark:text-red-400',
  image: 'border-sky-600 text-sky-600 dark:border-sky-400 dark:text-sky-400',
  doc: 'border-primary text-primary',
  excel: 'border-green-600 text-green-600 dark:border-green-400 dark:text-green-400'
}

const ActivityAttachment = ({ attachment }: { attachment: NonNullable<ActivityLogItem['attachment']> }) => {
  const FileIconComponent = ATTACHMENT_FILE_ICONS[attachment.fileType]

  return (
    <Badge
      variant='outline'
      className={cn('h-auto gap-1.5 rounded-sm px-2 py-1 font-normal', ATTACHMENT_BADGE_STYLES[attachment.fileType])}
    >
      <FileIconComponent className='size-3.5' />
      {attachment.name}
    </Badge>
  )
}

const ActivityPersonCard = ({ person }: { person: NonNullable<ActivityLogItem['person']> }) => {
  return (
    <div className='bg-muted/50 flex w-fit max-w-sm items-center gap-3 rounded-md border px-3 py-2.5'>
      <Avatar className='size-8'>
        {person.avatar ? <AvatarImage src={person.avatar} alt={person.name} /> : null}
        <AvatarFallback className='text-xs'>{person.initials}</AvatarFallback>
      </Avatar>
      <div className='min-w-0'>
        <p className='truncate text-sm font-semibold'>{person.name}</p>
        {person.role ? <p className='text-muted-foreground truncate text-xs'>{person.role}</p> : null}
      </div>
    </div>
  )
}

type ActivityTeamAvatarsProps = {
  teamMembers: NonNullable<ActivityLogItem['teamMembers']>
  teamExtraCount?: number
}

const ActivityTeamAvatars = ({ teamMembers, teamExtraCount }: ActivityTeamAvatarsProps) => {
  const visibleMembers = teamMembers.slice(0, 3)

  return (
    <AvatarGroup>
      {visibleMembers.map((member, index) => (
        <Avatar key={`${member.name}-${index}`} className='ring-background ring-2' size='sm'>
          {member.avatar ? <AvatarImage src={member.avatar} alt={member.name} /> : null}
          <AvatarFallback className='text-[10px]'>{member.initials}</AvatarFallback>
        </Avatar>
      ))}
      {teamExtraCount ? <AvatarGroupCount>+{teamExtraCount}</AvatarGroupCount> : null}
    </AvatarGroup>
  )
}

type ActivityTimelineProps = {
  activityLog: ActivityLogItem[]
  className?: string
}

const ActivityTimeline = ({ activityLog, className }: ActivityTimelineProps) => {
  return (
    <div className={cn('flex flex-col gap-2.5', className)}>
      <Card>
        <CardHeader className='flex items-center gap-2'>
          <IconPlaceholder
            lucide='ChartNoAxesColumnIncreasingIcon'
            tabler='IconAntennaBars5'
            hugeicons='ChartNoAxesColumnIncreasingIcon'
            phosphor='ChartBar'
            remixicon='RiSignalCellular3Line'
          />
          <h2 className='text-lg font-medium'>Activity Timeline</h2>
        </CardHeader>
        <CardContent>
          <Timeline>
            {activityLog.map((item, index) => {
              const isLast = index === activityLog.length - 1

              return (
                <TimelineItem key={item.id} status='done' className='gap-x-0'>
                  <TimelineDot
                    status='custom'
                    className='bg-primary/20 flex size-4.5 shrink-0 items-center justify-center rounded-full'
                  >
                    <span className='bg-primary size-3 rounded-full' />
                  </TimelineDot>
                  {!isLast && <TimelineLine done className='bg-muted min-h-10' />}
                  <TimelineHeading className='text-foreground flex w-full items-center justify-between pt-2.5 pb-2 pl-4 text-base font-medium text-wrap'>
                    {item.description}
                    <span className='text-muted-foreground text-xs font-normal text-nowrap md:text-sm'>
                      {item.timestamp}
                    </span>
                  </TimelineHeading>
                  {item.detail || item.attachment || item.person || (item.teamMembers && item.teamMembers.length) ? (
                    <TimelineContent className='flex flex-col gap-2 pb-3 pl-4'>
                      {item.detail ? <span className='text-muted-foreground text-sm'>{item.detail}</span> : null}
                      {item.attachment ? <ActivityAttachment attachment={item.attachment} /> : null}
                      {item.person ? <ActivityPersonCard person={item.person} /> : null}
                      {item.teamMembers?.length ? (
                        <ActivityTeamAvatars teamMembers={item.teamMembers} teamExtraCount={item.teamExtraCount} />
                      ) : null}
                    </TimelineContent>
                  ) : null}
                </TimelineItem>
              )
            })}
          </Timeline>
        </CardContent>
      </Card>
    </div>
  )
}

export default ActivityTimeline
