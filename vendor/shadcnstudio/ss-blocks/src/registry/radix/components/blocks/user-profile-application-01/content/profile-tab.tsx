// Type Imports
import type { UserProfileData } from '@/components/shadcn-studio/blocks/user-profile-application-01/user-profile-application-01'

// Component Imports
import AboutSection from '@/components/shadcn-studio/blocks/user-profile-application-01/content/about-section'
import ActivityTimeline from '@/components/shadcn-studio/blocks/user-profile-application-01/content/activity-timeline'
import ConnectionsWidget from '@/components/shadcn-studio/blocks/user-profile-application-01/content/connections-widget'
import ProjectsDatatable from '@/components/shadcn-studio/blocks/user-profile-application-01/content/projects-datatable'
import TeamsWidget from '@/components/shadcn-studio/blocks/user-profile-application-01/content/teams-widget'

type ProfileTabProps = {
  data: UserProfileData
}

const ProfileTab = ({ data }: ProfileTabProps) => {
  return (
    <div className='grid grid-cols-12 gap-6'>
      <div className='col-span-12 space-y-6 lg:col-span-4'>
        <AboutSection infoSections={data.infoSections} overviewSections={data.overviewSections} />
      </div>

      <div className='col-span-12 lg:col-span-8'>
        <div className='grid grid-cols-12 gap-6'>
          <ActivityTimeline activityLog={data.activityLog} className='col-span-12' />
          <ConnectionsWidget
            actions={data.connectionsWidget.actions}
            items={data.connectionsWidget.items}
            className='col-span-12 lg:col-span-6'
          />
          <TeamsWidget
            actions={data.teamsWidget.actions}
            items={data.teamsWidget.items}
            className='col-span-12 lg:col-span-6'
          />
          <ProjectsDatatable rows={data.projectTable} className='col-span-12' />
        </div>
      </div>
    </div>
  )
}

export default ProfileTab
