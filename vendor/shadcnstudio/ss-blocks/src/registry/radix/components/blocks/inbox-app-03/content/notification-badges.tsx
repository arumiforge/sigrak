// Type Imports
import type { IssueStatus, ProjectStatus } from '@/components/shadcn-studio/blocks/inbox-app-03/inbox-app-03'

// Util Imports
import {
  issueStatusColorClass,
  issueStatusLabel,
  projectStatusColorClass,
  projectStatusLabel
} from '@/components/shadcn-studio/blocks/inbox-app-03/inbox-app-03'
import { cn } from '@/lib/utils'

export const StatusPill = ({ status, className }: { status: IssueStatus; className?: string }) => (
  <span className={cn('flex shrink-0 items-center gap-1 text-xs', issueStatusColorClass[status], className)}>
    <span className='size-1.5 shrink-0 rounded-full bg-current' />
    {issueStatusLabel[status]}
  </span>
)

export const ProjectStatusPill = ({ status, className }: { status: ProjectStatus; className?: string }) => (
  <span className={cn('flex shrink-0 items-center gap-1 text-xs', projectStatusColorClass[status], className)}>
    <span className='size-1.5 shrink-0 rounded-full bg-current' />
    {projectStatusLabel[status]}
  </span>
)
