import { Card } from '@/components/ui/card'

import FieldOperationsTable, {
  type FieldWorkOrder
} from '@/components/shadcn-studio/blocks/datatable-grouping-05/datatable-grouping-05'

const avatar = (id: number) => `https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-${id}.png`

const fieldWorkOrders: FieldWorkOrder[] = [
  {
    id: 'VIS-7401',
    site: 'Marina Pump Station',
    siteCode: 'MP',
    siteAvatar: avatar(74),
    lane: 'triage',
    workOrder: 'Confirm valve room access before crew dispatch',
    owner: { name: 'Nadia Park', avatar: avatar(88) },
    checklistDone: 3,
    checklistTotal: 8,
    region: 'Harbor',
    risk: 'watch'
  },
  {
    id: 'VIS-7402',
    site: 'Canyon Relay Hut',
    siteCode: 'CR',
    siteAvatar: avatar(75),
    lane: 'triage',
    workOrder: 'Review signal-loss notes and prep replacement modem',
    owner: { name: 'Theo Ramirez', avatar: avatar(89) },
    checklistDone: 4,
    checklistTotal: 8,
    region: 'North Ridge',
    risk: 'clear'
  },
  {
    id: 'VIS-7403',
    site: 'Willow Clinic Annex',
    siteCode: 'WA',
    siteAvatar: avatar(76),
    lane: 'triage',
    workOrder: 'Validate floor-plan changes for sensor placement',
    owner: { name: 'Mina Okafor', avatar: avatar(90) },
    checklistDone: 2,
    checklistTotal: 7,
    region: 'East Loop',
    risk: 'watch'
  },
  {
    id: 'VIS-7404',
    site: 'Beacon Cold Storage',
    siteCode: 'BC',
    siteAvatar: avatar(77),
    lane: 'scheduled',
    workOrder: 'Install two dock-door readers and test badge handoff',
    owner: { name: 'Leah Morris', avatar: avatar(91) },
    checklistDone: 5,
    checklistTotal: 9,
    region: 'West Yard',
    risk: 'clear'
  },
  {
    id: 'VIS-7405',
    site: 'Orchard Library',
    siteCode: 'OL',
    siteAvatar: avatar(78),
    lane: 'scheduled',
    workOrder: 'Replace lobby kiosk mount and capture post-install photos',
    owner: { name: 'Rafi Cohen', avatar: avatar(92) },
    checklistDone: 6,
    checklistTotal: 9,
    region: 'Central',
    risk: 'clear'
  },
  {
    id: 'VIS-7406',
    site: 'Foundry Training Lab',
    siteCode: 'FT',
    siteAvatar: avatar(79),
    lane: 'scheduled',
    workOrder: 'Walk safety signage and confirm emergency-light labels',
    owner: { name: 'Clara Singh', avatar: avatar(93) },
    checklistDone: 5,
    checklistTotal: 8,
    region: 'Mill District',
    risk: 'watch'
  },
  {
    id: 'VIS-7407',
    site: 'Southgate Depot',
    siteCode: 'SD',
    siteAvatar: avatar(80),
    lane: 'scheduled',
    workOrder: 'Audit vehicle gate loop and scan controller serials',
    owner: { name: 'Omar Grant', avatar: avatar(74) },
    checklistDone: 4,
    checklistTotal: 8,
    region: 'Southgate',
    risk: 'blocked'
  },
  {
    id: 'VIS-7408',
    site: 'Hemlock Apartments',
    siteCode: 'HA',
    siteAvatar: avatar(81),
    lane: 'fieldwork',
    workOrder: 'Trace riser cabinet labels and reconcile unit roster',
    owner: { name: 'Rosa Klein', avatar: avatar(75) },
    checklistDone: 7,
    checklistTotal: 10,
    region: 'Northwest',
    risk: 'watch'
  },
  {
    id: 'VIS-7409',
    site: 'Lakeside Workshop',
    siteCode: 'LW',
    siteAvatar: avatar(82),
    lane: 'fieldwork',
    workOrder: 'Swap panel battery and run backup-power drain test',
    owner: { name: 'Sam Rivera', avatar: avatar(76) },
    checklistDone: 8,
    checklistTotal: 10,
    region: 'Lakeside',
    risk: 'clear'
  },
  {
    id: 'VIS-7410',
    site: 'Market Street Hub',
    siteCode: 'MS',
    siteAvatar: avatar(83),
    lane: 'fieldwork',
    workOrder: 'Check camera angle drift after awning repair',
    owner: { name: 'Iris Chen', avatar: avatar(77) },
    checklistDone: 6,
    checklistTotal: 9,
    region: 'Downtown',
    risk: 'clear'
  },
  {
    id: 'VIS-7411',
    site: 'Redwood Water Yard',
    siteCode: 'RY',
    siteAvatar: avatar(84),
    lane: 'fieldwork',
    workOrder: 'Document enclosure corrosion and request conduit quote',
    owner: { name: 'Pia Klein', avatar: avatar(78) },
    checklistDone: 5,
    checklistTotal: 9,
    region: 'Redwood',
    risk: 'blocked'
  },
  {
    id: 'VIS-7412',
    site: 'Juniper Rec Center',
    siteCode: 'JR',
    siteAvatar: avatar(85),
    lane: 'closed',
    workOrder: 'Verify desk reader cutover with front-office staff',
    owner: { name: 'Avery Stone', avatar: avatar(79) },
    checklistDone: 9,
    checklistTotal: 9,
    region: 'Central',
    risk: 'clear'
  },
  {
    id: 'VIS-7413',
    site: 'Prairie Transit Office',
    siteCode: 'PT',
    siteAvatar: avatar(86),
    lane: 'closed',
    workOrder: 'Finish turnstile acceptance sheet and upload readings',
    owner: { name: 'Ken Ito', avatar: avatar(80) },
    checklistDone: 8,
    checklistTotal: 8,
    region: 'Prairie',
    risk: 'clear'
  },
  {
    id: 'VIS-7414',
    site: 'Maple Service Garage',
    siteCode: 'MG',
    siteAvatar: avatar(87),
    lane: 'closed',
    workOrder: 'Confirm lift-bay keypad labels with maintenance lead',
    owner: { name: 'June Wells', avatar: avatar(81) },
    checklistDone: 7,
    checklistTotal: 7,
    region: 'South Yard',
    risk: 'clear'
  }
]

const FieldOperationsPreview = () => {
  return (
    <div className='py-6 2xl:py-24'>
      <div className='mx-auto max-w-7xl max-xl:mx-6'>
        <Card className='mx-auto w-full py-0'>
          <FieldOperationsTable data={fieldWorkOrders} />
        </Card>
      </div>
    </div>
  )
}

export default FieldOperationsPreview
