export type StageTone = 'neutral' | 'info' | 'purple' | 'warning' | 'success' | 'danger'

export interface KanbanStageData {
  id: string
  title: string
  tone: StageTone
}

export interface FeatureAssignee {
  id: string
  name: string
  avatar: string
  initials: string
}

const avatarBaseUrl = 'https://cdn.shadcnstudio.com/ss-assets/avatar'

export const featureAssignees: FeatureAssignee[] = [
  { id: 'alex-morgan', name: 'Alex Morgan', avatar: `${avatarBaseUrl}/avatar-74.png`, initials: 'AM' },
  { id: 'jamie-chen', name: 'Jamie Chen', avatar: `${avatarBaseUrl}/avatar-76.png`, initials: 'JC' },
  { id: 'riley-patel', name: 'Riley Patel', avatar: `${avatarBaseUrl}/avatar-80.png`, initials: 'RP' },
  { id: 'sam-rivera', name: 'Sam Rivera', avatar: `${avatarBaseUrl}/avatar-77.png`, initials: 'SR' },
  { id: 'priya-raghunathan', name: 'Priya Raghunathan', avatar: `${avatarBaseUrl}/avatar-81.png`, initials: 'PR' }
]

export type CategoryTone = 'info' | 'purple' | 'success' | 'warning' | 'danger' | 'neutral'

export const featureCategoryOptions: { value: string; tone: CategoryTone }[] = [
  { value: 'Intake', tone: 'info' },
  { value: 'Workflow', tone: 'purple' },
  { value: 'Search', tone: 'success' },
  { value: 'Reports', tone: 'warning' }
]

export const categoryTones: Record<CategoryTone, string> = {
  neutral:
    'bg-zinc-600/10 text-zinc-600 border-zinc-600/30 dark:bg-zinc-400/10 dark:text-zinc-400 dark:border-zinc-400/30',
  info: 'bg-blue-600/10 text-blue-600 border-blue-600/30 dark:bg-blue-400/10 dark:text-blue-400 dark:border-blue-400/30',
  purple:
    'bg-violet-600/10 text-violet-600 border-violet-600/30 dark:bg-violet-400/10 dark:text-violet-400 dark:border-violet-400/30',
  success:
    'bg-green-600/10 text-green-600 border-green-600/30 dark:bg-green-400/10 dark:text-green-400 dark:border-green-400/30',
  warning:
    'bg-amber-600/10 text-amber-600 border-amber-600/30 dark:bg-amber-400/10 dark:text-amber-400 dark:border-amber-400/30',
  danger: 'bg-destructive/10 text-destructive border-destructive/30'
}

export const stageDotTones: Record<StageTone, string> = {
  neutral: 'bg-zinc-500',
  info: 'bg-blue-500',
  purple: 'bg-violet-500',
  warning: 'bg-amber-500',
  success: 'bg-green-500',
  danger: 'bg-destructive'
}

export const stageToneLabels: Record<StageTone, string> = {
  neutral: 'Neutral',
  info: 'Info',
  purple: 'Purple',
  warning: 'Warning',
  success: 'Success',
  danger: 'Danger'
}

export const progressTones: Record<CategoryTone, string> = {
  neutral: '[&_[data-slot=progress-indicator]]:bg-zinc-500',
  info: '[&_[data-slot=progress-indicator]]:bg-blue-500',
  purple: '[&_[data-slot=progress-indicator]]:bg-violet-500',
  success: '[&_[data-slot=progress-indicator]]:bg-green-500',
  warning: '[&_[data-slot=progress-indicator]]:bg-amber-500',
  danger: '[&_[data-slot=progress-indicator]]:bg-destructive'
}

export type FeatureTab = 'today' | 'weekly' | 'monthly'

export const featureTabOptions: { value: FeatureTab; label: string }[] = [
  { value: 'today', label: 'Today' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' }
]

export interface FeatureCard {
  id: string
  title: string
  description: string
  meta: string
  category: string
  categoryTone: CategoryTone
  assigneeId: string
  progress: number
  progressLabel: string
  votes: number
  voteDirection: 'up' | 'down'
  status: string
  tab: FeatureTab
}

export interface KanbanAppData {
  stages: KanbanStageData[]
  cards: FeatureCard[]
}

export const featureStages: KanbanStageData[] = [
  { id: 'todo', title: 'Todo', tone: 'neutral' },
  { id: 'planning', title: 'Planning', tone: 'info' },
  { id: 'designing', title: 'Designing', tone: 'purple' },
  { id: 'developing', title: 'Developing', tone: 'warning' },
  { id: 'testing', title: 'Testing', tone: 'danger' },
  { id: 'shipped', title: 'Shipped', tone: 'success' }
]

const assignee = (index: number) => featureAssignees[index].id

type CardRow = [string, string, string, string, CategoryTone, number, number, string, number, 'up' | 'down', string]

const todayRows: CardRow[] = [
  [
    'Smart intake routing',
    'Automatically triage new requests to the right queue.',
    '3 routing rules mapped so far',
    'Intake',
    'info',
    0,
    20,
    'Rule mapping draft',
    18,
    'up',
    'todo'
  ],
  [
    'Self-serve API keys',
    'Let teams generate scoped API keys without support.',
    'Key scopes drafted for 2 of 5 endpoints',
    'Workflow',
    'purple',
    1,
    10,
    'Scope definition',
    9,
    'up',
    'todo'
  ],
  [
    'Saved search filters',
    'Persist filter combinations across sessions.',
    'Requested by 12 accounts, no owner yet',
    'Search',
    'success',
    2,
    0,
    'Not started',
    4,
    'down',
    'todo'
  ],

  [
    'Weekly digest emails',
    'Summarize account activity in a scheduled email.',
    '3 of 5 digest sections scoped',
    'Reports',
    'warning',
    3,
    35,
    'Email template drafted',
    22,
    'up',
    'planning'
  ],
  [
    'Bulk role assignment',
    'Assign roles to many users in one action.',
    'Covers 4 of 6 role types',
    'Workflow',
    'purple',
    4,
    30,
    'Permission model review',
    11,
    'up',
    'planning'
  ],

  [
    'Dark mode for reports',
    'Themed report views matching workspace theme.',
    '6 of 9 report widgets themed',
    'Reports',
    'warning',
    0,
    55,
    'In design review — charts',
    15,
    'up',
    'designing'
  ],
  [
    'Inline comment threads',
    'Discuss records without leaving the detail page.',
    'Mentions flow still unresolved',
    'Workflow',
    'purple',
    1,
    48,
    'In design review — threading UI',
    31,
    'up',
    'designing'
  ],

  [
    'Cross-workspace search',
    'Search across every connected workspace at once.',
    '3 of 4 workspaces indexed',
    'Search',
    'success',
    2,
    70,
    'Indexing service in progress',
    27,
    'up',
    'developing'
  ],
  [
    'Audit log export',
    'Export the full audit trail as CSV.',
    'Export capped at 10k rows so far',
    'Reports',
    'warning',
    3,
    62,
    'CSV export pipeline',
    8,
    'down',
    'developing'
  ],
  [
    'Custom field templates',
    'Reusable field sets applied on record creation.',
    '5 of 8 field types supported',
    'Workflow',
    'purple',
    4,
    58,
    'Template engine build',
    19,
    'up',
    'developing'
  ],

  [
    'Two-factor recovery codes',
    'Backup codes for accounts that lose device access.',
    '8 of 10 test cases passing',
    'Intake',
    'info',
    0,
    85,
    'In QA — recovery flow',
    6,
    'up',
    'testing'
  ],

  [
    'Redesigned onboarding tour',
    'Guided product tour for first-time admins.',
    '1,240 tours completed this week',
    'Intake',
    'info',
    1,
    100,
    'Live to all users',
    44,
    'up',
    'shipped'
  ]
]

const weeklyRows: CardRow[] = [
  [
    'Unified notification center',
    'Combine email, in-app and Slack alerts in one place.',
    'Slack + email scoped, in-app pending',
    'Workflow',
    'purple',
    0,
    15,
    'Channel spec draft',
    21,
    'up',
    'todo'
  ],
  [
    'CSV import validation',
    'Catch malformed rows before import completes.',
    '17 accounts hit malformed-row errors',
    'Intake',
    'info',
    1,
    5,
    'Not started',
    3,
    'down',
    'todo'
  ],

  [
    'Role-based dashboards',
    'Dashboards tailored to each teammate role.',
    '3 of 5 roles have draft layouts',
    'Reports',
    'warning',
    2,
    25,
    'Widget mapping',
    29,
    'up',
    'planning'
  ],
  [
    'Saved report schedules',
    'Auto-send saved reports on a recurring cadence.',
    'Daily and weekly cadences defined',
    'Reports',
    'warning',
    3,
    20,
    'Cadence options scoped',
    13,
    'up',
    'planning'
  ],
  [
    'Guest reviewer access',
    'Temporary read-only links for external reviewers.',
    'Link expiry rules still open',
    'Search',
    'success',
    4,
    18,
    'Access model draft',
    7,
    'down',
    'planning'
  ],

  [
    'Command palette',
    'Keyboard-first navigation across the whole app.',
    '38 commands mapped to actions',
    'Search',
    'success',
    0,
    60,
    'In design review — shortcuts',
    38,
    'up',
    'designing'
  ],

  [
    'Workspace usage insights',
    'Surface seat and storage usage trends.',
    'Seat usage tracked, storage pending',
    'Reports',
    'warning',
    1,
    72,
    'Metrics pipeline build',
    17,
    'up',
    'developing'
  ],
  [
    'Field-level permissions',
    'Restrict visibility per field, not just per record.',
    '6 of 9 field types covered',
    'Workflow',
    'purple',
    2,
    66,
    'Permission engine build',
    24,
    'up',
    'developing'
  ],

  [
    'Mobile push notifications',
    'Native push for assigned tasks and mentions.',
    'iOS passing, Android in progress',
    'Intake',
    'info',
    3,
    90,
    'In QA — iOS + Android',
    30,
    'up',
    'testing'
  ],
  [
    'Duplicate record merge',
    'Merge duplicate records while keeping history.',
    'Merge history verified for 3 record types',
    'Workflow',
    'purple',
    4,
    82,
    'In QA — history retention',
    5,
    'down',
    'testing'
  ],

  [
    'Public status page',
    'Customer-facing uptime and incident page.',
    '99.98% uptime reported this week',
    'Reports',
    'warning',
    0,
    100,
    'Live to all users',
    51,
    'up',
    'shipped'
  ],
  [
    'Slack slash commands',
    'Create and update records from Slack directly.',
    '612 commands run this week',
    'Intake',
    'info',
    1,
    100,
    'Live to all users',
    36,
    'up',
    'shipped'
  ]
]

const monthlyRows: CardRow[] = [
  [
    'Multi-currency billing',
    'Bill accounts in their local currency.',
    '12 currencies requested by accounts',
    'Workflow',
    'purple',
    0,
    8,
    'Currency list drafted',
    14,
    'up',
    'todo'
  ],

  [
    'SSO for all providers',
    'Support SAML and OIDC across every plan.',
    'SAML scoped, OIDC pending',
    'Intake',
    'info',
    1,
    28,
    'Provider matrix scoped',
    33,
    'up',
    'planning'
  ],
  [
    'Data residency options',
    'Choose a storage region per workspace.',
    '3 regions under legal review',
    'Reports',
    'warning',
    2,
    22,
    'Region list drafted',
    20,
    'up',
    'planning'
  ],

  [
    'Automation recipe library',
    'Prebuilt automation templates by use case.',
    '14 of 20 recipes designed',
    'Workflow',
    'purple',
    3,
    50,
    'In design review — recipe cards',
    28,
    'up',
    'designing'
  ],
  [
    'Accessibility audit pass',
    'WCAG 2.2 AA compliance sweep across the app.',
    'WCAG AA gaps found on 9 screens',
    'Search',
    'success',
    4,
    45,
    'In design review — contrast fixes',
    10,
    'down',
    'designing'
  ],

  [
    'Real-time collaboration cursors',
    'See teammates editing the same record live.',
    'Cursor sync working in 2 of 3 surfaces',
    'Workflow',
    'purple',
    0,
    68,
    'Presence engine build',
    26,
    'up',
    'developing'
  ],

  [
    'API rate limit dashboard',
    'Visualize per-key rate limit consumption.',
    'Usage charts verified against 5 test keys',
    'Reports',
    'warning',
    1,
    78,
    'In QA — chart accuracy',
    16,
    'up',
    'testing'
  ],
  [
    'Offline draft sync',
    'Queue edits made offline and sync on reconnect.',
    'Sync verified after 20 offline edits',
    'Search',
    'success',
    2,
    88,
    'In QA — conflict resolution',
    7,
    'down',
    'testing'
  ],

  [
    'Enterprise SCIM provisioning',
    'Automated user provisioning for enterprise IdPs.',
    '3 enterprise IdPs connected',
    'Intake',
    'info',
    3,
    100,
    'Live to all users',
    40,
    'up',
    'shipped'
  ],
  [
    'Annual usage report',
    'Year-in-review report for workspace admins.',
    '1,080 reports generated this week',
    'Reports',
    'warning',
    4,
    100,
    'Live to all users',
    34,
    'up',
    'shipped'
  ]
]

const toCard = (row: CardRow, id: string, tab: FeatureTab): FeatureCard => {
  const [
    title,
    description,
    meta,
    category,
    categoryTone,
    assigneeIndex,
    progress,
    progressLabel,
    votes,
    voteDirection,
    status
  ] = row

  return {
    id,
    title,
    description,
    meta,
    category,
    categoryTone,
    assigneeId: assignee(assigneeIndex),
    progress,
    progressLabel,
    votes,
    voteDirection,
    status,
    tab
  }
}

const buildData = (rows: CardRow[], prefix: string, tab: FeatureTab): KanbanAppData => ({
  stages: featureStages,
  cards: rows.map((row, index) => toCard(row, `${prefix}_${index + 1}`, tab))
})

export const featureTabData: Record<FeatureTab, KanbanAppData> = {
  today: buildData(todayRows, 'today', 'today'),
  weekly: buildData(weeklyRows, 'weekly', 'weekly'),
  monthly: buildData(monthlyRows, 'monthly', 'monthly')
}
