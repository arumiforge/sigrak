import ConnectionsAndTeamsCard from '@/components/shadcn-studio/blocks/widget-component-23/widget-component-23'

// Connections data
const connections = [
  {
    id: 'cecilia-payne',
    name: 'Cecilia Payne',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-1.png',
    initials: 'CP',
    totalConnections: '45 Connections',
    isConnected: false
  },
  {
    id: 'curtis-fletcher',
    name: 'Curtis Fletcher',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-2.png',
    initials: 'CF',
    totalConnections: '1.32k Connections',
    isConnected: true
  },
  {
    id: 'alice-stone',
    name: 'Alice Stone',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-3.png',
    initials: 'AS',
    totalConnections: '125 Connections',
    isConnected: true
  },
  {
    id: 'darrell-barnes',
    name: 'Darrell Barnes',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-4.png',
    initials: 'DB',
    totalConnections: '456 Connections',
    isConnected: false
  },
  {
    id: 'eugenia-moore',
    name: 'Eugenia Moore',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-5.png',
    initials: 'EM',
    totalConnections: '1.2k Connections',
    isConnected: false
  },
  {
    id: 'marcus-hale',
    name: 'Marcus Hale',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-11.png',
    initials: 'MH',
    totalConnections: '89 Connections',
    isConnected: true
  },
  {
    id: 'priya-nair',
    name: 'Priya Nair',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-12.png',
    initials: 'PN',
    totalConnections: '312 Connections',
    isConnected: false
  },
  {
    id: 'oliver-shaw',
    name: 'Oliver Shaw',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-13.png',
    initials: 'OS',
    totalConnections: '2.1k Connections',
    isConnected: true
  }
]

// Teams data
const teams = [
  {
    id: 'react-developers',
    name: 'React Developers',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-6.png',
    initials: 'RD',
    totalMembers: '72 Members',
    badgeLabel: 'Developer'
  },
  {
    id: 'vue-developers',
    name: 'Vue Developers',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-7.png',
    initials: 'VD',
    totalMembers: '58 Members',
    badgeLabel: 'Developer'
  },
  {
    id: 'angular-developers',
    name: 'Angular Developers',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-8.png',
    initials: 'AD',
    totalMembers: '65 Members',
    badgeLabel: 'Developer'
  },
  {
    id: 'ui-designers',
    name: 'UI Designers',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-9.png',
    initials: 'UD',
    totalMembers: '72 Members',
    badgeLabel: 'Designer'
  },
  {
    id: 'digital-marketing',
    name: 'Digital Marketing',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-10.png',
    initials: 'DM',
    totalMembers: '58 Members',
    badgeLabel: 'Marketing'
  },
  {
    id: 'node-developers',
    name: 'Node Developers',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-14.png',
    initials: 'ND',
    totalMembers: '46 Members',
    badgeLabel: 'Developer'
  },
  {
    id: 'ux-researchers',
    name: 'UX Researchers',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-15.png',
    initials: 'UR',
    totalMembers: '34 Members',
    badgeLabel: 'Designer'
  },
  {
    id: 'content-team',
    name: 'Content Team',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-16.png',
    initials: 'CT',
    totalMembers: '27 Members',
    badgeLabel: 'Marketing'
  }
]

const WidgetCardPreview = () => {
  return (
    <div className='mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-16 lg:px-8'>
      <ConnectionsAndTeamsCard connections={connections} teams={teams} />
    </div>
  )
}

export default WidgetCardPreview
