import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Checkbox } from '@/components/ui/checkbox'

import { MotionPreset } from '@/components/ui/motion-preset'

interface Platform {
  name: string
}

interface DownloadPlatform {
  value: string
  label: string
}

interface PolicyLink {
  text: string
  href: string
}

interface AppImage {
  src: string
  alt: string
  className: string
  delay: number
}

interface DownloadProps {
  supportedPlatforms: Platform[]
  downloadPlatforms: DownloadPlatform[]
  policyLinks: PolicyLink[]
  appImages: AppImage[]
}

const Download = ({ supportedPlatforms, downloadPlatforms, policyLinks, appImages }: DownloadProps) => {
  return (
    <section className='bg-background py-8 sm:py-16 lg:py-24'>
      <div className='mx-auto max-w-7xl px-4 sm:px-6 lg:px-8'>
        <Card className='bg-muted/80 overflow-hidden rounded-3xl p-0 shadow-xl ring-0'>
          <CardContent className='relative z-1 flex gap-8 p-0 px-8 max-lg:flex-col sm:px-16 lg:gap-16 lg:px-16 xl:px-20'>
            <div className='flex-1 space-y-4 py-8 sm:space-y-6 sm:py-16 lg:py-12 xl:py-16'>
              <div>
                <MotionPreset fade slide={{ direction: 'down' }} transition={{ duration: 0.45 }} delay={0.25}>
                  <h2 className='mb-1.5 text-xl font-semibold md:text-3xl lg:text-4xl xl:text-5xl'>
                    Shadcn/Studio 5.16.1
                  </h2>
                  <div className='flex justify-between max-lg:max-w-100 max-sm:flex-col sm:items-center'>
                    <p className='text-foreground text-base font-medium'>Released November 20, 2025</p>
                  </div>
                </MotionPreset>
              </div>

              <div className='mb-4.5'>
                <MotionPreset fade slide={{ direction: 'down' }} transition={{ duration: 0.45 }} delay={0.5}>
                  <h3 className='mb-2 text-lg font-medium'>Supported Platforms</h3>
                  <div className='flex flex-wrap items-center gap-2'>
                    {supportedPlatforms.map(platform => (
                      <Badge
                        key={platform.name}
                        variant='secondary'
                        className='bg-primary/10 flex h-auto gap-1.5 rounded-sm px-2 text-sm'
                      >
                        <IconPlaceholder
                          lucide='CircleCheckBigIcon'
                          tabler='IconCircleCheck'
                          hugeicons='CheckmarkCircle04Icon'
                          phosphor='CheckCircleIcon'
                          remixicon='RiCheckboxCircleLine'
                          className='size-3'
                        />
                        {platform.name}
                      </Badge>
                    ))}
                  </div>
                </MotionPreset>
              </div>

              <div className='space-y-8'>
                <MotionPreset fade slide={{ direction: 'down' }} transition={{ duration: 0.45 }} delay={0.5}>
                  <div className='flex items-start gap-3'>
                    <Checkbox id='privacy' className='mt-0.5 size-5' />
                    <label htmlFor='privacy' className='text-muted-foreground text-sm font-medium'>
                      I have read the{' '}
                      {policyLinks.map((link, index) => (
                        <span key={link.text}>
                          <a href={link.href} className='hover:text-foreground underline underline-offset-2'>
                            {link.text}
                          </a>
                          {index === 0 && ', and agree to the '}
                          {index === 1 && ' and the '}
                          {index === 2 && '.'}
                        </span>
                      ))}
                    </label>
                  </div>
                </MotionPreset>
                <MotionPreset
                  fade
                  slide={{ direction: 'down', offset: 50 }}
                  transition={{ duration: 0.45 }}
                  delay={0.5}
                >
                  <div className='flex items-center gap-4'>
                    <Select items={downloadPlatforms} defaultValue='MacOS arm'>
                      <SelectTrigger className='text-accent-foreground bg-card dark:bg-card input-lg px-4 text-xs max-sm:flex-1 sm:w-40'>
                        <SelectValue placeholder='Select platform' />
                      </SelectTrigger>
                      <SelectContent className='p-1'>
                        {downloadPlatforms.map(platform => (
                          <SelectItem key={platform.value} value={platform.value}>
                            {platform.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Button size='lg' className='max-sm:flex-1 sm:w-40'>
                      <IconPlaceholder
                        lucide='DownloadIcon'
                        tabler='IconDownload'
                        hugeicons='Download01Icon'
                        phosphor='DownloadSimpleIcon'
                        remixicon='RiDownload2Line'
                        className='size-4'
                      />
                      Download
                    </Button>
                  </div>
                </MotionPreset>
              </div>
            </div>

            <div className='flex flex-1 items-center justify-center overflow-hidden max-lg:hidden'>
              {appImages.map(image => (
                <MotionPreset
                  key={image.src}
                  fade
                  slide={{ direction: 'down' }}
                  transition={{ duration: 0.45 }}
                  delay={image.delay}
                  className='mt-auto'
                >
                  <img src={image.src} alt={image.alt} className={image.className} />
                </MotionPreset>
              ))}
            </div>
            <div className='text-primary-40 absolute right-0 bottom-0 -z-1 max-xl:hidden max-md:w-auto'>
              <MotionPreset fade blur transition={{ duration: 0.45 }} delay={1.25} className='mt-auto'>
                <svg xmlns='http://www.w3.org/2000/svg' width='784' height='387' viewBox='0 0 784 387' fill='none'>
                  <path
                    opacity='0.67'
                    d='M823.39 3.54932L804.671 112.703C801.818 129.343 796.04 145.347 787.606 159.972L759.128 209.353C750.267 224.719 738.624 238.302 724.794 249.409L720.18 253.114C705.882 264.598 689.508 273.223 671.951 278.521L657.321 282.937C635.85 289.416 613.155 290.754 591.071 286.843L509.387 272.378C502.327 271.128 495.372 269.348 488.58 267.055L417.899 243.192C402.008 235.575 366.904 219.673 353.62 216.998C346.905 215.646 325.764 212.528 302.207 209.199C261.066 203.385 219.504 216.113 188.399 243.66L144.856 282.222L38.6543 382.519L15.6211 408.155'
                    stroke='currentColor'
                    strokeOpacity='0.2'
                    strokeWidth='42'
                  />
                </svg>
              </MotionPreset>
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  )
}

export default Download
