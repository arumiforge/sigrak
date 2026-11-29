'use client'

// React Imports
import { useEffect, useState } from 'react'

// Component Imports
import KanbanApp06 from '@/components/shadcn-studio/blocks/kanban-app-06/kanban-app-06'
import { Toaster } from '@/components/ui/sonner'
import {
  pipelineCompanies,
  pipelineOwners,
  type DealTag,
  type KanbanAppData,
  type PipelineCompany,
  type PipelineDeal,
  type PipelineOwner
} from '@/components/shadcn-studio/blocks/kanban-app-06/content/pipeline-configs'

const company = (index: number) => pipelineCompanies[index]
const owner = (index: number) => pipelineOwners[index]

// [companyIndex, tag, amount, description, nextStep, nextStepDate, ownerIndex, rating, attachments, checklist, comments, dueLabel, stage]
type DealRow = [number, DealTag, number, string, string, string, number, number, number, number, number, string, string]

const dealRows: DealRow[] = [
  [
    0,
    'inbound',
    34800,
    'Annual platform expansion',
    'Map technical buyer',
    '2026-05-06',
    0,
    4,
    2,
    3,
    5,
    '2d left',
    'prospecting'
  ],
  [
    2,
    'partner',
    18400,
    'Team workflow pilot',
    'Confirm champion contact',
    '2026-05-08',
    3,
    3.5,
    1,
    2,
    3,
    'Today',
    'prospecting'
  ],
  [
    3,
    'expansion',
    52600,
    'Usage-based billing layer',
    'Validate security review',
    '2026-05-09',
    1,
    5,
    3,
    5,
    4,
    '4d left',
    'qualification'
  ],
  [
    10,
    'strategic',
    41200,
    'Research workspace rollout',
    'Align procurement steps',
    '2026-05-11',
    2,
    4.5,
    4,
    4,
    7,
    '1d left',
    'qualification'
  ],
  [
    1,
    'discovery',
    29600,
    'Scheduling workspace pilot',
    'Run discovery call',
    '2026-05-12',
    0,
    4,
    2,
    3,
    4,
    'Booked',
    'meeting'
  ],
  [
    6,
    'exec',
    37900,
    'Executive alignment session',
    'Prepare value map',
    '2026-05-13',
    2,
    4.5,
    3,
    4,
    5,
    'Tomorrow',
    'qualification'
  ],
  [
    4,
    'legal',
    86900,
    'Enterprise source control administration',
    'Send implementation plan',
    '2026-05-13',
    0,
    4,
    5,
    6,
    8,
    'Review',
    'proposal'
  ],
  [
    11,
    'pilot',
    27300,
    'Enablement content hub',
    'Share success plan',
    '2026-05-14',
    3,
    3,
    2,
    3,
    2,
    '2d left',
    'proposal'
  ]
]

const toDeal = (row: DealRow, id: string): PipelineDeal => {
  const [
    companyIndex,
    tag,
    amount,
    description,
    nextStep,
    nextStepDate,
    ownerIndex,
    rating,
    attachments,
    checklist,
    comments,
    dueLabel,
    stage
  ] = row

  const dealCompany: PipelineCompany | undefined = company(companyIndex)
  const dealOwner: PipelineOwner | undefined = owner(ownerIndex)

  return {
    id,
    name: dealCompany?.name ?? '',
    companyLogo: dealCompany?.logo,
    tag,
    amount,
    description,
    nextStep,
    nextStepDate,
    ownerName: dealOwner?.name,
    ownerAvatar: dealOwner?.avatar,
    rating,
    attachments,
    checklist,
    comments,
    dueLabel,
    stage
  }
}

const deals: PipelineDeal[] = dealRows.map((row, index) => toDeal(row, `deal_${index + 1}`))

const data: KanbanAppData = {
  stages: [
    { id: 'prospecting', title: 'Prospecting', tone: 'neutral' },
    { id: 'qualification', title: 'Qualification', tone: 'info' },
    { id: 'meeting', title: 'Meeting', tone: 'warning' },
    { id: 'proposal', title: 'Proposal', tone: 'purple' }
  ],
  deals
}

// Skip rendering when a <Toaster /> is already mounted elsewhere in the app (e.g. the host's
// root layout) so this block's toasts don't render twice.
function StandaloneToaster() {
  const [shouldRender, setShouldRender] = useState(false)

  useEffect(() => {
    if (!document.querySelector('[data-sonner-toaster]')) setShouldRender(true)
  }, [])

  if (!shouldRender) return null

  return <Toaster />
}

const KanbanApp06Page = () => {
  return (
    <>
      <KanbanApp06 data={data} />
      <StandaloneToaster />
    </>
  )
}

export default KanbanApp06Page
