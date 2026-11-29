'use client'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { StatusPill } from '@/components/shadcn-studio/blocks/inbox-app-03/content/notification-badges'

// Type Imports
import type {
  IssuePriority,
  IssueRecord,
  IssueStatus
} from '@/components/shadcn-studio/blocks/inbox-app-03/inbox-app-03'

// Util Imports
import { issuePriorityLabel, issueStatusLabel } from '@/components/shadcn-studio/blocks/inbox-app-03/inbox-app-03'

type NotificationPropertiesProps = {
  issue: IssueRecord
  knownLabels: string[]
  onClose: () => void
  onUpdateStatus: (status: IssueStatus) => void
  onUpdatePriority: (priority: IssuePriority) => void
  onAddLabel: (label: string) => void
  onRemoveLabel: (label: string) => void
}

const NotificationProperties = ({
  issue,
  knownLabels,
  onClose,
  onUpdateStatus,
  onUpdatePriority,
  onAddLabel,
  onRemoveLabel
}: NotificationPropertiesProps) => {
  const statusOptions = (Object.keys(issueStatusLabel) as IssueStatus[]).map(value => ({
    label: issueStatusLabel[value],
    value
  }))

  const priorityOptions = (Object.keys(issuePriorityLabel) as IssuePriority[]).map(value => ({
    label: issuePriorityLabel[value],
    value
  }))

  const availableLabels = knownLabels.filter(label => !issue.labels.includes(label))

  return (
    <div className='flex h-full flex-col'>
      <div className='flex h-14 shrink-0 items-center justify-between border-b px-4'>
        <p className='text-sm font-semibold'>Properties</p>
        <Button variant='ghost' size='icon' aria-label='Close properties' onClick={onClose}>
          <IconPlaceholder
            lucide='XIcon'
            tabler='IconX'
            hugeicons='Cancel01Icon'
            phosphor='XIcon'
            remixicon='RiCloseLine'
          />
        </Button>
      </div>

      <ScrollArea className='min-h-0 flex-1'>
        <div className='space-y-4 p-4'>
          <div>
            <p className='text-muted-foreground mb-2 text-xs font-semibold'>Status</p>
            <Select
              items={statusOptions}
              value={issue.status}
              onValueChange={(value: string | null) => value && onUpdateStatus(value as IssueStatus)}
            >
              <SelectTrigger className='w-full'>
                <SelectValue />
              </SelectTrigger>
              <SelectContent alignItemWithTrigger={false}>
                <SelectGroup>
                  {statusOptions.map(option => (
                    <SelectItem key={option.value} value={option.value}>
                      <StatusPill status={option.value} />
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>

          <div>
            <p className='text-muted-foreground mb-2 text-xs font-semibold'>Priority</p>
            <Select
              items={priorityOptions}
              value={issue.priority}
              onValueChange={(value: string | null) => value && onUpdatePriority(value as IssuePriority)}
            >
              <SelectTrigger className='w-full'>
                <SelectValue />
              </SelectTrigger>
              <SelectContent alignItemWithTrigger={false}>
                <SelectGroup>
                  {priorityOptions.map(option => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>

          <Separator />

          <div>
            <p className='text-muted-foreground mb-2 text-xs font-semibold'>Labels</p>
            <div className='mb-2 flex flex-wrap gap-1'>
              {issue.labels.map(label => (
                <Button
                  key={label}
                  variant='ghost'
                  className='bg-muted hover:bg-muted/60 h-auto rounded-full px-2 py-0.5 text-xs font-normal'
                  onClick={() => onRemoveLabel(label)}
                  title={`Remove ${label}`}
                >
                  <span className='bg-primary size-2 rounded-full' />
                  {label}
                  <span className='text-muted-foreground ml-0.5'>×</span>
                </Button>
              ))}
            </div>
            {availableLabels.length > 0 && (
              <Select
                items={[
                  { label: 'Add label...', value: '__placeholder__' },
                  ...availableLabels.map(label => ({ label, value: label }))
                ]}
                value='__placeholder__'
                onValueChange={(value: string | null) => {
                  if (value && value !== '__placeholder__') onAddLabel(value)
                }}
              >
                <SelectTrigger className='w-full'>
                  <SelectValue placeholder='Add label...' />
                </SelectTrigger>
                <SelectContent alignItemWithTrigger={false}>
                  <SelectGroup>
                    {availableLabels.map(label => (
                      <SelectItem key={label} value={label}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            )}
          </div>
        </div>
      </ScrollArea>
    </div>
  )
}

export default NotificationProperties
