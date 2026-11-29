'use client'

// React Imports
import { useEffect, useState } from 'react'

// Component Imports
import KanbanApp05 from '@/components/shadcn-studio/blocks/kanban-app-05/kanban-app-05'
import { Toaster } from '@/components/ui/sonner'
import {
  renewalCompanies,
  renewalOwners,
  type KanbanAppData,
  type Renewal,
  type RenewalStatus
} from '@/components/shadcn-studio/blocks/kanban-app-05/content/renewal-configs'

const company = (index: number) => renewalCompanies[index]
const owner = (index: number) => renewalOwners[index]

// [companyIndex, status, arr, renewsDate, health, ownerIndex, stage]
type RenewalRow = [number, RenewalStatus, number, string, number, number, string]

const renewalRows: RenewalRow[] = [
  [0, 'warning', 184000, '2026-10-06', 66, 0, 'upcoming'],
  [8, 'clear', 126000, '2026-10-12', 74, 3, 'upcoming'],
  [1, 'clear', 158000, '2026-10-25', 71, 4, 'upcoming'],

  [2, 'critical', 342000, '2026-09-27', 32, 1, 'save-plan'],
  [7, 'critical', 278000, '2026-10-01', 42, 0, 'save-plan'],

  [10, 'warning', 515000, '2026-10-04', 59, 2, 'executive-review'],
  [3, 'warning', 228000, '2026-10-13', 64, 4, 'executive-review'],

  [4, 'warning', 397000, '2026-09-29', 48, 3, 'security-legal'],
  [9, 'warning', 448000, '2026-10-09', 57, 1, 'security-legal'],
  [11, 'clear', 302000, '2026-10-18', 72, 2, 'security-legal'],

  [5, 'warning', 305000, '2026-10-10', 61, 2, 'procurement'],
  [6, 'clear', 264000, '2026-10-16', 68, 1, 'procurement']
]

const toRenewal = (row: RenewalRow, id: string): Renewal => {
  const [companyIndex, status, arr, renewsDate, health, ownerIndex, stage] = row
  const renewalCompany = company(companyIndex)
  const renewalOwner = owner(ownerIndex)

  return {
    id,
    companyName: renewalCompany?.name ?? '',
    companyLogo: renewalCompany?.logo,
    arr,
    renewsDate,
    health,
    ownerName: renewalOwner?.name,
    ownerRole: renewalOwner?.role,
    ownerAvatar: renewalOwner?.avatar,
    status,
    stage
  }
}

const renewals: Renewal[] = renewalRows.map((row, index) => toRenewal(row, `renewal_${index + 1}`))

const data: KanbanAppData = {
  stages: [
    { id: 'upcoming', title: 'Upcoming', tone: 'info' },
    { id: 'save-plan', title: 'Save Plan', tone: 'danger' },
    { id: 'executive-review', title: 'Executive Review', tone: 'warning' },
    { id: 'security-legal', title: 'Security/Legal', tone: 'purple' },
    { id: 'procurement', title: 'Procurement', tone: 'cyan' },
    { id: 'renewed', title: 'Renewed', tone: 'success' }
  ],
  renewals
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

const KanbanApp05Page = () => {
  return (
    <>
      <KanbanApp05 data={data} />
      <StandaloneToaster />
    </>
  )
}

export default KanbanApp05Page
