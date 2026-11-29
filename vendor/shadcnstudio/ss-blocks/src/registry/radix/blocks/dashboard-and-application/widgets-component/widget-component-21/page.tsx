import FacebookIcon from '@/assets/svg/facebook-icon'
import InstagramIcon from '@/assets/svg/instagram-icon'
import LinkedinIcon from '@/assets/svg/linkedin-icon'
import SnapchatIcon from '@/assets/svg/snapchat-icon'
import TwitterIcon from '@/assets/svg/twitter-icon'
import YoutubeIcon from '@/assets/svg/youtube-icon'

import SocialMediaOverviewCard from '@/components/shadcn-studio/blocks/widget-social-media-overview'

// Followers stats data
const socialStats = [
  { icon: <YoutubeIcon />, value: '2,344', label: 'Subscribers' },
  { icon: <InstagramIcon />, value: '3,528', label: 'Followers' },
  { icon: <LinkedinIcon />, value: '500', label: 'Followers' },
  { icon: <TwitterIcon />, value: '5,454', label: 'Following' },
  { icon: <SnapchatIcon />, value: '1,283', label: 'Views' },
  { icon: <FacebookIcon />, value: '1,004', label: 'Messages' }
]

// Engagement stats data
const engagementStats = [
  { label: 'Total Engagement', value: '8,921', trend: 'up' as const, changePercentage: '12%', comparison: 'Vs 7,963' },
  { label: 'New Engagement', value: '1,204', trend: 'down' as const, changePercentage: '6%', comparison: 'Vs 1,281' }
]

// Followers stats data
const followerStats = [
  {
    label: 'Total Followers',
    value: '2,344',
    trend: 'down' as const,
    changePercentage: '80%',
    comparison: 'Vs 11,793'
  },
  { label: 'New Followers', value: '432', trend: 'up' as const, changePercentage: '34%', comparison: 'Vs 321' }
]

const WidgetCardPreview = () => {
  return (
    <div className='mx-auto max-w-7xl px-4 py-8 sm:px-8 sm:py-16'>
      <div className='flex justify-center'>
        <SocialMediaOverviewCard
          title='Social Media Overview'
          socialStats={socialStats}
          engagementStats={engagementStats}
          followerStats={followerStats}
          className='w-full max-w-100'
        />
      </div>
    </div>
  )
}

export default WidgetCardPreview
