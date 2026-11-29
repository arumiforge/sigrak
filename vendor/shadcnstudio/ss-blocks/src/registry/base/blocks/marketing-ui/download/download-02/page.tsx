import Download from '@/components/shadcn-studio/blocks/download-02/download-02'

const supportedPlatforms = [{ name: 'Snapchat' }, { name: 'Instagram' }, { name: 'Facebook' }]

const downloadPlatforms = [
  { value: 'macos', label: 'MacOS arm' },
  { value: 'macos-intel', label: 'MacOS Intel' },
  { value: 'windows', label: 'Windows' },
  { value: 'linux', label: 'Linux' }
]

const policyLinks = [
  { text: 'Privacy Policy', href: '#' },
  { text: 'Shadcn/Studio License Agreement', href: '#' },
  { text: 'Terms of Service', href: '#' }
]

const appImages = [
  {
    src: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/download/image-02.png',
    alt: 'Shadcn Studio App Interface',
    className: 'h-auto w-full max-w-60 object-contain',
    delay: 0.25
  },
  {
    src: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/download/image-01.png',
    alt: 'Shadcn Studio App Interface',
    className: '-ml-7 h-auto w-full max-w-60 object-contain',
    delay: 0.5
  }
]

const DownloadPage = () => {
  return (
    <Download
      supportedPlatforms={supportedPlatforms}
      downloadPlatforms={downloadPlatforms}
      policyLinks={policyLinks}
      appImages={appImages}
    />
  )
}

export default DownloadPage
