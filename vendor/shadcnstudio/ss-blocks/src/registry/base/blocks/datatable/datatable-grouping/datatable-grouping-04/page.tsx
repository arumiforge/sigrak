import { Card } from '@/components/ui/card'

import EditorialGrid, {
  type EditorialStory
} from '@/components/shadcn-studio/blocks/datatable-grouping-04/datatable-grouping-04'

const avatar = (id: number) => `https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-${id}.png`

const deskStories: EditorialStory[] = [
  {
    id: 'WL-2401',
    title: 'The Ferry After Midnight',
    slug: 'WL-2401',
    angle: 'A late route becomes the city workers line nobody sees.',
    byline: [
      { name: 'Nadia Park', avatar: avatar(74) },
      { name: 'Jon Bell', avatar: avatar(75) }
    ],
    filed: '2026-08-04',
    publish: '2026-08-21',
    stage: 'reporting',
    desk: 'metro',
    issue: 'issue-31',
    placement: 'Lead',
    assets: 9,
    notes: 18,
    checked: false,
    priority: 'high'
  },
  {
    id: 'WL-2402',
    title: 'Heat Maps for the Block',
    slug: 'WL-2402',
    angle: 'Neighborhood volunteers track shade, asphalt, and relief centers.',
    byline: [{ name: 'Mina Okafor', avatar: avatar(76) }],
    filed: '2026-08-02',
    publish: '2026-08-28',
    stage: 'editing',
    desk: 'climate',
    issue: 'issue-31',
    placement: 'Feature',
    assets: 12,
    notes: 27,
    checked: false,
    priority: 'high'
  },
  {
    id: 'WL-2403',
    title: 'A Choir in the Old Terminal',
    slug: 'WL-2403',
    angle: 'Commuters rehearse harmony where departures used to echo.',
    byline: [
      { name: 'Theo Ramirez', avatar: avatar(77) },
      { name: 'Leah Morris', avatar: avatar(78) }
    ],
    filed: '2026-08-06',
    publish: '2026-09-04',
    stage: 'reporting',
    desk: 'culture',
    issue: 'issue-32',
    placement: 'Brief',
    assets: 4,
    notes: 6,
    checked: true,
    priority: 'low'
  },
  {
    id: 'WL-2404',
    title: 'The Corner Store Index',
    slug: 'WL-2404',
    angle: 'Small grocers explain inflation through five weekly staples.',
    byline: [
      { name: 'Clara Singh', avatar: avatar(79) },
      { name: 'Rafi Cohen', avatar: avatar(80) }
    ],
    filed: '2026-07-29',
    publish: '2026-08-21',
    stage: 'editing',
    desk: 'business',
    issue: 'issue-31',
    placement: 'Feature',
    assets: 7,
    notes: 14,
    checked: true,
    priority: 'medium'
  },
  {
    id: 'WL-2405',
    title: 'When the River Changed Course',
    slug: 'WL-2405',
    angle: 'Old survey maps reveal why new flood plans feel familiar.',
    byline: [
      { name: 'Ivy Chen', avatar: avatar(81) },
      { name: 'Mina Okafor', avatar: avatar(76) },
      { name: 'Rosa Klein', avatar: avatar(82) }
    ],
    filed: '2026-08-01',
    publish: '2026-09-11',
    stage: 'editing',
    desk: 'climate',
    issue: 'issue-32',
    placement: 'Lead',
    assets: 15,
    notes: 32,
    checked: false,
    priority: 'high'
  },
  {
    id: 'WL-2406',
    title: 'Rent Day at the Maker Market',
    slug: 'WL-2406',
    angle: 'Independent sellers compare pop-up fees, foot traffic, and margins.',
    byline: [{ name: 'Rafi Cohen', avatar: avatar(80) }],
    filed: '2026-07-25',
    publish: '2026-08-28',
    stage: 'reporting',
    desk: 'business',
    issue: 'issue-31',
    placement: 'Brief',
    assets: 5,
    notes: 9,
    checked: true,
    priority: 'medium'
  },
  {
    id: 'WL-2407',
    title: 'The Archivist of Lost Menus',
    slug: 'WL-2407',
    angle: 'A librarian catalogs diners through specials, prices, and stains.',
    byline: [
      { name: 'Leah Morris', avatar: avatar(78) },
      { name: 'Theo Ramirez', avatar: avatar(77) }
    ],
    filed: '2026-08-07',
    publish: '2026-09-18',
    stage: 'pitching',
    desk: 'culture',
    issue: 'issue-33',
    placement: 'Sidebar',
    assets: 3,
    notes: 11,
    checked: false,
    priority: 'low'
  },
  {
    id: 'WL-2408',
    title: 'Who Owns the Alley Lights?',
    slug: 'WL-2408',
    angle: 'A maintenance dispute follows the thin line between public and private.',
    byline: [
      { name: 'Jon Bell', avatar: avatar(75) },
      { name: 'Nadia Park', avatar: avatar(74) },
      { name: 'Clara Singh', avatar: avatar(79) }
    ],
    filed: '2026-07-30',
    publish: '2026-08-21',
    stage: 'editing',
    desk: 'metro',
    issue: 'issue-31',
    placement: 'Lead',
    assets: 10,
    notes: 24,
    checked: false,
    priority: 'high'
  },
  {
    id: 'WL-2409',
    title: 'Workwear for a Warmer City',
    slug: 'WL-2409',
    angle: 'Uniform makers redesign fabric, breaks, and safety rules.',
    byline: [{ name: 'Rosa Klein', avatar: avatar(82) }],
    filed: '2026-08-03',
    publish: '2026-09-11',
    stage: 'editing',
    desk: 'business',
    issue: 'issue-32',
    placement: 'Feature',
    assets: 8,
    notes: 17,
    checked: true,
    priority: 'medium'
  },
  {
    id: 'WL-2410',
    title: 'Soundcheck at the Planetarium',
    slug: 'WL-2410',
    angle: 'Experimental musicians tune a dome for stars and synths.',
    byline: [
      { name: 'Theo Ramirez', avatar: avatar(77) },
      { name: 'Ivy Chen', avatar: avatar(81) }
    ],
    filed: '2026-08-05',
    publish: '2026-09-18',
    stage: 'reporting',
    desk: 'culture',
    issue: 'issue-33',
    placement: 'Feature',
    assets: 6,
    notes: 8,
    checked: true,
    priority: 'medium'
  },
  {
    id: 'WL-2411',
    title: 'Rain Gardens on Ninth',
    slug: 'WL-2411',
    angle: 'A block-by-block project turns stormwater into front-yard politics.',
    byline: [
      { name: 'Mina Okafor', avatar: avatar(76) },
      { name: 'Ivy Chen', avatar: avatar(81) }
    ],
    filed: '2026-08-09',
    publish: '2026-09-25',
    stage: 'pitching',
    desk: 'climate',
    issue: 'issue-33',
    placement: 'Brief',
    assets: 2,
    notes: 5,
    checked: false,
    priority: 'low'
  },
  {
    id: 'WL-2412',
    title: 'Bus Stop Bench Trial',
    slug: 'WL-2412',
    angle: 'The city tests shade, seating, and ad revenue on one corridor.',
    byline: [
      { name: 'Nadia Park', avatar: avatar(74) },
      { name: 'Clara Singh', avatar: avatar(79) }
    ],
    filed: '2026-08-08',
    publish: '2026-09-04',
    stage: 'reporting',
    desk: 'metro',
    issue: 'issue-32',
    placement: 'Sidebar',
    assets: 11,
    notes: 13,
    checked: false,
    priority: 'medium'
  },
  {
    id: 'WL-2413',
    title: 'The New Night School',
    slug: 'WL-2413',
    angle: 'Adults return for welding, bookkeeping, and one more chance.',
    byline: [
      { name: 'Leah Morris', avatar: avatar(78) },
      { name: 'Rafi Cohen', avatar: avatar(80) }
    ],
    filed: '2026-08-10',
    publish: '2026-09-25',
    stage: 'pitching',
    desk: 'metro',
    issue: 'issue-33',
    placement: 'Brief',
    assets: 1,
    notes: 7,
    checked: true,
    priority: 'low'
  },
  {
    id: 'WL-2414',
    title: 'Warehouse Windows at Dawn',
    slug: 'WL-2414',
    angle: 'Artists rent old logistics space and redraw the river district.',
    byline: [
      { name: 'Leah Morris', avatar: avatar(78) },
      { name: 'Ivy Chen', avatar: avatar(81) }
    ],
    filed: '2026-08-11',
    publish: '2026-09-18',
    stage: 'editing',
    desk: 'culture',
    issue: 'issue-33',
    placement: 'Sidebar',
    assets: 7,
    notes: 10,
    checked: false,
    priority: 'medium'
  },
  {
    id: 'WL-2415',
    title: 'The Microloan Morning Shift',
    slug: 'WL-2415',
    angle: 'A lending circle opens before work and closes before school pickup.',
    byline: [{ name: 'Clara Singh', avatar: avatar(79) }],
    filed: '2026-08-12',
    publish: '2026-08-28',
    stage: 'reporting',
    desk: 'business',
    issue: 'issue-31',
    placement: 'Brief',
    assets: 4,
    notes: 12,
    checked: true,
    priority: 'medium'
  },
  {
    id: 'WL-2416',
    title: 'Cooling Centers After Dark',
    slug: 'WL-2416',
    angle: 'Libraries and gyms test overnight hours during the longest heat wave.',
    byline: [
      { name: 'Mina Okafor', avatar: avatar(76) },
      { name: 'Nadia Park', avatar: avatar(74) }
    ],
    filed: '2026-08-13',
    publish: '2026-09-04',
    stage: 'editing',
    desk: 'climate',
    issue: 'issue-32',
    placement: 'Feature',
    assets: 13,
    notes: 28,
    checked: false,
    priority: 'high'
  },
  {
    id: 'WL-2417',
    title: 'Parking Lot Orchard',
    slug: 'WL-2417',
    angle: 'A grocery chain trades unused asphalt for citrus trees and weekend classes.',
    byline: [
      { name: 'Rosa Klein', avatar: avatar(82) },
      { name: 'Mina Okafor', avatar: avatar(76) }
    ],
    filed: '2026-08-14',
    publish: '2026-09-25',
    stage: 'reporting',
    desk: 'climate',
    issue: 'issue-33',
    placement: 'Brief',
    assets: 6,
    notes: 9,
    checked: true,
    priority: 'low'
  },
  {
    id: 'WL-2418',
    title: 'The Last Repair Counter',
    slug: 'WL-2418',
    angle: 'A family electronics shop survives by fixing what warranties ignore.',
    byline: [
      { name: 'Rafi Cohen', avatar: avatar(80) },
      { name: 'Jon Bell', avatar: avatar(75) }
    ],
    filed: '2026-08-15',
    publish: '2026-08-21',
    stage: 'editing',
    desk: 'business',
    issue: 'issue-31',
    placement: 'Lead',
    assets: 9,
    notes: 16,
    checked: false,
    priority: 'high'
  },
  {
    id: 'WL-2419',
    title: 'Stagehands on Strike Time',
    slug: 'WL-2419',
    angle: 'Backstage crews explain the invisible math behind delayed curtain calls.',
    byline: [{ name: 'Theo Ramirez', avatar: avatar(77) }],
    filed: '2026-08-16',
    publish: '2026-09-25',
    stage: 'pitching',
    desk: 'culture',
    issue: 'issue-33',
    placement: 'Feature',
    assets: 2,
    notes: 8,
    checked: false,
    priority: 'low'
  },
  {
    id: 'WL-2420',
    title: 'Crosswalks for the School Rush',
    slug: 'WL-2420',
    angle: 'Parents, planners, and drivers redraw five dangerous morning minutes.',
    byline: [
      { name: 'Nadia Park', avatar: avatar(74) },
      { name: 'Jon Bell', avatar: avatar(75) }
    ],
    filed: '2026-08-17',
    publish: '2026-09-04',
    stage: 'editing',
    desk: 'metro',
    issue: 'issue-32',
    placement: 'Sidebar',
    assets: 10,
    notes: 21,
    checked: false,
    priority: 'high'
  },
  {
    id: 'WL-2421',
    title: 'A Tiny Museum for Big Machines',
    slug: 'WL-2421',
    angle: 'Transit mechanics preserve obsolete tools beside the new electric fleet.',
    byline: [
      { name: 'Leah Morris', avatar: avatar(78) },
      { name: 'Clara Singh', avatar: avatar(79) }
    ],
    filed: '2026-08-18',
    publish: '2026-09-11',
    stage: 'reporting',
    desk: 'metro',
    issue: 'issue-32',
    placement: 'Brief',
    assets: 5,
    notes: 7,
    checked: true,
    priority: 'medium'
  },
  {
    id: 'WL-2422',
    title: 'Poets in the Boiler Room',
    slug: 'WL-2422',
    angle: 'A reading series moves below street level for better acoustics and cheaper rent.',
    byline: [
      { name: 'Theo Ramirez', avatar: avatar(77) },
      { name: 'Rosa Klein', avatar: avatar(82) }
    ],
    filed: '2026-08-19',
    publish: '2026-09-18',
    stage: 'reporting',
    desk: 'culture',
    issue: 'issue-33',
    placement: 'Sidebar',
    assets: 3,
    notes: 6,
    checked: true,
    priority: 'low'
  }
]

const EditorialGridPreview = () => {
  return (
    <div className='py-6 2xl:py-24'>
      <div className='mx-auto max-w-7xl max-xl:mx-6 max-sm:mx-4'>
        <Card className='mx-auto w-full py-0'>
          <EditorialGrid data={deskStories} />
        </Card>
      </div>
    </div>
  )
}

export default EditorialGridPreview
