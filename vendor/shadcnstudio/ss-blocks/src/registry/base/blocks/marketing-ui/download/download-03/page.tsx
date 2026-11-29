import Download from '@/components/shadcn-studio/blocks/download-03/download-03'

const downloadOptions = [
  {
    title: 'Desktop App',
    description:
      'Experience the full power of our platform across any device you use, ensuring seamless access to your finances anytime.',
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/download/image-06.png',
    buttons: [
      { label: 'Download for Mac', variant: 'default' as const },
      { label: 'Download for Windows', variant: 'outline' as const }
    ]
  },
  {
    title: 'Mobile App',
    description:
      'Take your productivity on the go with our mobile application, giving you seamless access to powerful tools.',
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/download/image-05.png',
    stores: [
      {
        name: 'App Store',
        image: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/apple-icon.png',
        darkImage: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/apple-white.png',
        subtitle: 'Download on the'
      },
      {
        name: 'Google Play',
        image: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/google-play-icon.png',
        subtitle: 'Download on the'
      }
    ],
    storeLabel: 'Available on your favourite applications stores :'
  },
  {
    title: 'Web Extension',
    description: 'Access all our tools directly through your web browser for a seamless, installation-free experience.',
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/download/image-04.png',
    browsers: [
      {
        name: 'Chrome',
        downloads: '11k+',
        image: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/google-chrome.png'
      },
      {
        name: 'Firefox',
        downloads: '125k+',
        image: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/mozilla-firefox.png'
      },
      { name: 'Safari', downloads: '17k+', image: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/safari.png' }
    ]
  }
]

const DownloadPage = () => {
  return <Download downloadOptions={downloadOptions} />
}

export default DownloadPage
