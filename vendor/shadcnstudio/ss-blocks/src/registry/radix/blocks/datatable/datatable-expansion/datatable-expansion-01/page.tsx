import { Card } from '@/components/ui/card'

import ReleasePipelineDatatable, {
  type Task
} from '@/components/shadcn-studio/blocks/datatable-expansion-01/datatable-expansion-01'

const avatarUrl = (id: number) => `https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-${id}.png?width=56&format=auto`

const ASSIGNEES = {
  priya: { name: 'Priya Sharma', initials: 'PS', avatarUrl: avatarUrl(74) },
  leo: { name: 'Leo Fischer', initials: 'LF', avatarUrl: avatarUrl(78) },
  maya: { name: 'Maya Chen', initials: 'MC', avatarUrl: avatarUrl(82) },
  owen: { name: 'Owen Walsh', initials: 'OW', avatarUrl: avatarUrl(86) },
  sara: { name: 'Sara Ibrahim', initials: 'SI', avatarUrl: avatarUrl(90) },
  noah: { name: 'Noah Becker', initials: 'NB', avatarUrl: avatarUrl(93) }
} satisfies Record<string, Task['assignee']>

const releaseTasks: Task[] = [
  {
    id: 'task-01',
    title: 'Migrate checkout session store to Redis Cluster',
    status: 'in-progress',
    priority: 'urgent',
    project: 'Checkout Service',
    dueDate: '2026-10-20',
    assignee: ASSIGNEES.priya,
    subRows: [
      {
        id: 'task-01-1',
        title: 'Draft Redis cluster failover runbook',
        status: 'done',
        priority: 'medium',
        project: 'Checkout Service',
        assignee: ASSIGNEES.owen
      },
      {
        id: 'task-01-2',
        title: 'Load test session store under peak traffic',
        status: 'in-progress',
        priority: 'high',
        project: 'Checkout Service',
        assignee: ASSIGNEES.priya
      }
    ]
  },
  {
    id: 'task-02',
    title: 'Rebuild inventory webhook retry queue',
    status: 'in-progress',
    priority: 'urgent',
    project: 'Inventory Sync',
    dueDate: '2026-10-05',
    assignee: ASSIGNEES.leo,
    subRows: [
      {
        id: 'task-02-1',
        title: 'Add dead-letter queue monitoring',
        status: 'todo',
        priority: 'high',
        project: 'Inventory Sync',
        assignee: ASSIGNEES.sara
      },
      {
        id: 'task-02-2',
        title: 'Backfill missed webhook events',
        status: 'review',
        priority: 'medium',
        project: 'Inventory Sync',
        assignee: ASSIGNEES.leo
      }
    ]
  },
  {
    id: 'task-03',
    title: 'Roll out tiered notification throttling',
    status: 'backlog',
    priority: 'high',
    project: 'Notifications',
    dueDate: '2026-10-25',
    assignee: ASSIGNEES.maya,
    subRows: [
      {
        id: 'task-03-1',
        title: 'Define throttle limits per plan tier',
        status: 'todo',
        priority: 'medium',
        project: 'Notifications',
        assignee: ASSIGNEES.maya
      }
    ]
  },
  {
    id: 'task-04',
    title: 'Automate invoice reconciliation job',
    status: 'in-progress',
    priority: 'medium',
    project: 'Billing Engine',
    dueDate: '2026-10-18',
    assignee: ASSIGNEES.noah
  },
  {
    id: 'task-05',
    title: 'Reindex product catalog for typo-tolerant search',
    status: 'backlog',
    priority: 'high',
    project: 'Search Indexing',
    dueDate: '2026-11-02',
    assignee: ASSIGNEES.sara,
    subRows: [
      {
        id: 'task-05-1',
        title: 'Benchmark new tokenizer against legacy index',
        status: 'done',
        priority: 'medium',
        project: 'Search Indexing',
        assignee: ASSIGNEES.owen
      },
      {
        id: 'task-05-2',
        title: 'Add synonym mapping for regional terms',
        status: 'todo',
        priority: 'low',
        project: 'Search Indexing',
        assignee: ASSIGNEES.sara
      }
    ]
  },
  {
    id: 'task-06',
    title: 'Design empty states for abandoned cart recovery',
    status: 'backlog',
    priority: 'medium',
    project: 'Notifications',
    assignee: ASSIGNEES.maya
  },
  {
    id: 'task-07',
    title: 'Add audit trail hooks to billing status changes',
    status: 'review',
    priority: 'high',
    project: 'Billing Engine',
    dueDate: '2026-10-15',
    assignee: ASSIGNEES.noah
  },
  {
    id: 'task-08',
    title: 'Harden rate limiting on search autocomplete',
    status: 'backlog',
    priority: 'low',
    project: 'Search Indexing',
    assignee: ASSIGNEES.leo
  },
  {
    id: 'task-09',
    title: 'Add granular audit logs to admin role changes',
    status: 'review',
    priority: 'high',
    project: 'Auth Gateway',
    dueDate: '2026-10-14',
    assignee: ASSIGNEES.priya,
    subRows: [
      {
        id: 'task-09-1',
        title: 'Define audit event schema',
        status: 'done',
        priority: 'medium',
        project: 'Auth Gateway',
        assignee: ASSIGNEES.leo
      },
      {
        id: 'task-09-2',
        title: 'Wire audit sink to compliance exporter',
        status: 'todo',
        priority: 'medium',
        project: 'Auth Gateway',
        assignee: ASSIGNEES.priya
      }
    ]
  },
  {
    id: 'task-10',
    title: 'Expand multi-factor auth to legacy accounts',
    status: 'backlog',
    priority: 'medium',
    project: 'Auth Gateway',
    assignee: ASSIGNEES.owen
  },
  {
    id: 'task-11',
    title: 'Build cohort retention dashboard',
    status: 'in-progress',
    priority: 'medium',
    project: 'Analytics Pipeline',
    dueDate: '2026-10-30',
    assignee: ASSIGNEES.sara,
    subRows: [
      {
        id: 'task-11-1',
        title: 'Backfill historical session data',
        status: 'done',
        priority: 'medium',
        project: 'Analytics Pipeline',
        assignee: ASSIGNEES.maya
      },
      {
        id: 'task-11-2',
        title: 'Add cohort comparison chart',
        status: 'in-progress',
        priority: 'medium',
        project: 'Analytics Pipeline',
        assignee: ASSIGNEES.sara
      }
    ]
  },
  {
    id: 'task-12',
    title: 'Fix timezone drift in scheduled reports',
    status: 'review',
    priority: 'high',
    project: 'Analytics Pipeline',
    dueDate: '2026-10-16',
    assignee: ASSIGNEES.noah
  },
  {
    id: 'task-13',
    title: 'Archive stale notification templates',
    status: 'backlog',
    priority: 'low',
    project: 'Notifications',
    assignee: ASSIGNEES.maya
  },
  {
    id: 'task-14',
    title: 'Add rate-limit backoff to webhook dispatcher',
    status: 'backlog',
    priority: 'medium',
    project: 'Inventory Sync',
    assignee: ASSIGNEES.leo
  },
  {
    id: 'task-15',
    title: 'Migrate billing exports to async job queue',
    status: 'in-progress',
    priority: 'medium',
    project: 'Billing Engine',
    dueDate: '2026-11-05',
    assignee: ASSIGNEES.noah,
    subRows: [
      {
        id: 'task-15-1',
        title: 'Design async job schema',
        status: 'done',
        priority: 'medium',
        project: 'Billing Engine',
        assignee: ASSIGNEES.owen
      }
    ]
  },
  {
    id: 'task-16',
    title: 'Deprecate legacy checkout API v1',
    status: 'backlog',
    priority: 'medium',
    project: 'Checkout Service',
    assignee: ASSIGNEES.priya
  }
]

const DataTablePreview = () => {
  return (
    <div className='py-6 2xl:py-24'>
      <div className='mx-auto max-w-7xl max-xl:mx-6'>
        <Card className='mx-auto w-full py-0'>
          <ReleasePipelineDatatable data={releaseTasks} />
        </Card>
      </div>
    </div>
  )
}

export default DataTablePreview
