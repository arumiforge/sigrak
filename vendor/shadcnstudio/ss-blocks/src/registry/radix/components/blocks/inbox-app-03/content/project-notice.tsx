'use client'

// Type Imports
import type { NotificationItem } from '@/components/shadcn-studio/blocks/inbox-app-03/inbox-app-03'

// Util Imports
import {
  formatRelativeTime,
  projectStatusColorClass,
  projectStatusLabel
} from '@/components/shadcn-studio/blocks/inbox-app-03/inbox-app-03'
import { cn } from '@/lib/utils'

type ProjectNoticeProps = {
  item: Extract<NotificationItem, { kind: 'project' }>
  actorName: string
}

const ProjectNotice = ({ item, actorName }: ProjectNoticeProps) => {
  const relativeTime = formatRelativeTime(item.createdAt)

  return (
    <div className='p-4'>
      <div className='bg-card ring-foreground/10 flex flex-col gap-3 rounded-xl p-4 ring-1'>
        <div>
          <h2 className='text-lg font-semibold'>{item.project.name}</h2>
          <span className={cn('flex items-center gap-1 text-xs', projectStatusColorClass[item.project.status])}>
            <span className='size-1.5 shrink-0 rounded-full bg-current' />
            {projectStatusLabel[item.project.status]}
          </span>
        </div>

        {item.project.summary && (
          <p className='text-muted-foreground text-sm leading-relaxed'>{item.project.summary}</p>
        )}

        <p className='text-muted-foreground text-xs' suppressHydrationWarning>
          {actorName} added you to this project · {relativeTime} ago
        </p>
      </div>
    </div>
  )
}

export default ProjectNotice
