'use client'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Separator } from '@/components/ui/separator'

// Type Imports
import type { NotificationItem } from '@/components/shadcn-studio/blocks/inbox-app-03/inbox-app-03'

// Util Imports
import { formatRelativeTime } from '@/components/shadcn-studio/blocks/inbox-app-03/inbox-app-03'
import { cn } from '@/lib/utils'

type IssueOverviewProps = {
  item: Extract<NotificationItem, { kind: 'issue' }>
  onToggleSubIssue: (issueId: string, subIssueId: string) => void
}

const IssueOverview = ({ item, onToggleSubIssue }: IssueOverviewProps) => {
  const lastActivity = item.issue.activity.at(-1)
  const relativeTime = formatRelativeTime(lastActivity ? lastActivity.timestamp : item.createdAt)
  const doneCount = item.issue.subIssues.filter(sub => sub.status === 'done').length

  return (
    <div className='p-4'>
      <div className='bg-muted/50 mb-5 flex items-center gap-2.5 rounded-lg border px-3 py-2.5 text-sm'>
        <IconPlaceholder
          lucide='BellIcon'
          tabler='IconBell'
          hugeicons='Notification01Icon'
          phosphor='BellIcon'
          remixicon='RiNotificationLine'
          className='text-muted-foreground size-4 shrink-0'
        />
        <span className='text-muted-foreground min-w-0 truncate'>
          <span className='text-foreground font-medium'>{item.triggerText}</span>
          <span className='mx-1.5'>·</span>
          <span suppressHydrationWarning>{relativeTime} ago</span>
        </span>
      </div>

      <h2 className='mb-3 text-xl font-bold sm:text-2xl'>{item.issue.title}</h2>

      {item.issue.description && (
        <p className='text-foreground/80 mb-4 text-sm leading-relaxed wrap-break-word'>{item.issue.description}</p>
      )}

      {item.issue.labels.length > 0 && (
        <div className='mb-4 flex flex-wrap gap-1.5'>
          {item.issue.labels.map(label => (
            <span
              key={label}
              className='bg-muted text-foreground inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs'
            >
              <span className='bg-primary size-1.5 rounded-full' />
              {label}
            </span>
          ))}
        </div>
      )}

      {item.issue.subIssues.length > 0 && (
        <div className='mb-4'>
          <div className='mb-2 flex items-center gap-1.5'>
            <span className='text-sm font-semibold'>Sub-issues</span>
            <span className='text-muted-foreground text-sm'>
              {doneCount}/{item.issue.subIssues.length}
            </span>
          </div>
          <div className='overflow-hidden rounded-lg border'>
            {item.issue.subIssues.map(sub => (
              <button
                key={sub.id}
                type='button'
                onClick={() => onToggleSubIssue(item.issue.id, sub.id)}
                className='hover:bg-muted/60 flex w-full items-center gap-2 border-b px-3 py-2 text-left last:border-b-0'
              >
                {sub.status === 'done' ? (
                  <IconPlaceholder
                    lucide='CheckCircle2Icon'
                    tabler='IconCircleCheck'
                    hugeicons='CheckmarkCircle02Icon'
                    phosphor='CheckCircleIcon'
                    remixicon='RiCheckboxCircleLine'
                    className='size-3.5 shrink-0 text-green-500'
                  />
                ) : (
                  <IconPlaceholder
                    lucide='CircleDashedIcon'
                    tabler='IconCircleDashed'
                    hugeicons='DashedLineCircleIcon'
                    phosphor='CircleDashedIcon'
                    remixicon='RiCircleLine'
                    className='text-muted-foreground size-3.5 shrink-0'
                  />
                )}
                <span className='text-muted-foreground w-16 shrink-0 text-xs'>{sub.identifier}</span>
                <span
                  className={cn(
                    'flex-1 truncate text-sm',
                    sub.status === 'done' && 'text-muted-foreground line-through'
                  )}
                >
                  {sub.title}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      <Separator />
    </div>
  )
}

export default IssueOverview
