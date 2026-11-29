import { Card } from '@/components/ui/card'

import ReleaseQueue, {
  type Item
} from '@/components/shadcn-studio/blocks/datatable-drag-and-drop-01/datatable-drag-and-drop-01'

const releaseData: Item[] = [
  {
    id: 'REL-301',
    title: 'Offline draft sync',
    kind: 'feature',
    owner: 'Priya Shah',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-74.png',
    team: 'Sync',
    cycle: 'Release 4.3',
    due: '2026-10-14',
    status: 'building',
    effort: 8
  },
  {
    id: 'REL-302',
    title: 'Crash on rotate in camera',
    kind: 'bug',
    owner: 'Marco Lidl',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-75.png',
    team: 'Core',
    cycle: 'Release 4.3',
    due: '2026-10-09',
    status: 'qa',
    effort: 3
  },
  {
    id: 'REL-303',
    title: 'Biometric unlock fallback',
    kind: 'feature',
    owner: 'Ana Ferreira',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-76.png',
    team: 'Identity',
    cycle: 'Release 4.3',
    due: '2026-10-12',
    status: 'queued',
    effort: 5
  },
  {
    id: 'REL-304',
    title: 'Image cache eviction policy',
    kind: 'chore',
    owner: 'Kenji Mori',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-77.png',
    team: 'Platform',
    cycle: 'Release 4.4',
    due: '2026-10-19',
    status: 'blocked',
    effort: 5
  },
  {
    id: 'REL-305',
    title: 'Push quiet hours',
    kind: 'feature',
    owner: 'Sofia Ruiz',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-78.png',
    team: 'Engagement',
    cycle: 'Release 4.4',
    due: '2026-10-21',
    status: 'queued',
    effort: 13
  },
  {
    id: 'REL-306',
    title: 'Cold start profiling',
    kind: 'spike',
    owner: 'Owen Blake',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-79.png',
    team: 'Performance',
    cycle: 'Discovery',
    due: '2026-10-16',
    status: 'queued',
    effort: 2
  },
  {
    id: 'REL-307',
    title: 'Dark mode contrast audit',
    kind: 'bug',
    owner: 'Yuki Tanaka',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-80.png',
    team: 'Design Systems',
    cycle: 'Release 4.3',
    due: '2026-10-11',
    status: 'shipped',
    effort: 3
  },
  {
    id: 'REL-308',
    title: 'Deep link attribution',
    kind: 'feature',
    owner: 'Dev Raman',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-81.png',
    team: 'Growth',
    cycle: 'Release 4.4',
    due: '2026-10-24',
    status: 'queued',
    effort: 8
  },
  {
    id: 'REL-309',
    title: 'Offline map tiles',
    kind: 'feature',
    owner: 'Lena Hoffman',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-82.png',
    team: 'Maps',
    cycle: 'Release 4.4',
    due: '2026-10-26',
    status: 'queued',
    effort: 5
  },
  {
    id: 'REL-310',
    title: 'Login rate limit tuning',
    kind: 'chore',
    owner: 'Jonas Berg',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-83.png',
    team: 'Identity',
    cycle: 'Release 4.3',
    due: '2026-10-13',
    status: 'building',
    effort: 3
  },
  {
    id: 'REL-311',
    title: 'Crash on background resume',
    kind: 'bug',
    owner: 'Aiko Sato',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-84.png',
    team: 'Core',
    cycle: 'Release 4.3',
    due: '2026-10-10',
    status: 'qa',
    effort: 2
  },
  {
    id: 'REL-312',
    title: 'Widget layout spike',
    kind: 'spike',
    owner: 'Carlos Mendes',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-85.png',
    team: 'Design Systems',
    cycle: 'Discovery',
    due: '2026-10-20',
    status: 'queued',
    effort: 3
  },
  {
    id: 'REL-313',
    title: 'Locale date formats',
    kind: 'chore',
    owner: 'Hana Kim',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-86.png',
    team: 'Localization',
    cycle: 'Release 4.4',
    due: '2026-10-22',
    status: 'queued',
    effort: 2
  },
  {
    id: 'REL-314',
    title: 'Notification inbox redesign',
    kind: 'feature',
    owner: 'Tom Eriksen',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-87.png',
    team: 'Engagement',
    cycle: 'Release 4.4',
    due: '2026-10-27',
    status: 'queued',
    effort: 13
  },
  {
    id: 'REL-315',
    title: 'Session timeout warning',
    kind: 'bug',
    owner: 'Ruth Adeyemi',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-88.png',
    team: 'Identity',
    cycle: 'Release 4.3',
    due: '2026-10-15',
    status: 'blocked',
    effort: 2
  },
  {
    id: 'REL-316',
    title: 'Tablet split view',
    kind: 'feature',
    owner: 'Ivan Petrov',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-89.png',
    team: 'Mobile',
    cycle: 'Release 4.5',
    due: '2026-11-02',
    status: 'queued',
    effort: 13
  }
]

const ReleaseQueuePreview = () => {
  return (
    <div className='py-6 2xl:py-24'>
      <div className='mx-auto max-w-7xl max-xl:mx-6'>
        <Card className='mx-auto w-full py-0'>
          <ReleaseQueue data={releaseData} />
        </Card>
      </div>
    </div>
  )
}

export default ReleaseQueuePreview
