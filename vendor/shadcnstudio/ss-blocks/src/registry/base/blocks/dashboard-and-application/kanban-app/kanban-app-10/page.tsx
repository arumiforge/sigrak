'use client'

// React Imports
import { useEffect, useState } from 'react'

// Component Imports
import KanbanApp10 from '@/components/shadcn-studio/blocks/kanban-app-10/kanban-app-10'
import { Toaster } from '@/components/ui/sonner'
import {
  dealCompanies,
  dealContacts,
  dealOwners,
  type Deal,
  type DealOutcome,
  type DealSource,
  type KanbanAppData
} from '@/components/shadcn-studio/blocks/kanban-app-10/content/deal-configs'

const company = (index: number) => dealCompanies[index]
const contact = (index: number) => dealContacts[index]
const owner = (index: number) => dealOwners[index]

// [name, amount, closeDate, companyIndex, contactIndex, ownerIndex, source, outcome, status]
type DealRow = [string, number, string, number, number, number, DealSource, DealOutcome, string]

const dealRows: DealRow[] = [
  ['Airbnb pilot rollout', 42000, '2026-10-08', 0, 0, 2, 'inbound', 'open', 'new'],
  ['Anthropic API expansion', 128000, '2026-10-22', 1, 1, 0, 'partner', 'open', 'new'],
  ['Figma workspace upgrade', 36000, '2026-10-14', 2, 2, 1, 'outbound', 'open', 'new'],

  ['Notion enterprise seats', 61000, '2026-11-02', 3, 3, 3, 'referral', 'open', 'screening'],
  ['Google marketing suite', 220000, '2026-11-18', 4, 4, 0, 'inbound', 'open', 'screening'],

  ['Meta creative tools', 95000, '2026-11-05', 5, 5, 4, 'outbound', 'open', 'meeting'],
  ['Microsoft platform bundle', 310000, '2026-11-27', 6, 0, 2, 'partner', 'open', 'meeting'],
  ['Amazon logistics add-on', 74000, '2026-12-01', 7, 1, 5, 'inbound', 'open', 'meeting'],

  ['GitHub team licenses', 58000, '2026-10-30', 8, 2, 1, 'referral', 'won', 'proposal'],
  ['Dropbox storage tier', 21000, '2026-10-25', 9, 3, 3, 'outbound', 'open', 'proposal'],

  ['Enterprise agreement', 220000, '2026-10-12', 6, 0, 2, 'partner', 'won', 'customer'],
  ['Airbnb renewal', 48000, '2026-09-20', 0, 4, 2, 'inbound', 'won', 'customer'],
  ['Anthropic annual plan', 145000, '2026-09-12', 1, 1, 0, 'referral', 'won', 'customer']
]

const toDeal = (row: DealRow, id: string): Deal => {
  const [name, amount, closeDate, companyIndex, contactIndex, ownerIndex, source, outcome, status] = row
  const dealCompany = company(companyIndex)
  const dealContact = contact(contactIndex)
  const dealOwner = owner(ownerIndex)

  return {
    id,
    name,
    amount,
    closeDate,
    companyName: dealCompany?.name,
    companyLogo: dealCompany?.logo,
    contactName: dealContact?.name,
    contactAvatar: dealContact?.avatar,
    ownerName: dealOwner?.name,
    ownerAvatar: dealOwner?.avatar,
    source,
    outcome,
    status
  }
}

const deals: Deal[] = dealRows.map((row, index) => toDeal(row, `deal_${index + 1}`))

const data: KanbanAppData = {
  stages: [
    { id: 'new', title: 'New', tone: 'neutral' },
    { id: 'screening', title: 'Screening', tone: 'info' },
    { id: 'meeting', title: 'Meeting', tone: 'purple' },
    { id: 'proposal', title: 'Proposal', tone: 'warning' },
    { id: 'customer', title: 'Customer', tone: 'success' }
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

const KanbanApp10Page = () => {
  return (
    <>
      <KanbanApp10 data={data} />
      <StandaloneToaster />
    </>
  )
}

export default KanbanApp10Page
