import { Card } from '@/components/ui/card'

import VendorReviewDatatable, {
  type VendorReview
} from '@/components/shadcn-studio/blocks/datatable-expansion-03/datatable-expansion-03'

const avatarUrl = (id: number) => `https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-${id}.png?width=56&format=auto`

const PEOPLE = {
  priya: { name: 'Priya Nair', initials: 'PN', avatarUrl: avatarUrl(74) },
  marcus: { name: 'Marcus Bell', initials: 'MB', avatarUrl: avatarUrl(78) },
  ines: { name: 'Ines Costa', initials: 'IC', avatarUrl: avatarUrl(82) },
  derek: { name: 'Derek Yu', initials: 'DY', avatarUrl: avatarUrl(86) },
  hana: { name: 'Hana Suzuki', initials: 'HS', avatarUrl: avatarUrl(90) }
}

const vendorReviews: VendorReview[] = [
  {
    id: 'vr-01',
    requestId: 'VR-7421',
    vendor: 'Northbridge Payments',
    category: 'Payments',
    owner: { ...PEOPLE.priya, role: 'Security Lead' },
    status: 'needs-approval',
    risk: 'critical',
    approvalsGranted: 2,
    approvalsRequired: 5,
    readiness: 38,
    checklist: [
      {
        id: 'vr-01-1',
        title: 'Security questionnaire',
        status: 'in-review',
        assignee: PEOPLE.priya,
        score: 3,
        date: '2026-10-18',
        dateLabel: 'Due',
        note: 'Answers look reasonable, waiting on evidence for encryption key rotation.'
      },
      {
        id: 'vr-01-2',
        title: 'SOC 2 Type II report',
        status: 'approved',
        assignee: PEOPLE.derek,
        score: 5,
        date: '2026-10-08',
        dateLabel: 'Reviewed',
        note: 'Clean report, no exceptions noted by the auditor.'
      },
      {
        id: 'vr-01-3',
        title: 'Data processing agreement',
        status: 'rejected',
        assignee: PEOPLE.priya,
        score: 2,
        date: '2026-10-11',
        dateLabel: 'Reviewed',
        note: 'Sub-processor list is missing, sent back for redline.'
      },
      {
        id: 'vr-01-4',
        title: 'Insurance certificate',
        status: 'pending',
        assignee: PEOPLE.hana,
        score: 0,
        date: '2026-10-25',
        dateLabel: 'Due'
      }
    ]
  },
  {
    id: 'vr-02',
    requestId: 'VR-7418',
    vendor: 'Cascade Cloud Storage',
    category: 'Infrastructure',
    owner: { ...PEOPLE.marcus, role: 'Platform Reviewer' },
    status: 'blocked',
    risk: 'high',
    approvalsGranted: 1,
    approvalsRequired: 4,
    readiness: 22,
    checklist: [
      {
        id: 'vr-02-1',
        title: 'Encryption at rest review',
        status: 'rejected',
        assignee: PEOPLE.marcus,
        score: 2,
        date: '2026-10-09',
        dateLabel: 'Reviewed',
        note: 'Storage buckets still default to AES-128, needs AES-256 before resubmitting.'
      },
      {
        id: 'vr-02-2',
        title: 'Uptime SLA sign-off',
        status: 'pending',
        assignee: PEOPLE.ines,
        score: 0,
        date: '2026-10-22',
        dateLabel: 'Due'
      },
      {
        id: 'vr-02-3',
        title: 'Access control audit',
        status: 'in-review',
        assignee: PEOPLE.marcus,
        score: 3,
        date: '2026-10-19',
        dateLabel: 'Due',
        note: 'Role matrix checks out, confirming MFA is enforced for admin accounts.'
      }
    ]
  },
  {
    id: 'vr-03',
    requestId: 'VR-7402',
    vendor: 'Harbor Analytics Suite',
    category: 'Analytics',
    owner: { ...PEOPLE.ines, role: 'Data Governance' },
    status: 'open',
    risk: 'medium',
    approvalsGranted: 3,
    approvalsRequired: 4,
    readiness: 88,
    checklist: [
      {
        id: 'vr-03-1',
        title: 'Data retention policy',
        status: 'approved',
        assignee: PEOPLE.ines,
        score: 5,
        date: '2026-10-05',
        dateLabel: 'Reviewed',
        note: 'Matches our standard 24-month retention window.'
      },
      {
        id: 'vr-03-2',
        title: 'Sub-processor disclosure',
        status: 'approved',
        assignee: PEOPLE.hana,
        score: 4,
        date: '2026-10-07',
        dateLabel: 'Reviewed'
      },
      {
        id: 'vr-03-3',
        title: 'Reference check',
        status: 'in-review',
        assignee: PEOPLE.ines,
        score: 4,
        date: '2026-10-17',
        dateLabel: 'Due',
        note: 'Two references confirmed, waiting on one more call before sign-off.'
      }
    ]
  },
  {
    id: 'vr-04',
    requestId: 'VR-7390',
    vendor: 'Lumen Recruiting Platform',
    category: 'HR Tech',
    owner: { ...PEOPLE.derek, role: 'Procurement' },
    status: 'done',
    risk: 'low',
    approvalsGranted: 4,
    approvalsRequired: 4,
    readiness: 100,
    checklist: [
      {
        id: 'vr-04-1',
        title: 'Vendor security review',
        status: 'approved',
        assignee: PEOPLE.derek,
        score: 5,
        date: '2026-09-28',
        dateLabel: 'Reviewed'
      },
      {
        id: 'vr-04-2',
        title: 'Contract redlines',
        status: 'approved',
        assignee: PEOPLE.marcus,
        score: 5,
        date: '2026-09-30',
        dateLabel: 'Reviewed'
      }
    ]
  },
  {
    id: 'vr-05',
    requestId: 'VR-7435',
    vendor: 'Pivot CRM Connect',
    category: 'Sales Tooling',
    owner: { ...PEOPLE.hana, role: 'IT Security' },
    status: 'needs-approval',
    risk: 'high',
    approvalsGranted: 2,
    approvalsRequired: 4,
    readiness: 50,
    checklist: [
      {
        id: 'vr-05-1',
        title: 'API scope review',
        status: 'in-review',
        assignee: PEOPLE.hana,
        score: 3,
        date: '2026-10-16',
        dateLabel: 'Due',
        note: 'Requested scopes are broader than needed, asking vendor to narrow them.'
      },
      {
        id: 'vr-05-2',
        title: 'Data residency confirmation',
        status: 'pending',
        assignee: PEOPLE.priya,
        score: 0,
        date: '2026-10-24',
        dateLabel: 'Due'
      },
      {
        id: 'vr-05-3',
        title: 'Incident response plan',
        status: 'approved',
        assignee: PEOPLE.hana,
        score: 4,
        date: '2026-10-04',
        dateLabel: 'Reviewed'
      }
    ]
  },
  {
    id: 'vr-06',
    requestId: 'VR-7388',
    vendor: 'Driftwood Logistics API',
    category: 'Logistics',
    owner: { ...PEOPLE.marcus, role: 'Platform Reviewer' },
    status: 'open',
    risk: 'medium',
    approvalsGranted: 1,
    approvalsRequired: 3,
    readiness: 42,
    checklist: [
      {
        id: 'vr-06-1',
        title: 'Rate limit and failover test',
        status: 'in-review',
        assignee: PEOPLE.marcus,
        score: 3,
        date: '2026-10-21',
        dateLabel: 'Due',
        note: 'Failover works, but rate-limit headers are inconsistent across regions.'
      },
      {
        id: 'vr-06-2',
        title: 'Support SLA review',
        status: 'pending',
        assignee: PEOPLE.ines,
        score: 0,
        date: '2026-10-27',
        dateLabel: 'Due'
      }
    ]
  },
  {
    id: 'vr-07',
    requestId: 'VR-7375',
    vendor: 'Glacier Marketing Automation',
    category: 'Marketing',
    owner: { ...PEOPLE.priya, role: 'Security Lead' },
    status: 'done',
    risk: 'low',
    approvalsGranted: 3,
    approvalsRequired: 3,
    readiness: 100,
    checklist: [
      {
        id: 'vr-07-1',
        title: 'Cookie consent audit',
        status: 'approved',
        assignee: PEOPLE.priya,
        score: 5,
        date: '2026-09-26',
        dateLabel: 'Reviewed'
      },
      {
        id: 'vr-07-2',
        title: 'Opt-out workflow test',
        status: 'approved',
        assignee: PEOPLE.derek,
        score: 4,
        date: '2026-09-27',
        dateLabel: 'Reviewed'
      }
    ]
  },
  {
    id: 'vr-08',
    requestId: 'VR-7441',
    vendor: 'Ironclad Security Scanner',
    category: 'Security Tooling',
    owner: { ...PEOPLE.ines, role: 'Data Governance' },
    status: 'blocked',
    risk: 'critical',
    approvalsGranted: 0,
    approvalsRequired: 5,
    readiness: 12,
    checklist: [
      {
        id: 'vr-08-1',
        title: 'Penetration test results',
        status: 'rejected',
        assignee: PEOPLE.ines,
        score: 1,
        date: '2026-10-10',
        dateLabel: 'Reviewed',
        note: 'Two critical findings from last quarter are still open, resubmission required.'
      },
      {
        id: 'vr-08-2',
        title: 'Vulnerability disclosure policy',
        status: 'pending',
        assignee: PEOPLE.hana,
        score: 0,
        date: '2026-10-29',
        dateLabel: 'Due'
      },
      {
        id: 'vr-08-3',
        title: 'Third-party code audit',
        status: 'pending',
        assignee: PEOPLE.marcus,
        score: 0,
        date: '2026-10-30',
        dateLabel: 'Due'
      }
    ]
  },
  {
    id: 'vr-09',
    requestId: 'VR-7369',
    vendor: 'Beacon Legal Workflow',
    category: 'Legal Services',
    owner: { ...PEOPLE.derek, role: 'Procurement' },
    status: 'open',
    risk: 'low',
    approvalsGranted: 2,
    approvalsRequired: 3,
    readiness: 75,
    checklist: [
      {
        id: 'vr-09-1',
        title: 'Contract template review',
        status: 'approved',
        assignee: PEOPLE.derek,
        score: 4,
        date: '2026-10-02',
        dateLabel: 'Reviewed'
      },
      {
        id: 'vr-09-2',
        title: 'Data export clause',
        status: 'in-review',
        assignee: PEOPLE.priya,
        score: 3,
        date: '2026-10-15',
        dateLabel: 'Due',
        note: 'Export terms are close, confirming the 30-day transition window with legal.'
      }
    ]
  },
  {
    id: 'vr-10',
    requestId: 'VR-7429',
    vendor: 'Quartz Infrastructure Monitoring',
    category: 'Infrastructure',
    owner: { ...PEOPLE.marcus, role: 'Platform Reviewer' },
    status: 'needs-approval',
    risk: 'medium',
    approvalsGranted: 1,
    approvalsRequired: 3,
    readiness: 30,
    checklist: [
      {
        id: 'vr-10-1',
        title: 'Alerting integration test',
        status: 'in-review',
        assignee: PEOPLE.marcus,
        score: 3,
        date: '2026-10-19',
        dateLabel: 'Due',
        note: 'Webhook alerts fire correctly, still validating on-call escalation paths.'
      },
      {
        id: 'vr-10-2',
        title: 'Data retention config',
        status: 'pending',
        assignee: PEOPLE.ines,
        score: 0,
        date: '2026-10-26',
        dateLabel: 'Due'
      }
    ]
  },
  {
    id: 'vr-11',
    requestId: 'VR-7447',
    vendor: 'Meridian Expense Platform',
    category: 'Finance Tooling',
    owner: { ...PEOPLE.hana, role: 'IT Security' },
    status: 'needs-approval',
    risk: 'medium',
    approvalsGranted: 2,
    approvalsRequired: 4,
    readiness: 45,
    checklist: [
      {
        id: 'vr-11-1',
        title: 'SSO integration test',
        status: 'approved',
        assignee: PEOPLE.hana,
        score: 4,
        date: '2026-10-06',
        dateLabel: 'Reviewed'
      },
      {
        id: 'vr-11-2',
        title: 'Financial data handling review',
        status: 'in-review',
        assignee: PEOPLE.priya,
        score: 3,
        date: '2026-10-20',
        dateLabel: 'Due',
        note: 'Waiting on vendor to confirm PCI scope for stored card tokens.'
      },
      {
        id: 'vr-11-3',
        title: 'Audit log export',
        status: 'pending',
        assignee: PEOPLE.hana,
        score: 0,
        date: '2026-10-28',
        dateLabel: 'Due'
      }
    ]
  },
  {
    id: 'vr-12',
    requestId: 'VR-7383',
    vendor: 'Stonegate Identity Verification',
    category: 'Security Tooling',
    owner: { ...PEOPLE.ines, role: 'Data Governance' },
    status: 'done',
    risk: 'low',
    approvalsGranted: 3,
    approvalsRequired: 3,
    readiness: 100,
    checklist: [
      {
        id: 'vr-12-1',
        title: 'PII handling assessment',
        status: 'approved',
        assignee: PEOPLE.ines,
        score: 5,
        date: '2026-09-24',
        dateLabel: 'Reviewed'
      },
      {
        id: 'vr-12-2',
        title: 'Retention and deletion policy',
        status: 'approved',
        assignee: PEOPLE.derek,
        score: 5,
        date: '2026-09-25',
        dateLabel: 'Reviewed'
      }
    ]
  },
  {
    id: 'vr-13',
    requestId: 'VR-7455',
    vendor: 'Alderwood Contract Signing',
    category: 'Legal Services',
    owner: { ...PEOPLE.derek, role: 'Procurement' },
    status: 'open',
    risk: 'low',
    approvalsGranted: 1,
    approvalsRequired: 3,
    readiness: 35,
    checklist: [
      {
        id: 'vr-13-1',
        title: 'E-signature compliance check',
        status: 'approved',
        assignee: PEOPLE.derek,
        score: 4,
        date: '2026-10-03',
        dateLabel: 'Reviewed'
      },
      {
        id: 'vr-13-2',
        title: 'Document retention terms',
        status: 'pending',
        assignee: PEOPLE.priya,
        score: 0,
        date: '2026-10-31',
        dateLabel: 'Due'
      }
    ]
  },
  {
    id: 'vr-14',
    requestId: 'VR-7361',
    vendor: 'Fernwood Customer Support Suite',
    category: 'Support Tooling',
    owner: { ...PEOPLE.marcus, role: 'Platform Reviewer' },
    status: 'blocked',
    risk: 'high',
    approvalsGranted: 1,
    approvalsRequired: 4,
    readiness: 20,
    checklist: [
      {
        id: 'vr-14-1',
        title: 'Ticket data residency check',
        status: 'rejected',
        assignee: PEOPLE.marcus,
        score: 2,
        date: '2026-10-12',
        dateLabel: 'Reviewed',
        note: 'Customer data is replicated to a region outside our approved list.'
      },
      {
        id: 'vr-14-2',
        title: 'Agent access controls',
        status: 'pending',
        assignee: PEOPLE.ines,
        score: 0,
        date: '2026-10-23',
        dateLabel: 'Due'
      }
    ]
  },
  {
    id: 'vr-15',
    requestId: 'VR-7398',
    vendor: 'Thistle Design Collaboration',
    category: 'Design Tooling',
    owner: { ...PEOPLE.priya, role: 'Security Lead' },
    status: 'open',
    risk: 'low',
    approvalsGranted: 2,
    approvalsRequired: 3,
    readiness: 65,
    checklist: [
      {
        id: 'vr-15-1',
        title: 'Asset storage review',
        status: 'approved',
        assignee: PEOPLE.priya,
        score: 4,
        date: '2026-10-01',
        dateLabel: 'Reviewed'
      },
      {
        id: 'vr-15-2',
        title: 'Guest access policy',
        status: 'in-review',
        assignee: PEOPLE.hana,
        score: 3,
        date: '2026-10-18',
        dateLabel: 'Due',
        note: 'Confirming guest links expire after 7 days by default.'
      }
    ]
  },
  {
    id: 'vr-16',
    requestId: 'VR-7463',
    vendor: 'Copperline Data Warehouse',
    category: 'Infrastructure',
    owner: { ...PEOPLE.marcus, role: 'Platform Reviewer' },
    status: 'needs-approval',
    risk: 'critical',
    approvalsGranted: 1,
    approvalsRequired: 5,
    readiness: 18,
    checklist: [
      {
        id: 'vr-16-1',
        title: 'Data encryption in transit',
        status: 'approved',
        assignee: PEOPLE.marcus,
        score: 4,
        date: '2026-10-07',
        dateLabel: 'Reviewed'
      },
      {
        id: 'vr-16-2',
        title: 'Disaster recovery plan',
        status: 'in-review',
        assignee: PEOPLE.ines,
        score: 3,
        date: '2026-10-21',
        dateLabel: 'Due',
        note: 'RTO looks reasonable, still reviewing the failover runbook.'
      },
      {
        id: 'vr-16-3',
        title: 'Access revocation SLA',
        status: 'pending',
        assignee: PEOPLE.hana,
        score: 0,
        date: '2026-10-29',
        dateLabel: 'Due'
      }
    ]
  },
  {
    id: 'vr-17',
    requestId: 'VR-7372',
    vendor: 'Brightfield Payroll Services',
    category: 'HR Tech',
    owner: { ...PEOPLE.hana, role: 'IT Security' },
    status: 'done',
    risk: 'medium',
    approvalsGranted: 4,
    approvalsRequired: 4,
    readiness: 100,
    checklist: [
      {
        id: 'vr-17-1',
        title: 'Payroll data encryption review',
        status: 'approved',
        assignee: PEOPLE.hana,
        score: 5,
        date: '2026-09-22',
        dateLabel: 'Reviewed'
      },
      {
        id: 'vr-17-2',
        title: 'Tax compliance confirmation',
        status: 'approved',
        assignee: PEOPLE.derek,
        score: 5,
        date: '2026-09-23',
        dateLabel: 'Reviewed'
      }
    ]
  },
  {
    id: 'vr-18',
    requestId: 'VR-7409',
    vendor: 'Wrenfield Survey Platform',
    category: 'Marketing',
    owner: { ...PEOPLE.ines, role: 'Data Governance' },
    status: 'open',
    risk: 'low',
    approvalsGranted: 2,
    approvalsRequired: 3,
    readiness: 70,
    checklist: [
      {
        id: 'vr-18-1',
        title: 'Response data anonymization',
        status: 'approved',
        assignee: PEOPLE.ines,
        score: 4,
        date: '2026-10-04',
        dateLabel: 'Reviewed'
      },
      {
        id: 'vr-18-2',
        title: 'Third-party embed review',
        status: 'in-review',
        assignee: PEOPLE.marcus,
        score: 3,
        date: '2026-10-17',
        dateLabel: 'Due',
        note: 'Embedded widget pulls from a CDN outside our allowlist, confirming scope.'
      }
    ]
  },
  {
    id: 'vr-19',
    requestId: 'VR-7451',
    vendor: 'Oakmere Video Conferencing',
    category: 'Collaboration',
    owner: { ...PEOPLE.derek, role: 'Procurement' },
    status: 'blocked',
    risk: 'high',
    approvalsGranted: 0,
    approvalsRequired: 4,
    readiness: 10,
    checklist: [
      {
        id: 'vr-19-1',
        title: 'Recording storage review',
        status: 'rejected',
        assignee: PEOPLE.derek,
        score: 1,
        date: '2026-10-13',
        dateLabel: 'Reviewed',
        note: 'Recordings are stored indefinitely by default, needs a retention cap.'
      },
      {
        id: 'vr-19-2',
        title: 'End-to-end encryption confirmation',
        status: 'pending',
        assignee: PEOPLE.priya,
        score: 0,
        date: '2026-10-27',
        dateLabel: 'Due'
      },
      {
        id: 'vr-19-3',
        title: 'Guest waiting room policy',
        status: 'pending',
        assignee: PEOPLE.hana,
        score: 0,
        date: '2026-10-30',
        dateLabel: 'Due'
      }
    ]
  },
  {
    id: 'vr-20',
    requestId: 'VR-7416',
    vendor: 'Silverline Procurement Hub',
    category: 'Procurement',
    owner: { ...PEOPLE.priya, role: 'Security Lead' },
    status: 'needs-approval',
    risk: 'medium',
    approvalsGranted: 3,
    approvalsRequired: 4,
    readiness: 72,
    checklist: [
      {
        id: 'vr-20-1',
        title: 'Vendor onboarding workflow review',
        status: 'approved',
        assignee: PEOPLE.priya,
        score: 4,
        date: '2026-10-05',
        dateLabel: 'Reviewed'
      },
      {
        id: 'vr-20-2',
        title: 'Spend approval thresholds',
        status: 'in-review',
        assignee: PEOPLE.derek,
        score: 3,
        date: '2026-10-19',
        dateLabel: 'Due',
        note: 'Confirming multi-currency thresholds match finance policy.'
      }
    ]
  }
]

const DataTablePreview = () => {
  return (
    <div className='py-6 2xl:py-24'>
      <div className='mx-auto max-w-7xl max-xl:mx-6'>
        <Card className='mx-auto w-full py-0'>
          <VendorReviewDatatable data={vendorReviews} />
        </Card>
      </div>
    </div>
  )
}

export default DataTablePreview
