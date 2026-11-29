import { Card } from '@/components/ui/card'

import ExpandableRowsDatatable, {
  type Item
} from '@/components/shadcn-studio/blocks/datatable-grouping-01/datatable-grouping-01'

const launchData: Item[] = [
  {
    id: 'LNH-2401',
    name: 'NovaPay Wallet',
    lead: 'Keira Lawson',
    leadAvatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-76.png',
    leadFallback: 'KL',
    leadEmail: 'keira.lawson@northpeak.co',
    market: 'North America',
    launchDate: '2026-04-18',
    status: 'on-track',
    tasks: [
      {
        id: 'TSK-861',
        assignee: 'Hugo Fischer',
        assigneeAvatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-89.png',
        assigneeFallback: 'HF',
        task: 'Finalize wallet KYC flow',
        dueDate: '2026-03-20',
        status: 'in-progress',
        effort: 5
      },
      {
        id: 'TSK-862',
        assignee: 'Amelia Wright',
        assigneeAvatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-87.png',
        assigneeFallback: 'AW',
        task: 'Load testing for payments API',
        dueDate: '2026-04-01',
        status: 'pending',
        effort: 3
      }
    ]
  },
  {
    id: 'LNH-2397',
    name: 'Helix Analytics Suite',
    lead: 'Marco Reyes',
    leadAvatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-74.png',
    leadFallback: 'MR',
    leadEmail: 'marco.reyes@brightfield.io',
    market: 'Europe',
    launchDate: '2026-05-06',
    status: 'at-risk',
    tasks: [
      {
        id: 'TSK-870',
        assignee: 'Declan Wu',
        assigneeAvatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-90.png',
        assigneeFallback: 'DW',
        task: 'Resolve dashboard rendering lag',
        dueDate: '2026-04-25',
        status: 'blocked',
        effort: 8
      }
    ]
  },
  {
    id: 'LNH-2393',
    name: 'Summit CRM Mobile',
    lead: 'Aisha Ndiaye',
    leadAvatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-80.png',
    leadFallback: 'AN',
    leadEmail: 'aisha.ndiaye@lumora.health',
    market: 'Global',
    launchDate: '2026-03-30',
    status: 'launched',
    tasks: [
      {
        id: 'TSK-866',
        assignee: 'Aisha Ndiaye',
        assigneeAvatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-80.png',
        assigneeFallback: 'AN',
        task: 'Archive launch retrospective notes',
        dueDate: '2026-04-05',
        status: 'complete',
        effort: 2
      }
    ]
  },
  {
    id: 'LNH-2389',
    name: 'Verdant Inventory Hub',
    lead: 'Theo Chen',
    leadAvatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-75.png',
    leadFallback: 'TC',
    leadEmail: 'theo.chen@stacklane.dev',
    market: 'Apac',
    launchDate: '2026-06-12',
    status: 'on-track',
    tasks: [
      {
        id: 'TSK-880',
        assignee: 'Priya Chandran',
        assigneeAvatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-92.png',
        assigneeFallback: 'PC',
        task: 'Set up regional warehouse sync',
        dueDate: '2026-05-15',
        status: 'in-progress',
        effort: 13
      }
    ]
  },
  {
    id: 'LNH-2385',
    name: 'Atlas Identity Portal',
    lead: 'Elena Vargas',
    leadAvatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-81.png',
    leadFallback: 'EV',
    leadEmail: 'elena.vargas@verdant.co',
    market: 'North America',
    launchDate: '2026-04-25',
    status: 'delayed',
    tasks: [
      {
        id: 'TSK-873',
        assignee: 'Hugo Fischer',
        assigneeAvatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-89.png',
        assigneeFallback: 'HF',
        task: 'Fix SAML metadata export',
        dueDate: '2026-03-15',
        status: 'blocked',
        effort: 5
      },
      {
        id: 'TSK-874',
        assignee: 'Amelia Wright',
        assigneeAvatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-87.png',
        assigneeFallback: 'AW',
        task: 'Complete penetration test fixes',
        dueDate: '2026-04-08',
        status: 'in-progress',
        effort: 3
      },
      {
        id: 'TSK-875',
        assignee: 'Declan Wu',
        assigneeAvatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-90.png',
        assigneeFallback: 'DW',
        task: 'Update SSO rollout playbook',
        dueDate: '2026-04-20',
        status: 'pending',
        effort: 8
      }
    ]
  },
  {
    id: 'LNH-2378',
    name: 'Pulse Notification Engine',
    lead: 'Jonas Bergman',
    leadAvatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-77.png',
    leadFallback: 'JB',
    leadEmail: 'jonas.bergman@northpeak.co',
    market: 'Europe',
    launchDate: '2026-05-22',
    status: 'on-track',
    tasks: [
      {
        id: 'TSK-891',
        assignee: 'Priya Chandran',
        assigneeAvatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-92.png',
        assigneeFallback: 'PC',
        task: 'Configure push delivery retries',
        dueDate: '2026-05-01',
        status: 'complete',
        effort: 2
      }
    ]
  },
  {
    id: 'LNH-2371',
    name: 'Beacon Fleet Tracker',
    lead: 'Sara Whitfield',
    leadAvatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-82.png',
    leadFallback: 'SW',
    leadEmail: 'sara.whitfield@brightfield.io',
    market: 'Global',
    launchDate: '2026-07-02',
    status: 'at-risk',
    tasks: [
      {
        id: 'TSK-902',
        assignee: 'Theo Chen',
        assigneeAvatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-75.png',
        assigneeFallback: 'TC',
        task: 'Resolve GPS drift on Android',
        dueDate: '2026-06-10',
        status: 'blocked',
        effort: 5
      }
    ]
  },
  {
    id: 'LNH-2365',
    name: 'Orion Billing Console',
    lead: 'Marcus Reid',
    leadAvatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-78.png',
    leadFallback: 'MR',
    leadEmail: 'marcus.reid@lumora.health',
    market: 'North America',
    launchDate: '2026-03-10',
    status: 'launched',
    tasks: [
      {
        id: 'TSK-908',
        assignee: 'Marcus Reid',
        assigneeAvatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-78.png',
        assigneeFallback: 'MR',
        task: 'Close out billing migration ticket',
        dueDate: '2026-03-18',
        status: 'complete',
        effort: 3
      }
    ]
  },
  {
    id: 'LNH-2359',
    name: 'Cascade Reporting Studio',
    lead: 'Nadia Petrov',
    leadAvatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-84.png',
    leadFallback: 'NP',
    leadEmail: 'nadia.petrov@stacklane.dev',
    market: 'Europe',
    launchDate: '2026-06-28',
    status: 'on-track',
    tasks: [
      {
        id: 'TSK-915',
        assignee: 'Elena Vargas',
        assigneeAvatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-81.png',
        assigneeFallback: 'EV',
        task: 'Add scheduled export digests',
        dueDate: '2026-06-05',
        status: 'pending',
        effort: 1
      }
    ]
  },
  {
    id: 'LNH-2352',
    name: 'Lantern Support Desk',
    lead: 'Ravi Kapoor',
    leadAvatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-79.png',
    leadFallback: 'RK',
    leadEmail: 'ravi.kapoor@verdant.co',
    market: 'Apac',
    launchDate: '2026-05-14',
    status: 'delayed',
    tasks: [
      {
        id: 'TSK-923',
        assignee: 'Jonas Bergman',
        assigneeAvatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-77.png',
        assigneeFallback: 'JB',
        task: 'Migrate ticket macros',
        dueDate: '2026-04-30',
        status: 'blocked',
        effort: 8
      },
      {
        id: 'TSK-924',
        assignee: 'Sara Whitfield',
        assigneeAvatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-82.png',
        assigneeFallback: 'SW',
        task: 'Localize desk UI for APAC',
        dueDate: '2026-05-08',
        status: 'in-progress',
        effort: 5
      }
    ]
  },
  {
    id: 'LNH-2346',
    name: 'Quarry Data Pipeline',
    lead: 'Isabella Moreau',
    leadAvatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-85.png',
    leadFallback: 'IM',
    leadEmail: 'isabella.moreau@northpeak.co',
    market: 'Global',
    launchDate: '2026-07-19',
    status: 'on-track',
    tasks: [
      {
        id: 'TSK-931',
        assignee: 'Nadia Petrov',
        assigneeAvatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-84.png',
        assigneeFallback: 'NP',
        task: 'Validate ETL schema changes',
        dueDate: '2026-06-25',
        status: 'complete',
        effort: 2
      }
    ]
  },
  {
    id: 'LNH-2340',
    name: 'Meridian Payroll Sync',
    lead: 'Oliver Grant',
    leadAvatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-83.png',
    leadFallback: 'OG',
    leadEmail: 'oliver.grant@brightfield.io',
    market: 'North America',
    launchDate: '2026-04-11',
    status: 'at-risk',
    tasks: [
      {
        id: 'TSK-940',
        assignee: 'Ravi Kapoor',
        assigneeAvatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-79.png',
        assigneeFallback: 'RK',
        task: 'Reconcile payroll tax tables',
        dueDate: '2026-03-28',
        status: 'blocked',
        effort: 3
      }
    ]
  },
  {
    id: 'LNH-2334',
    name: 'Foundry Asset Manager',
    lead: 'Chloe Bardot',
    leadAvatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-86.png',
    leadFallback: 'CB',
    leadEmail: 'chloe.bardot@lumora.health',
    market: 'Europe',
    launchDate: '2026-03-05',
    status: 'launched',
    tasks: [
      {
        id: 'TSK-947',
        assignee: 'Chloe Bardot',
        assigneeAvatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-86.png',
        assigneeFallback: 'CB',
        task: 'Hand off asset catalog to support',
        dueDate: '2026-03-12',
        status: 'complete',
        effort: 8
      }
    ]
  },
  {
    id: 'LNH-2329',
    name: 'Trailhead Onboarding Kit',
    lead: 'Daniel Whitfield',
    leadAvatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-88.png',
    leadFallback: 'DW',
    leadEmail: 'daniel.whitfield@stacklane.dev',
    market: 'Apac',
    launchDate: '2026-08-01',
    status: 'on-track',
    tasks: [
      {
        id: 'TSK-955',
        assignee: 'Isabella Moreau',
        assigneeAvatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-85.png',
        assigneeFallback: 'IM',
        task: 'Draft new hire checklist',
        dueDate: '2026-07-10',
        status: 'pending',
        effort: 5
      }
    ]
  }
]

const DataTablePreview = () => {
  return (
    <div className='py-8 sm:py-16 lg:py-24'>
      <div className='mx-auto max-w-7xl px-4 sm:px-6 lg:px-8'>
        <Card className='mx-auto w-full py-0'>
          <ExpandableRowsDatatable data={launchData} />
        </Card>
      </div>
    </div>
  )
}

export default DataTablePreview
