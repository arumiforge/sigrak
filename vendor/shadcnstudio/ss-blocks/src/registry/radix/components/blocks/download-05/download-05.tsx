import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

interface OsLogo {
  name: string
  src: string
  darkSrc?: string
}

interface DownloadButton {
  label: string
  variant: 'default' | 'outline'
}

interface DownloadApp {
  title: string
  platforms: string[]
  version: string
  size: string
  buttons: DownloadButton[]
}

interface DownloadProps {
  osLogos: OsLogo[]
  downloadApps: DownloadApp[]
}

const Download = ({ osLogos, downloadApps }: DownloadProps) => {
  return (
    <section className='bg-background py-8 sm:py-16 lg:py-24'>
      <div className='container mx-auto px-4 sm:px-6 lg:px-8'>
        <div className='mx-auto max-w-7xl text-center'>
          {/* Trusted Badge */}
          <Badge className='mb-4 text-sm font-normal' variant='outline'>
            Trusted By Millions
          </Badge>

          {/* Main Heading */}
          <h2 className='mb-4 text-2xl font-semibold sm:text-3xl lg:text-4xl'>Download the Shadcn/Studio app</h2>

          {/* Subtitle */}
          <p className='text-muted-foreground mb-8 text-center text-base sm:text-xl lg:mx-auto lg:max-w-5xl'>
            Shadcn/studio delivers a clean, minimal, and distraction-free workspace designed to help you stay focused
            and work more efficiently. Enjoy seamless performance, effortless navigation.
          </p>

          {/* OS Icons Badge */}
          <div className='space-y-3.25'>
            <p className='text-foreground mb-3 text-base font-medium'>Available for all operating systems</p>
            <div className='to-primary/10 mb-12 inline-block rounded-2xl border-2 bg-linear-to-r from-transparent to-100% px-4 py-3 backdrop-blur-[6px] lg:mb-24'>
              <div className='flex items-center justify-center gap-3 max-sm:flex-wrap max-sm:justify-center'>
                {osLogos.map(logo => (
                  <div
                    key={logo.name}
                    className='bg-card flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border p-2 hover:shadow-lg sm:size-12.75'
                  >
                    {logo.darkSrc ? (
                      <>
                        <img
                          src={logo.src}
                          alt={logo.name}
                          className='h-7 w-auto object-contain sm:h-8.75 dark:hidden'
                        />
                        <img
                          src={logo.darkSrc}
                          alt={logo.name}
                          className='hidden h-7 w-auto object-contain sm:h-8.75 dark:block'
                        />
                      </>
                    ) : (
                      <img src={logo.src} alt={logo.name} className='h-7 w-auto object-contain sm:h-8.75' />
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Download Cards */}
          <div className='space-y-6'>
            {downloadApps.map(app => (
              <div
                key={app.title}
                className='group bg-card hover:border-primary/50 overflow-hidden rounded-xl border transition-all duration-300 hover:shadow-md'
              >
                <div className='flex flex-col items-center justify-between gap-6 p-5 md:flex-row'>
                  <div className='text-center md:text-left'>
                    <h3 className='mb-1.75 text-2xl font-semibold'>{app.title}</h3>
                    <div className='text-muted-foreground flex items-center max-md:justify-center'>
                      {app.platforms.map((platform, index) => (
                        <div key={platform} className='flex items-center gap-2.5'>
                          <p className='md:text-lg'>{platform}</p>
                          {index < app.platforms.length - 1 && (
                            <div className='bg-muted-foreground mr-2.5 size-[6.66px] rounded-full'></div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className='text-center sm:text-left'>
                    <div className='mb-1.75 flex items-center gap-2.5 text-2xl font-semibold'>
                      <p>{app.version}</p> <div className='bg-muted-foreground size-[6.66px] rounded-full'></div>
                      <p className='text-muted-foreground text-xl font-medium'>{app.size}</p>
                    </div>
                    <p className='text-muted-foreground text-lg'>Latest version release</p>
                  </div>

                  <div className='flex flex-col gap-2.5 sm:max-md:flex-row'>
                    {app.buttons.map((button, index) => (
                      <Button
                        key={index}
                        variant={button.variant}
                        className={
                          button.variant === 'default'
                            ? 'bg-foreground text-background hover:bg-foreground/90 w-auto lg:w-72.5'
                            : 'w-auto lg:w-72.5'
                        }
                        size='lg'
                      >
                        {button.label}
                      </Button>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

export default Download
