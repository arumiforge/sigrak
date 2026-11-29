import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

interface SystemRequirement {
  text: string
}

interface DownloadInfo {
  text: string
}

interface DownloadProps {
  platforms: string[]
  systemRequirements: SystemRequirement[]
  downloadInfo: DownloadInfo[]
}

const Download = ({ platforms, systemRequirements, downloadInfo }: DownloadProps) => {
  return (
    <section className='bg-background py-8 sm:py-16 lg:py-24'>
      <div className='mx-auto max-w-7xl px-4 sm:px-6 lg:px-8'>
        <Card className='bg-background overflow-hidden p-0 shadow-none ring-0'>
          <CardContent className='gap-6 px-0 sm:px-20 md:max-lg:px-12'>
            <h2 className='mb-4 text-center text-2xl font-semibold lg:text-3xl xl:text-4xl'>
              Your Fast and Minimal Desktop Workspace
            </h2>
            <p className='text-muted-foreground mb-8 text-center md:text-xl lg:mb-24'>
              Shadcn/studio offers a clean, distraction-free workspace built for productivity. Enjoy smooth navigation,
              strong performance, and a refined UI that works on Windows, macOS, Linux.
            </p>

            <div className='bg-muted mx-auto grid grid-cols-1 items-center gap-6 rounded-lg p-4 max-sm:gap-12 sm:p-6 md:grid-cols-5 lg:max-w-212.5'>
              <div className='md:col-span-3 lg:col-span-2'>
                <h4 className='mb-2 text-start text-xl font-semibold md:text-3xl'>Desktop Application</h4>
                <div className='text-muted-foreground mb-5 flex items-center justify-start md:max-lg:flex-wrap'>
                  {platforms.map((platform, index) => (
                    <div key={platform} className='flex items-center justify-center gap-2.5'>
                      <p className='md:text-lg'>{platform}</p>
                      {index < platforms.length - 1 && (
                        <div className='bg-muted-foreground mr-2.5 h-[6.66px] w-1.5 rounded-full'></div>
                      )}
                    </div>
                  ))}
                </div>
                <div className='space-y-3'>
                  <p className='mb-3 text-lg font-medium'>System Requirements</p>
                  {systemRequirements.map(requirement => (
                    <div key={requirement.text} className='flex items-center gap-1.5 max-sm:items-start'>
                      <IconPlaceholder
                        lucide='CircleCheckIcon'
                        tabler='IconCircleCheck'
                        hugeicons='CheckmarkCircle02Icon'
                        phosphor='CheckCircleIcon'
                        remixicon='RiCheckboxCircleLine'
                        className='size-5 text-green-600 max-sm:mt-0.5'
                      />
                      <p className='text-muted-foreground text-base'>{requirement.text}</p>
                    </div>
                  ))}
                </div>
              </div>
              <div className='md:col-span-2 lg:col-span-3'>
                <div className='text-foreground flex items-center justify-center gap-2.5 max-md:justify-start'>
                  <p className='text-2xl font-semibold'>v3.2.1</p>
                  <div className='bg-foreground h-[6.66px] w-1.5 rounded-full'></div>
                  <p className='text-xl font-medium'>230 MB</p>
                </div>
                <p className='text-muted-foreground mb-4 text-center text-lg max-md:text-start sm:mb-6'>
                  Latest version release
                </p>
                <div className='mb-3 flex flex-col justify-center gap-4 max-md:items-start max-sm:flex-row max-sm:justify-start'>
                  <Button className='sm:w-full sm:max-w-60 md:mx-auto lg:max-w-90' size='lg'>
                    <IconPlaceholder
                      lucide='DownloadIcon'
                      tabler='IconDownload'
                      hugeicons='Download01Icon'
                      phosphor='DownloadSimpleIcon'
                      remixicon='RiDownload2Line'
                      className='size-4'
                    />
                    <span className='max-sm:hidden'>Free Download</span>
                  </Button>
                  <Button
                    className='sm:w-full sm:max-w-60 md:mx-auto lg:max-w-90'
                    variant='outline'
                    size='lg'
                    render={<a href='#' />}
                    nativeButton={false}
                  >
                    Documentation
                  </Button>
                </div>
                <div className='text-foreground flex items-center justify-center max-md:justify-start max-sm:flex-wrap md:max-lg:flex-wrap'>
                  {downloadInfo.map((info, index) => (
                    <div key={info.text} className='flex items-center gap-2.5'>
                      <p className='text-sm text-nowrap'>{info.text}</p>
                      {index < downloadInfo.length - 1 && (
                        <div className='bg-muted-foreground mr-2.5 h-[6.66px] w-1.5 rounded-full'></div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  )
}

export default Download
