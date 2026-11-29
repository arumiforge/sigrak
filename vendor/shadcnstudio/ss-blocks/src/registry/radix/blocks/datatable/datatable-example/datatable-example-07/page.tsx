import { Card } from '@/components/ui/card'

import ReleaseReadinessDatatable, {
  type DailyReadiness,
  type SquadReadiness
} from '@/components/shadcn-studio/blocks/datatable-example-07/datatable-example-07'

const day = (
  score: DailyReadiness['score'],
  label: DailyReadiness['label'],
  status: DailyReadiness['status'],
  note: string
): DailyReadiness => ({ score, label, status, note })

const squadData: SquadReadiness[] = [
  {
    id: 'squad-01',
    squad: 'Atlas Mobile',
    owner: 'Mira Kapoor',
    track: 'Mobile',
    phase: 'QA',
    risk: 'Medium',
    days: {
      mon: day(68, 'QA', 'Needs review', 'Regression pass waiting on checkout edge cases'),
      tue: day(74, 'Build', 'On track', 'Payment sheet fixes merged into release branch'),
      wed: day(72, 'QA', 'Needs review', 'Device matrix still missing two Android versions'),
      thu: day(81, 'Review', 'On track', 'Release notes and screenshots approved'),
      fri: day(87, 'Launch', 'On track', 'Staged rollout prepared for 20 percent'),
      sat: day(null, 'Offline', 'No activity', 'No weekend validation scheduled'),
      sun: day(null, 'Offline', 'No activity', 'No weekend validation scheduled')
    }
  },
  {
    id: 'squad-02',
    squad: 'Beacon Platform',
    owner: 'Theo Mendes',
    track: 'Platform',
    phase: 'Build',
    risk: 'Low',
    days: {
      mon: day(82, 'Build', 'On track', 'Feature flags wired for beta tenants'),
      tue: day(84, 'Build', 'On track', 'Queue worker load tests are stable'),
      wed: day(88, 'Review', 'On track', 'API contract review completed'),
      thu: day(86, 'Docs', 'On track', 'Migration guide drafted for support'),
      fri: day(90, 'QA', 'On track', 'Smoke checks passed in staging'),
      sat: day(null, 'Offline', 'No activity', 'No weekend validation scheduled'),
      sun: day(null, 'Offline', 'No activity', 'No weekend validation scheduled')
    }
  },
  {
    id: 'squad-03',
    squad: 'Pulse Growth',
    owner: 'Nadia Chen',
    track: 'Growth',
    phase: 'Launch',
    risk: 'High',
    days: {
      mon: day(55, 'Design', 'Needs review', 'Experiment copy needs legal approval'),
      tue: day(61, 'Build', 'Needs review', 'Variant routing added behind a flag'),
      wed: day(58, 'QA', 'Needs review', 'Analytics events need naming cleanup'),
      thu: day(49, 'Review', 'Blocked', 'Consent modal dependency missed freeze'),
      fri: day(53, 'Launch', 'Blocked', 'Launch plan moved to limited audience'),
      sat: day(null, 'Offline', 'No activity', 'No weekend validation scheduled'),
      sun: day(null, 'Offline', 'No activity', 'No weekend validation scheduled')
    }
  },
  {
    id: 'squad-04',
    squad: 'Northstar Data',
    owner: 'Samir Bell',
    track: 'Data',
    phase: 'QA',
    risk: 'Medium',
    days: {
      mon: day(70, 'Build', 'On track', 'Warehouse sync backfill completed'),
      tue: day(66, 'QA', 'Needs review', 'Metric parity has three open diffs'),
      wed: day(73, 'QA', 'On track', 'Dashboard snapshots verified'),
      thu: day(69, 'Docs', 'Needs review', 'Glossary updates awaiting analytics review'),
      fri: day(76, 'Launch', 'On track', 'Rollout checklist handed to operations'),
      sat: day(null, 'Offline', 'No activity', 'No weekend validation scheduled'),
      sun: day(null, 'Offline', 'No activity', 'No weekend validation scheduled')
    }
  },
  {
    id: 'squad-05',
    squad: 'Harbor Core',
    owner: 'Iris Grant',
    track: 'Platform',
    phase: 'Discovery',
    risk: 'Low',
    days: {
      mon: day(43, 'Design', 'Needs review', 'Service ownership map is being refined'),
      tue: day(48, 'Design', 'Needs review', 'Prototype reviewed with support leads'),
      wed: day(57, 'Build', 'On track', 'Initial adapter scaffolding landed'),
      thu: day(62, 'Review', 'On track', 'Architecture notes approved'),
      fri: day(65, 'Docs', 'On track', 'Decision record published'),
      sat: day(null, 'Offline', 'No activity', 'No weekend validation scheduled'),
      sun: day(null, 'Offline', 'No activity', 'No weekend validation scheduled')
    }
  },
  {
    id: 'squad-06',
    squad: 'Orbit Mobile',
    owner: 'Felix Rowe',
    track: 'Mobile',
    phase: 'Build',
    risk: 'High',
    days: {
      mon: day(59, 'Build', 'Needs review', 'Offline cache behavior changed after review'),
      tue: day(54, 'Build', 'Blocked', 'Sync conflict patch needs backend support'),
      wed: day(63, 'QA', 'Needs review', 'Tablet layout audit caught clipping'),
      thu: day(67, 'Build', 'Needs review', 'Retry flow is ready for design pass'),
      fri: day(71, 'Review', 'On track', 'Release branch cut with known follow-ups'),
      sat: day(null, 'Offline', 'No activity', 'No weekend validation scheduled'),
      sun: day(null, 'Offline', 'No activity', 'No weekend validation scheduled')
    }
  },
  {
    id: 'squad-07',
    squad: 'Lumen Growth',
    owner: 'Avery Singh',
    track: 'Growth',
    phase: 'QA',
    risk: 'Low',
    days: {
      mon: day(77, 'QA', 'On track', 'Invite funnel checks are passing'),
      tue: day(80, 'Docs', 'On track', 'Lifecycle messaging brief completed'),
      wed: day(83, 'Review', 'On track', 'Stakeholder readout approved'),
      thu: day(85, 'QA', 'On track', 'Localization pass finished'),
      fri: day(89, 'Launch', 'On track', 'Campaign launch queued for Monday'),
      sat: day(null, 'Offline', 'No activity', 'No weekend validation scheduled'),
      sun: day(null, 'Offline', 'No activity', 'No weekend validation scheduled')
    }
  },
  {
    id: 'squad-08',
    squad: 'Quartz Data',
    owner: 'Lena Ortiz',
    track: 'Data',
    phase: 'Build',
    risk: 'Medium',
    days: {
      mon: day(64, 'Build', 'Needs review', 'Connector retries need observability tags'),
      tue: day(69, 'Build', 'On track', 'Schema drift guard shipped to staging'),
      wed: day(71, 'QA', 'On track', 'Alert thresholds tuned for noisy tenants'),
      thu: day(74, 'Docs', 'On track', 'Runbook draft shared with on-call'),
      fri: day(70, 'Review', 'Needs review', 'SLO review moved to next sync'),
      sat: day(null, 'Offline', 'No activity', 'No weekend validation scheduled'),
      sun: day(null, 'Offline', 'No activity', 'No weekend validation scheduled')
    }
  },
  {
    id: 'squad-09',
    squad: 'Summit Platform',
    owner: 'Jon Bellamy',
    track: 'Platform',
    phase: 'Launch',
    risk: 'Low',
    days: {
      mon: day(86, 'Review', 'On track', 'Security checklist accepted'),
      tue: day(87, 'QA', 'On track', 'Canary deploy completed without alerts'),
      wed: day(91, 'Launch', 'On track', 'Release announcement scheduled'),
      thu: day(93, 'Launch', 'On track', 'Enterprise tenant migration verified'),
      fri: day(94, 'Docs', 'On track', 'Post-launch notes filed'),
      sat: day(null, 'Offline', 'No activity', 'No weekend validation scheduled'),
      sun: day(null, 'Offline', 'No activity', 'No weekend validation scheduled')
    }
  },
  {
    id: 'squad-10',
    squad: 'Cascade Mobile',
    owner: 'Priya Nair',
    track: 'Mobile',
    phase: 'Discovery',
    risk: 'Medium',
    days: {
      mon: day(46, 'Design', 'Needs review', 'Onboarding flow wireframes under review'),
      tue: day(51, 'Design', 'Needs review', 'Usability notes incorporated from research'),
      wed: day(55, 'Build', 'Needs review', 'Spike for biometric login started'),
      thu: day(60, 'Build', 'On track', 'Feature branch created for push settings'),
      fri: day(64, 'Review', 'On track', 'Design review scheduled for next sprint'),
      sat: day(null, 'Offline', 'No activity', 'No weekend validation scheduled'),
      sun: day(null, 'Offline', 'No activity', 'No weekend validation scheduled')
    }
  },
  {
    id: 'squad-11',
    squad: 'Ironwood Growth',
    owner: 'Marcus Yi',
    track: 'Growth',
    phase: 'Build',
    risk: 'Low',
    days: {
      mon: day(75, 'Build', 'On track', 'Referral program backend scaffolded'),
      tue: day(78, 'Build', 'On track', 'Reward ledger tested against staging'),
      wed: day(80, 'QA', 'On track', 'Fraud checks validated with sample data'),
      thu: day(83, 'Docs', 'On track', 'Support macros drafted for launch'),
      fri: day(85, 'Review', 'On track', 'Growth lead signed off on scope'),
      sat: day(null, 'Offline', 'No activity', 'No weekend validation scheduled'),
      sun: day(null, 'Offline', 'No activity', 'No weekend validation scheduled')
    }
  },
  {
    id: 'squad-12',
    squad: 'Vantage Data',
    owner: 'Elena Brooks',
    track: 'Data',
    phase: 'Launch',
    risk: 'Medium',
    days: {
      mon: day(79, 'QA', 'On track', 'Pipeline backfill validated end to end'),
      tue: day(81, 'Review', 'On track', 'Data contract signed off by consumers'),
      wed: day(77, 'QA', 'Needs review', 'Late-arriving events still being traced'),
      thu: day(84, 'Launch', 'On track', 'Rollout plan approved for production'),
      fri: day(88, 'Launch', 'On track', 'Dashboards cut over to new source'),
      sat: day(null, 'Offline', 'No activity', 'No weekend validation scheduled'),
      sun: day(null, 'Offline', 'No activity', 'No weekend validation scheduled')
    }
  },
  {
    id: 'squad-13',
    squad: 'Granite Platform',
    owner: 'Oscar Lindqvist',
    track: 'Platform',
    phase: 'QA',
    risk: 'High',
    days: {
      mon: day(52, 'Build', 'Blocked', 'Dependency upgrade broke auth middleware'),
      tue: day(49, 'Build', 'Blocked', 'Hotfix reverted pending root cause'),
      wed: day(58, 'QA', 'Needs review', 'Regression suite rerun after revert'),
      thu: day(63, 'QA', 'Needs review', 'Two flaky tests still under investigation'),
      fri: day(67, 'Review', 'Needs review', 'Incident retro scheduled for Monday'),
      sat: day(null, 'Offline', 'No activity', 'No weekend validation scheduled'),
      sun: day(null, 'Offline', 'No activity', 'No weekend validation scheduled')
    }
  },
  {
    id: 'squad-14',
    squad: 'Meridian Growth',
    owner: 'Sofia Alvarez',
    track: 'Growth',
    phase: 'Discovery',
    risk: 'Low',
    days: {
      mon: day(58, 'Design', 'Needs review', 'Pricing page concepts shared for feedback'),
      tue: day(62, 'Design', 'Needs review', 'A/B test plan drafted with analytics'),
      wed: day(66, 'Build', 'On track', 'Experiment flag added behind config'),
      thu: day(69, 'Docs', 'On track', 'Rollout brief circulated to stakeholders'),
      fri: day(72, 'Review', 'On track', 'Experiment approved for limited launch'),
      sat: day(null, 'Offline', 'No activity', 'No weekend validation scheduled'),
      sun: day(null, 'Offline', 'No activity', 'No weekend validation scheduled')
    }
  },
  {
    id: 'squad-15',
    squad: 'Halcyon Mobile',
    owner: 'Noah Fischer',
    track: 'Mobile',
    phase: 'Launch',
    risk: 'Medium',
    days: {
      mon: day(80, 'QA', 'On track', 'Crash-free rate above target in staging'),
      tue: day(83, 'Review', 'On track', 'Store listing assets approved'),
      wed: day(85, 'Launch', 'On track', 'Phased rollout started at 10 percent'),
      thu: day(79, 'Launch', 'Needs review', 'Crash spike reported on one device model'),
      fri: day(84, 'Launch', 'On track', 'Rollout resumed after patch verified'),
      sat: day(null, 'Offline', 'No activity', 'No weekend validation scheduled'),
      sun: day(null, 'Offline', 'No activity', 'No weekend validation scheduled')
    }
  }
]

const DataTablePreview = () => {
  return (
    <div className='py-6 2xl:py-24'>
      <div className='mx-auto max-w-7xl max-xl:mx-6'>
        <Card className='mx-auto w-full border-0 bg-transparent p-0 shadow-none'>
          <ReleaseReadinessDatatable data={squadData} />
        </Card>
      </div>
    </div>
  )
}

export default DataTablePreview
