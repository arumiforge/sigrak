import { Card } from '@/components/ui/card'

import WorkflowRunsDatatable, {
  type Item
} from '@/components/shadcn-studio/blocks/datatable-filtering-05/datatable-filtering-05'

const avatarUrl = (n: number) => `https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-${n}.png`

const owners = [
  { name: 'Riley Patel', avatar: avatarUrl(93) },
  { name: 'Alex Morgan', avatar: avatarUrl(92) },
  { name: 'Jamie Chen', avatar: avatarUrl(85) },
  { name: 'Sam Rivera', avatar: avatarUrl(89) }
]

const at = (offsetHours: number) => new Date(Date.UTC(2026, 6, 20, 10, 0, 0) + offsetHours * 3_600_000).toISOString()

const CREATE_COMPANY_FLOW: Item['flow'] = [
  { id: 'step-1', type: 'trigger', title: 'Person is created', outcome: 'success' },
  { id: 'step-2', type: 'search', title: 'Search Records', outcome: 'success' },
  { id: 'step-3', type: 'create', title: 'Create Record', outcome: 'success' }
]

const NOTIFY_OWNER_FLOW: Item['flow'] = [
  { id: 'step-1', type: 'trigger', title: 'Opportunity is updated', outcome: 'success' },
  { id: 'step-2', type: 'search', title: 'Search Records', outcome: 'success' },
  { id: 'step-3', type: 'email', title: 'Send Email', outcome: 'success' },
  { id: 'step-4', type: 'create', title: 'Create Record', outcome: 'success' }
]

const FOLLOW_UP_TASK_FLOW: Item['flow'] = [
  { id: 'step-1', type: 'trigger', title: 'Person is created', outcome: 'success' },
  { id: 'step-2', type: 'delay', title: 'Wait 1 day', outcome: 'pending' },
  { id: 'step-3', type: 'create', title: 'Create Record', outcome: 'pending' }
]

const ARCHIVE_COMPANY_FLOW: Item['flow'] = [
  { id: 'step-1', type: 'trigger', title: 'Deal is marked lost', outcome: 'success' },
  { id: 'step-2', type: 'condition', title: 'No open deals?', outcome: 'success' },
  { id: 'step-3', type: 'create', title: 'Archive Company', outcome: 'success' }
]

const runData: Item[] = [
  {
    id: 'run-01',
    name: '#8 - Create company when adding a new person',
    workflow: 'Create company when adding a new person',
    status: 'running',
    isSimulated: true,
    version: 'v3',
    startedAt: at(8),
    createdAt: at(8),
    executedBy: owners[0],
    flow: CREATE_COMPANY_FLOW.map(step => ({ ...step, outcome: step.type === 'trigger' ? 'success' : 'running' }))
  },
  {
    id: 'run-02',
    name: '#7 - Create company when adding a new person',
    workflow: 'Create company when adding a new person',
    status: 'completed',
    isSimulated: true,
    version: 'v3',
    startedAt: at(7),
    endedAt: at(7.1),
    createdAt: at(7),
    executedBy: owners[1],
    flow: CREATE_COMPANY_FLOW
  },
  {
    id: 'run-03',
    name: '#6 - Create company when adding a new person',
    workflow: 'Create company when adding a new person',
    status: 'completed',
    isSimulated: true,
    version: 'v3',
    startedAt: at(6),
    endedAt: at(6.1),
    createdAt: at(6),
    executedBy: owners[2],
    flow: CREATE_COMPANY_FLOW
  },
  {
    id: 'run-04',
    name: '#5 - Create company when adding a new person',
    workflow: 'Create company when adding a new person',
    status: 'failed',
    isSimulated: true,
    version: 'v2',
    startedAt: at(5),
    endedAt: at(5.1),
    createdAt: at(5),
    executedBy: owners[3],
    flow: CREATE_COMPANY_FLOW.map(step => (step.id === 'step-3' ? { ...step, outcome: 'failed' } : step))
  },
  {
    id: 'run-05',
    name: '#4 - Create company when adding a new person',
    workflow: 'Create company when adding a new person',
    status: 'completed',
    isSimulated: true,
    version: 'v2',
    startedAt: at(4),
    endedAt: at(4.1),
    createdAt: at(4),
    executedBy: owners[0],
    flow: CREATE_COMPANY_FLOW
  },
  {
    id: 'run-06',
    name: '#3 - Create company when adding a new person',
    workflow: 'Create company when adding a new person',
    status: 'completed',
    isSimulated: true,
    version: 'v2',
    startedAt: at(3),
    endedAt: at(3.1),
    createdAt: at(3),
    executedBy: owners[1],
    flow: CREATE_COMPANY_FLOW
  },
  {
    id: 'run-07',
    name: '#2 - Create company when adding a new person',
    workflow: 'Create company when adding a new person',
    status: 'completed',
    isSimulated: true,
    version: 'v1',
    startedAt: at(2),
    endedAt: at(2.1),
    createdAt: at(2),
    executedBy: owners[2],
    flow: CREATE_COMPANY_FLOW
  },
  {
    id: 'run-08',
    name: '#1 - Create company when adding a new person',
    workflow: 'Create company when adding a new person',
    status: 'completed',
    isSimulated: true,
    version: 'v1',
    startedAt: at(1),
    endedAt: at(1.1),
    createdAt: at(1),
    executedBy: owners[3],
    flow: CREATE_COMPANY_FLOW
  },
  {
    id: 'run-09',
    name: '#6 - Notify owner when an opportunity reaches Proposal',
    workflow: 'Notify owner when an opportunity reaches Proposal',
    status: 'running',
    isSimulated: true,
    version: 'v2',
    startedAt: at(14),
    createdAt: at(14),
    executedBy: owners[0],
    flow: NOTIFY_OWNER_FLOW.map(step => (step.type === 'trigger' ? step : { ...step, outcome: 'running' }))
  },
  {
    id: 'run-10',
    name: '#5 - Notify owner when an opportunity reaches Proposal',
    workflow: 'Notify owner when an opportunity reaches Proposal',
    status: 'completed',
    isSimulated: true,
    version: 'v2',
    startedAt: at(13),
    endedAt: at(13.1),
    createdAt: at(13),
    executedBy: owners[0],
    flow: NOTIFY_OWNER_FLOW
  },
  {
    id: 'run-11',
    name: '#4 - Notify owner when an opportunity reaches Proposal',
    workflow: 'Notify owner when an opportunity reaches Proposal',
    status: 'failed',
    isSimulated: true,
    version: 'v2',
    startedAt: at(12),
    endedAt: at(12.1),
    createdAt: at(12),
    executedBy: owners[1],
    flow: NOTIFY_OWNER_FLOW.map(step => (step.id === 'step-3' ? { ...step, outcome: 'failed' } : step))
  },
  {
    id: 'run-12',
    name: '#3 - Notify owner when an opportunity reaches Proposal',
    workflow: 'Notify owner when an opportunity reaches Proposal',
    status: 'completed',
    isSimulated: true,
    version: 'v2',
    startedAt: at(11),
    endedAt: at(11.1),
    createdAt: at(11),
    executedBy: owners[2],
    flow: NOTIFY_OWNER_FLOW
  },
  {
    id: 'run-13',
    name: '#2 - Notify owner when an opportunity reaches Proposal',
    workflow: 'Notify owner when an opportunity reaches Proposal',
    status: 'completed',
    isSimulated: true,
    version: 'v1',
    startedAt: at(10),
    endedAt: at(10.1),
    createdAt: at(10),
    executedBy: owners[3],
    flow: NOTIFY_OWNER_FLOW
  },
  {
    id: 'run-14',
    name: '#1 - Notify owner when an opportunity reaches Proposal',
    workflow: 'Notify owner when an opportunity reaches Proposal',
    status: 'completed',
    isSimulated: true,
    version: 'v1',
    startedAt: at(9),
    endedAt: at(9.1),
    createdAt: at(9),
    executedBy: owners[0],
    flow: NOTIFY_OWNER_FLOW
  },
  {
    id: 'run-15',
    name: '#5 - Create a follow-up task when a person is created',
    workflow: 'Create a follow-up task when a person is created',
    status: 'enqueued',
    isSimulated: true,
    version: 'v1',
    createdAt: at(0.5),
    executedBy: owners[1],
    flow: FOLLOW_UP_TASK_FLOW
  },
  {
    id: 'run-16',
    name: '#4 - Create a follow-up task when a person is created',
    workflow: 'Create a follow-up task when a person is created',
    status: 'completed',
    isSimulated: true,
    version: 'v1',
    startedAt: at(20),
    endedAt: at(20.1),
    createdAt: at(20),
    executedBy: owners[2],
    flow: FOLLOW_UP_TASK_FLOW.map(step => ({ ...step, outcome: 'success' }))
  },
  {
    id: 'run-17',
    name: '#3 - Create a follow-up task when a person is created',
    workflow: 'Create a follow-up task when a person is created',
    status: 'completed',
    isSimulated: true,
    version: 'v1',
    startedAt: at(21),
    endedAt: at(21.1),
    createdAt: at(21),
    executedBy: owners[3],
    flow: FOLLOW_UP_TASK_FLOW.map(step => ({ ...step, outcome: 'success' }))
  },
  {
    id: 'run-18',
    name: '#2 - Create a follow-up task when a person is created',
    workflow: 'Create a follow-up task when a person is created',
    status: 'failed',
    isSimulated: true,
    version: 'v1',
    startedAt: at(22),
    endedAt: at(22.1),
    createdAt: at(22),
    executedBy: owners[0],
    flow: FOLLOW_UP_TASK_FLOW.map(step =>
      step.id === 'step-3' ? { ...step, outcome: 'failed' } : { ...step, outcome: 'success' }
    )
  },
  {
    id: 'run-19',
    name: '#1 - Create a follow-up task when a person is created',
    workflow: 'Create a follow-up task when a person is created',
    status: 'completed',
    isSimulated: true,
    version: 'v1',
    startedAt: at(23),
    endedAt: at(23.1),
    createdAt: at(23),
    executedBy: owners[1],
    flow: FOLLOW_UP_TASK_FLOW.map(step => ({ ...step, outcome: 'success' }))
  },
  {
    id: 'run-20',
    name: '#5 - Archive company when deal is lost',
    workflow: 'Archive company when deal is lost',
    status: 'completed',
    isSimulated: true,
    version: 'v1',
    startedAt: at(30),
    endedAt: at(30.1),
    createdAt: at(30),
    executedBy: owners[2],
    flow: ARCHIVE_COMPANY_FLOW
  },
  {
    id: 'run-21',
    name: '#4 - Archive company when deal is lost',
    workflow: 'Archive company when deal is lost',
    status: 'completed',
    isSimulated: true,
    version: 'v1',
    startedAt: at(31),
    endedAt: at(31.1),
    createdAt: at(31),
    executedBy: owners[3],
    flow: ARCHIVE_COMPANY_FLOW
  },
  {
    id: 'run-22',
    name: '#3 - Archive company when deal is lost',
    workflow: 'Archive company when deal is lost',
    status: 'failed',
    isSimulated: true,
    version: 'v1',
    startedAt: at(32),
    endedAt: at(32.1),
    createdAt: at(32),
    executedBy: owners[0],
    flow: ARCHIVE_COMPANY_FLOW.map(step => (step.id === 'step-2' ? { ...step, outcome: 'failed' } : step))
  },
  {
    id: 'run-23',
    name: '#2 - Archive company when deal is lost',
    workflow: 'Archive company when deal is lost',
    status: 'completed',
    isSimulated: true,
    version: 'v1',
    startedAt: at(33),
    endedAt: at(33.1),
    createdAt: at(33),
    executedBy: owners[1],
    flow: ARCHIVE_COMPANY_FLOW
  },
  {
    id: 'run-24',
    name: '#1 - Archive company when deal is lost',
    workflow: 'Archive company when deal is lost',
    status: 'completed',
    isSimulated: true,
    version: 'v1',
    startedAt: at(34),
    endedAt: at(34.1),
    createdAt: at(34),
    executedBy: owners[2],
    flow: ARCHIVE_COMPANY_FLOW
  }
]

const DataTablePreview = () => {
  return (
    <div className='py-6 2xl:py-24'>
      <div className='mx-auto max-w-7xl max-xl:mx-6'>
        <Card className='mx-auto w-full gap-0 py-0'>
          <WorkflowRunsDatatable data={runData} />
        </Card>
      </div>
    </div>
  )
}

export default DataTablePreview
