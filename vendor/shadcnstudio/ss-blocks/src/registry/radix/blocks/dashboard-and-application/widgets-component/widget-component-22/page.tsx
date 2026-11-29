import FacebookIcon from '@/assets/svg/facebook-icon'
import InstagramIcon from '@/assets/svg/instagram-icon'
import LinkedinIcon from '@/assets/svg/linkedin-icon'
import SnapchatIcon from '@/assets/svg/snapchat-icon'
import TwitterIcon from '@/assets/svg/twitter-icon'
import YoutubeIcon from '@/assets/svg/youtube-icon'

import ConnectionsAndSocialAccountsCard from '@/components/shadcn-studio/blocks/widget-component-22/widget-component-22'

// Connected accounts data
const connectedAccounts = [
  {
    id: 'slack',
    name: 'Slack',
    description: 'Communication',
    logo: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/slack-icon.png',
    enabled: true
  },
  {
    id: 'google',
    name: 'Google',
    description: 'Calendar and contacts',
    logo: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/google-icon.png',
    enabled: true
  },
  {
    id: 'github',
    name: 'GitHub',
    description: 'Manage your Git repository',
    logo: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/github-icon.png',
    darkLogo: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/github-white.png',
    enabled: false
  },
  {
    id: 'dropbox',
    name: 'Dropbox',
    description: 'Backup and share your files',
    logo: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/dropbox-icon-circle.png',
    enabled: false
  },
  {
    id: 'figma',
    name: 'Figma',
    description: 'Import design files and assets',
    logo: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/figma-icon.png',
    enabled: true
  },
  {
    id: 'discord',
    name: 'Discord',
    description: 'Community and team updates',
    logo: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/discord-icon.png',
    enabled: false
  }
]

// Social accounts data
const socialAccounts = [
  { id: 'facebook', icon: <FacebookIcon />, label: 'Facebook', handle: '@shadcnstudio', connected: true },
  { id: 'twitter', icon: <TwitterIcon />, label: 'Twitter', handle: '@shadcnstudio', connected: true },
  { id: 'linkedin', icon: <LinkedinIcon />, label: 'LinkedIn', handle: '', connected: false },
  { id: 'instagram', icon: <InstagramIcon />, label: 'Instagram', handle: '@shadcnstudio', connected: true },
  { id: 'youtube', icon: <YoutubeIcon />, label: 'Youtube', handle: '', connected: false },
  { id: 'snapchat', icon: <SnapchatIcon />, label: 'Snapchat', handle: '', connected: false }
]

const WidgetCardPreview = () => {
  return (
    <div className='mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-16 lg:px-8'>
      <ConnectionsAndSocialAccountsCard connectedAccounts={connectedAccounts} socialAccounts={socialAccounts} />
    </div>
  )
}

export default WidgetCardPreview
