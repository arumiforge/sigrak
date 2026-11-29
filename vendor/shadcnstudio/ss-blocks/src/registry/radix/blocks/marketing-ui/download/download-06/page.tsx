import Download from '@/components/shadcn-studio/blocks/download-06/download-06'

const platforms = ['Windows', 'macOS', 'Linux']

const systemRequirements = [
  { text: 'Advanced analytics and reporting' },
  { text: 'Enterprise security and encryption' },
  { text: 'Unlimited project management' }
]

const downloadInfo = [{ text: 'No signup required' }, { text: 'Instant download' }, { text: '30-day trial' }]

const DownloadPage = () => {
  return <Download platforms={platforms} systemRequirements={systemRequirements} downloadInfo={downloadInfo} />
}

export default DownloadPage
