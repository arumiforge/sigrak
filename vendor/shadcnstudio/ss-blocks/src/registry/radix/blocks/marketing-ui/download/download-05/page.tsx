import Download from '@/components/shadcn-studio/blocks/download-05/download-05'

const osLogos = [
  {
    name: 'Chrome',
    src: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/google-chrome.png'
  },
  {
    name: 'Android',
    src: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/android.png'
  },
  {
    name: 'Windows',
    src: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/windows.png'
  },
  {
    name: 'Apple',
    src: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/apple-icon.png',
    darkSrc: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/apple-white.png'
  },
  {
    name: 'Linux',
    src: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/linux.png'
  }
]

const downloadApps = [
  {
    title: 'Desktop Application',
    platforms: ['Windows', 'macOS'],
    version: 'v3.2.1',
    size: '230 MB',
    buttons: [
      { label: 'Download for Mac', variant: 'default' as const },
      { label: 'Download for Windows', variant: 'outline' as const }
    ]
  },
  {
    title: 'Mobile Application',
    platforms: ['iOS', 'Android'],
    version: 'v2.2.0',
    size: '234 MB',
    buttons: [
      { label: 'Download for iOS', variant: 'default' as const },
      { label: 'Download for Android', variant: 'outline' as const }
    ]
  }
]

const DownloadPage = () => {
  return <Download osLogos={osLogos} downloadApps={downloadApps} />
}

export default DownloadPage
