import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

import { MotionPreset } from '@/components/ui/motion-preset'

interface DownloadButton {
  label: string
  variant: 'default' | 'outline'
}

interface Store {
  name: string
  image: string
  darkImage?: string
  subtitle: string
}

interface Browser {
  name: string
  downloads: string
  image: string
}

interface DownloadOption {
  title: string
  description: string
  image: string
  buttons?: DownloadButton[]
  stores?: Store[]
  storeLabel?: string
  browsers?: Browser[]
}

interface DownloadProps {
  downloadOptions: DownloadOption[]
}

const Download = ({ downloadOptions }: DownloadProps) => {
  return (
    <section className='bg-background py-8 sm:py-16 lg:py-24'>
      <div className='mx-auto max-w-7xl px-4 sm:px-6 lg:px-8'>
        <div className='mb-8 text-center md:mb-16 lg:mb-24'>
          <MotionPreset fade slide={{ direction: 'down' }} transition={{ duration: 0.45 }} delay={0.25}>
            <h2 className='mb-4 text-2xl font-semibold md:text-3xl lg:text-4xl'>Get Started Today</h2>
          </MotionPreset>
          <MotionPreset fade slide={{ direction: 'down' }} transition={{ duration: 0.45 }} delay={0.5}>
            <p className='text-muted-foreground mx-auto max-w-3xl md:text-xl'>
              Transform the way you work with powerful tools that enhance productivity, simplify collaboration, and
              accelerate your success from start to finish.
            </p>
          </MotionPreset>
        </div>

        <div className='grid h-max grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3'>
          {downloadOptions.map(option => (
            <MotionPreset
              key={option.title}
              fade
              blur
              slide={{ direction: 'down', offset: 45 }}
              transition={{ duration: 0.8 }}
              delay={0.75}
            >
              <Card key={option.title} className='h-full overflow-hidden pt-0'>
                <CardContent className='aspect-video w-full overflow-hidden px-0'>
                  <img
                    src={option.image}
                    alt={option.title}
                    className='h-full w-full cursor-pointer object-cover transition-all duration-300 hover:scale-105'
                  />
                </CardContent>
                <CardContent className=''>
                  <div className='mb-6'>
                    <h3 className='mb-3 text-2xl font-medium'>{option.title}</h3>
                    <p className='text-muted-foreground text-base'>{option.description}</p>
                  </div>

                  {option.buttons && (
                    <div className='space-y-3.5 pt-7'>
                      {option.buttons.map(button => (
                        <Button key={button.label} size='lg' variant={button.variant} className='w-full'>
                          {button.label}
                        </Button>
                      ))}
                    </div>
                  )}

                  {option.stores && (
                    <div className='space-y-2'>
                      <p className='text-sm font-medium'>Available on your favourite app stores:</p>
                      <div className='grid grid-cols-2 gap-3'>
                        {option.stores.map(store => (
                          <Button
                            key={store.name}
                            variant='outline'
                            className='flex h-auto flex-col items-center justify-center gap-2.5 p-2'
                            asChild
                          >
                            <a href='#' target='_blank'>
                              {store.darkImage ? (
                                <>
                                  <img src={store.image} alt={store.name} className='size-7 dark:hidden' />
                                  <img src={store.darkImage} alt={store.name} className='hidden size-7 dark:block' />
                                </>
                              ) : (
                                <img src={store.image} alt={store.name} className='size-7' />
                              )}
                              <div className='text-center'>
                                <p className='text-muted-foreground text-xs font-normal'>{store.subtitle}</p>
                                <p className='text-base font-medium'>{store.name}</p>
                              </div>
                            </a>
                          </Button>
                        ))}
                      </div>
                    </div>
                  )}

                  {option.browsers && (
                    <div className='flex flex-wrap gap-2.5 pt-4'>
                      {option.browsers.map(browser => (
                        <Button
                          variant='outline'
                          key={browser.name}
                          className='flex h-27 grow flex-col items-center justify-center gap-3 p-2'
                        >
                          <img src={browser.image} alt={browser.name} className='size-7.5' />
                          <div className='text-foreground text-center'>
                            <p className='text-base font-medium'>{browser.downloads}</p>
                            <p className='text-muted-foreground text-sm'>Downloads</p>
                          </div>
                        </Button>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </MotionPreset>
          ))}
        </div>
      </div>
    </section>
  )
}

export default Download
