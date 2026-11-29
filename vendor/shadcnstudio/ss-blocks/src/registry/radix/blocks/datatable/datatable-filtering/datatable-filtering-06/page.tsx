import { Card } from '@/components/ui/card'

import ExceptionReviewDatatable, {
  type ExceptionItem
} from '@/components/shadcn-studio/blocks/datatable-filtering-06/datatable-filtering-06'

const exceptionData: ExceptionItem[] = [
  {
    id: 'EX-1001',
    control: 'Privileged access recertification',
    program: 'Identity',
    region: 'US',
    owner: 'Security',
    severity: 'High',
    exposure: 82,
    evidence: 74,
    due: '2026-11-04',
    status: 'In review'
  },
  {
    id: 'EX-1002',
    control: 'Payment replay protection',
    program: 'Payments',
    region: 'EU',
    owner: 'Compliance',
    severity: 'Critical',
    exposure: 91,
    evidence: 52,
    due: '2026-10-28',
    status: 'Needs evidence'
  },
  {
    id: 'EX-1003',
    control: 'Data retention purge proof',
    program: 'Data Platform',
    region: 'APAC',
    owner: 'Data Team',
    severity: 'Medium',
    exposure: 64,
    evidence: 88,
    due: '2026-12-12',
    status: 'Approved'
  },
  {
    id: 'EX-1004',
    control: 'Vendor webhook signature audit',
    program: 'Marketplace',
    region: 'US',
    owner: 'Product',
    severity: 'High',
    exposure: 78,
    evidence: 61,
    due: '2026-11-18',
    status: 'In review'
  },
  {
    id: 'EX-1005',
    control: 'Edge cache encryption exception',
    program: 'Edge Network',
    region: 'LATAM',
    owner: 'Platform Ops',
    severity: 'Medium',
    exposure: 57,
    evidence: 69,
    due: '2026-11-02',
    status: 'Needs evidence'
  },
  {
    id: 'EX-1006',
    control: 'Service account key rotation',
    program: 'Identity',
    region: 'EU',
    owner: 'Security',
    severity: 'Critical',
    exposure: 94,
    evidence: 43,
    due: '2026-10-21',
    status: 'Expired'
  },
  {
    id: 'EX-1007',
    control: 'Settlement file checksum review',
    program: 'Payments',
    region: 'APAC',
    owner: 'Compliance',
    severity: 'Medium',
    exposure: 62,
    evidence: 80,
    due: '2026-12-05',
    status: 'Approved'
  },
  {
    id: 'EX-1008',
    control: 'Lakehouse masking coverage',
    program: 'Data Platform',
    region: 'US',
    owner: 'Data Team',
    severity: 'High',
    exposure: 84,
    evidence: 58,
    due: '2026-11-25',
    status: 'In review'
  },
  {
    id: 'EX-1009',
    control: 'Seller onboarding KYC bypass',
    program: 'Marketplace',
    region: 'EU',
    owner: 'Product',
    severity: 'Critical',
    exposure: 89,
    evidence: 49,
    due: '2026-10-30',
    status: 'Needs evidence'
  },
  {
    id: 'EX-1010',
    control: 'Origin allowlist drift',
    program: 'Edge Network',
    region: 'APAC',
    owner: 'Platform Ops',
    severity: 'Low',
    exposure: 36,
    evidence: 92,
    due: '2026-12-20',
    status: 'Approved'
  },
  {
    id: 'EX-1011',
    control: 'Admin session timeout variance',
    program: 'Identity',
    region: 'LATAM',
    owner: 'Security',
    severity: 'Medium',
    exposure: 59,
    evidence: 66,
    due: '2026-11-14',
    status: 'In review'
  },
  {
    id: 'EX-1012',
    control: 'Chargeback evidence retention',
    program: 'Payments',
    region: 'US',
    owner: 'Compliance',
    severity: 'Low',
    exposure: 42,
    evidence: 95,
    due: '2027-01-09',
    status: 'Approved'
  },
  {
    id: 'EX-1013',
    control: 'PII export approval trail',
    program: 'Data Platform',
    region: 'EU',
    owner: 'Data Team',
    severity: 'High',
    exposure: 81,
    evidence: 57,
    due: '2026-11-07',
    status: 'Needs evidence'
  },
  {
    id: 'EX-1014',
    control: 'Marketplace refund override',
    program: 'Marketplace',
    region: 'LATAM',
    owner: 'Product',
    severity: 'Medium',
    exposure: 68,
    evidence: 72,
    due: '2026-12-01',
    status: 'In review'
  },
  {
    id: 'EX-1015',
    control: 'WAF managed rule exception',
    program: 'Edge Network',
    region: 'US',
    owner: 'Platform Ops',
    severity: 'High',
    exposure: 76,
    evidence: 64,
    due: '2026-11-16',
    status: 'In review'
  },
  {
    id: 'EX-1016',
    control: 'SSO fallback access policy',
    program: 'Identity',
    region: 'APAC',
    owner: 'Security',
    severity: 'Low',
    exposure: 34,
    evidence: 90,
    due: '2027-01-18',
    status: 'Approved'
  },
  {
    id: 'EX-1017',
    control: 'Payment token vault migration',
    program: 'Payments',
    region: 'LATAM',
    owner: 'Platform Ops',
    severity: 'High',
    exposure: 86,
    evidence: 55,
    due: '2026-10-26',
    status: 'Expired'
  },
  {
    id: 'EX-1018',
    control: 'Cross-border analytics sandbox',
    program: 'Data Platform',
    region: 'EU',
    owner: 'Compliance',
    severity: 'Medium',
    exposure: 63,
    evidence: 77,
    due: '2026-12-08',
    status: 'In review'
  }
]

const DataTablePreview = () => {
  return (
    <div className='py-6 2xl:py-24'>
      <div className='mx-auto max-w-7xl max-xl:mx-6'>
        <Card className='mx-auto w-full border-0 bg-transparent p-0 shadow-none'>
          <ExceptionReviewDatatable data={exceptionData} />
        </Card>
      </div>
    </div>
  )
}

export default DataTablePreview
