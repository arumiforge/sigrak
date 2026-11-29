'use client'

// React Imports
import { useState } from 'react'

// Component Imports
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { BackgroundRippleEffect } from '@/components/ui/background-ripple-effect'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import ConnectionsTab from '@/components/shadcn-studio/blocks/user-profile-application-01/content/connections-tab'
import ProfileTab from '@/components/shadcn-studio/blocks/user-profile-application-01/content/profile-tab'
import ProjectsTab from '@/components/shadcn-studio/blocks/user-profile-application-01/content/projects-tab'
import TeamsTab from '@/components/shadcn-studio/blocks/user-profile-application-01/content/teams-tab'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

export type ProfileIconKey =
  | 'user'
  | 'check-check'
  | 'star'
  | 'flag'
  | 'languages'
  | 'phone'
  | 'messages-square'
  | 'mail'
  | 'check'
  | 'layout-grid'

export type ProfileInfoItem = {
  label: string
  value: string
  icon?: ProfileIconKey
}

export type ProfileInfoSection = {
  title: string
  items: ProfileInfoItem[]
}

export type ActivityFileType = 'pdf' | 'image' | 'doc' | 'excel'

export type ActivityAttachment = {
  name: string
  fileType: ActivityFileType
}

export type ActivityPerson = {
  name: string
  initials: string
  avatar?: string
  role?: string
}

export type ActivityTeamMember = {
  name: string
  initials: string
  avatar?: string
}

export type ActivityLogItem = {
  id: string
  description: string
  timestamp: string
  detail?: string
  attachment?: ActivityAttachment
  person?: ActivityPerson
  teamMembers?: ActivityTeamMember[]
  teamExtraCount?: number
}

export type ConnectionWidgetItem = {
  id: string
  name: string
  initials: string
  avatar?: string
  totalConnections: string
  isConnected: boolean
}

export type TeamWidgetItem = {
  id: string
  name: string
  initials: string
  avatar?: string
  totalMembers: string
  badgeLabel: string
}

export type ProjectTableMember = {
  initials: string
  avatar?: string
}

export type ProjectTableRow = {
  id: string
  name: string
  type: string
  logo?: string
  logoDark?: string
  leader: string
  team: ProjectTableMember[]
  teamExtraCount?: number
  progress: number
}

export type ConnectionCardTag = {
  label: string
}

export type ConnectionCardItem = {
  id: string
  name: string
  role: string
  initials: string
  avatar?: string
  tags: ConnectionCardTag[]
  stats: {
    projects: string
    tasks: string
    connections: string
  }
  isConnected: boolean
}

export type TeamCardMember = {
  name: string
  initials: string
  avatar?: string
}

export type TeamCardTag = {
  label: string
}

export type TeamCardItem = {
  id: string
  title: string
  description: string
  logo?: string
  logoDark?: string
  members: TeamCardMember[]
  extraMembersCount?: number
  tags: TeamCardTag[]
}

export type ProjectCardMember = {
  name: string
  initials: string
  avatar?: string
}

export type ProjectCardItem = {
  id: string
  title: string
  client: string
  logo?: string
  logoDark?: string
  budgetSpent: string
  budgetTotal: string
  startDate: string
  deadline: string
  description: string
  allHours: string
  tasks: string
  completion: number
  daysLeftLabel: string
  members: ProjectCardMember[]
  membersLabel: string
  commentsCount: string
}

export type ProfileUser = {
  name: string
  avatar?: string
  role: string
  location: string
  joinedDate: string
}

export type UserProfileData = {
  user: ProfileUser
  infoSections: ProfileInfoSection[]
  overviewSections: ProfileInfoSection[]
  activityLog: ActivityLogItem[]
  connectionsWidget: { actions: string[]; items: ConnectionWidgetItem[] }
  teamsWidget: { actions: string[]; items: TeamWidgetItem[] }
  projectTable: ProjectTableRow[]
  teamCards: { actions: string[]; items: TeamCardItem[] }
  projectCards: { actions: string[]; items: ProjectCardItem[] }
  connectionCards: { actions: string[]; items: ConnectionCardItem[] }
}

export const getInitialsFromName = (name: string): string =>
  name
    .split(' ')
    .map(word => word[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

const PROFILE_TABS = [
  { name: 'Profile', value: 'profile' },
  { name: 'Teams', value: 'teams' },
  { name: 'Projects', value: 'projects' },
  { name: 'Connections', value: 'connections' }
] as const

type UserProfileApplication01Props = {
  data: UserProfileData
}

const UserProfileApplication01 = ({ data }: UserProfileApplication01Props) => {
  const [activeTab, setActiveTab] = useState<string>('profile')

  return (
    <section className='p-3 2xl:py-16'>
      <div className='mx-auto max-w-7xl 2xl:px-6'>
        <div className='flex flex-col space-y-6'>
          <Card className='py-0 pb-6'>
            <div className='bg-muted relative h-44 overflow-hidden'>
              <div className='absolute inset-0'>
                <BackgroundRippleEffect cellSize={45} rows={8} cols={45} />
              </div>
            </div>

            <CardContent>
              <div className='flex items-end gap-4 pb-1 max-md:flex-col max-md:items-center md:flex-nowrap md:gap-6'>
                <Avatar className='ring-card z-3 -mt-12 size-28 rounded-md ring-4 after:rounded-[inherit] md:-mt-14'>
                  {data.user.avatar ? (
                    <AvatarImage src={data.user.avatar} alt={data.user.name} className='rounded-[inherit]' />
                  ) : null}
                  <AvatarFallback className='rounded-[inherit] text-2xl'>
                    {getInitialsFromName(data.user.name)}
                  </AvatarFallback>
                </Avatar>

                <div className='min-w-0 flex-1 space-y-2 text-center md:text-left'>
                  <h1 className='text-2xl font-medium'>{data.user.name}</h1>
                  <div className='text-muted-foreground flex flex-wrap items-center gap-x-6 gap-y-2 max-md:justify-center'>
                    <span className='inline-flex items-center gap-2'>
                      <IconPlaceholder
                        lucide='BriefcaseBusinessIcon'
                        tabler='IconBriefcase'
                        hugeicons='Briefcase06Icon'
                        phosphor='BriefcaseIcon'
                        remixicon='RiBriefcaseLine'
                        className='size-4.5'
                      />
                      {data.user.role}
                    </span>
                    <span className='inline-flex items-center gap-2'>
                      <IconPlaceholder
                        lucide='MapPinIcon'
                        tabler='IconMapPin'
                        hugeicons='Location01Icon'
                        phosphor='MapPinIcon'
                        remixicon='RiMapPinLine'
                        className='size-4.5'
                      />
                      {data.user.location}
                    </span>
                    <span className='inline-flex items-center gap-2'>
                      <IconPlaceholder
                        lucide='CalendarDaysIcon'
                        tabler='IconCalendarWeek'
                        hugeicons='Calendar03Icon'
                        phosphor='CalendarDotsIcon'
                        remixicon='RiCalendar2Line'
                        className='size-4.5'
                      />
                      {data.user.joinedDate}
                    </span>
                  </div>
                </div>

                <Button className='md:ml-auto md:self-end'>
                  <IconPlaceholder
                    lucide='UserRoundCheckIcon'
                    tabler='IconUserCheck'
                    hugeicons='UserCheck02Icon'
                    phosphor='UserCheckIcon'
                    remixicon='RiUserFollowLine'
                    className='size-4'
                  />
                  Connected
                </Button>
              </div>
            </CardContent>
          </Card>

          <Tabs value={activeTab} onValueChange={setActiveTab} className='gap-4'>
            <TabsList className='max-sm:w-full'>
              {PROFILE_TABS.map(tab => (
                <TabsTrigger key={tab.value} value={tab.value}>
                  {tab.name}
                </TabsTrigger>
              ))}
            </TabsList>
            <TabsContent value='profile'>
              <ProfileTab data={data} />
            </TabsContent>
            <TabsContent value='teams'>
              <TeamsTab actions={data.teamCards.actions} items={data.teamCards.items} />
            </TabsContent>
            <TabsContent value='projects'>
              <ProjectsTab actions={data.projectCards.actions} items={data.projectCards.items} />
            </TabsContent>
            <TabsContent value='connections'>
              <ConnectionsTab actions={data.connectionCards.actions} items={data.connectionCards.items} />
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </section>
  )
}

export default UserProfileApplication01
