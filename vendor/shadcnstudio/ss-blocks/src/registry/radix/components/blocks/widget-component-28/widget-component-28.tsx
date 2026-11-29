import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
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

type ActivityAttachment = { name: string }

type ActivityPerson = { name: string; role?: string; avatar?: string; initials: string }

type TeamMember = { name: string; avatar?: string; initials: string }

type ActivityItem = {
  id: string
  title: string
  timestamp: string
  detail?: string
  attachment?: ActivityAttachment
  person?: ActivityPerson
  teamMembers?: TeamMember[]
  teamExtraCount?: number
}

type Props = {
  title: string
  activityLog: ActivityItem[]
  className?: string
}

const ActivityTimelineCard = ({ title, activityLog, className }: Props) => {
  return (
    <Card className={className}>
      <CardHeader>
        <span className='text-lg font-semibold'>{title}</span>
      </CardHeader>
      <CardContent>
        <Timeline>
          {activityLog.map((item, index) => {
            const isLast = index === activityLog.length - 1
            const hasContent = Boolean(item.detail || item.attachment || item.person || item.teamMembers?.length)

            return (
              <TimelineItem key={item.id} status='done' className='-ml-4 gap-x-4'>
                <TimelineDot
                  status='custom'
                  className='bg-primary/20 flex size-4.5 shrink-0 items-center justify-center rounded-full max-sm:-mt-5.5'
                >
                  <span className='bg-primary size-3 rounded-full' />
                </TimelineDot>
                {!isLast && <TimelineLine done className='bg-muted' />}
                <TimelineHeading className='flex w-full justify-between pb-1 text-sm font-medium max-sm:flex-col max-sm:gap-1 sm:items-center md:text-base'>
                  {item.title}
                  <span className='text-muted-foreground text-xs font-normal md:text-sm'>{item.timestamp}</span>
                </TimelineHeading>
                {hasContent && (
                  <TimelineContent className='flex flex-col gap-2 pb-4'>
                    {item.detail && <span className='text-muted-foreground text-sm'>{item.detail}</span>}
                    {item.attachment && (
                      <Badge
                        variant='outline'
                        className='h-auto w-fit gap-1.5 rounded-sm border-red-600 px-2 py-1 font-normal text-red-600 dark:border-red-400 dark:text-red-400'
                      >
                        <IconPlaceholder
                          lucide='FileTextIcon'
                          tabler='IconFileText'
                          hugeicons='File02Icon'
                          phosphor='FileTextIcon'
                          remixicon='RiFileTextLine'
                          className='size-3.5'
                        />
                        {item.attachment.name}
                      </Badge>
                    )}
                    {item.person && (
                      <div className='bg-muted/50 flex w-fit max-w-sm items-center gap-3 rounded-md border px-3 py-2.5'>
                        <Avatar className='size-8'>
                          {item.person.avatar && <AvatarImage src={item.person.avatar} alt={item.person.name} />}
                          <AvatarFallback className='text-xs'>{item.person.initials}</AvatarFallback>
                        </Avatar>
                        <div className='min-w-0'>
                          <p className='truncate text-sm font-medium'>{item.person.name}</p>
                          {item.person.role && (
                            <p className='text-muted-foreground truncate text-xs'>{item.person.role}</p>
                          )}
                        </div>
                      </div>
                    )}
                    {item.teamMembers?.length ? (
                      <AvatarGroup>
                        {item.teamMembers.slice(0, 3).map((member, memberIndex) => (
                          <Avatar key={`${member.name}-${memberIndex}`} className='ring-background ring-2' size='sm'>
                            {member.avatar && <AvatarImage src={member.avatar} alt={member.name} />}
                            <AvatarFallback className='text-[10px]'>{member.initials}</AvatarFallback>
                          </Avatar>
                        ))}
                        {item.teamExtraCount ? <AvatarGroupCount>+{item.teamExtraCount}</AvatarGroupCount> : null}
                      </AvatarGroup>
                    ) : null}
                  </TimelineContent>
                )}
              </TimelineItem>
            )
          })}
        </Timeline>
      </CardContent>
    </Card>
  )
}

export default ActivityTimelineCard
