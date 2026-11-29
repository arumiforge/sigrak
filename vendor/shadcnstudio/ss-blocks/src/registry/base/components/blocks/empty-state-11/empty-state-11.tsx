import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

type StackIconProps = {
  variant: 'tag' | 'target'
}

function StackIcon({ variant }: StackIconProps) {
  return (
    <div data-slot='empty-icon' className='mb-0 flex shrink-0 items-center'>
      <div
        data-slot='icon-stack'
        aria-hidden='true'
        className='text-foreground **:data-[slot=icon-stack-layer]:fill-background relative size-24'
      >
        <svg viewBox='0 0 72 81' fill='none' className='h-full w-full overflow-visible'>
          <ellipse cx='36' cy='76' rx='30' ry='7' fill='currentColor' fillOpacity='0.055' className='blur-[4px]' />
          {[0, 1, 2].map(layer => (
            <g
              key={layer}
              opacity={0.4 + layer * 0.2}
              transform={`translate(${layer * 13.66} ${layer * 6.04})`}
              stroke='currentColor'
              strokeOpacity={layer === 2 ? 0.3 : 0.2}
              strokeWidth='0.5'
              strokeLinecap='round'
              strokeLinejoin='round'
            >
              <path
                data-slot='icon-stack-layer'
                d='M42.2538 2.046C41.4408 1.6325 40.3965 1.6677 39.2612 2.2424L7.9616 18.1934C5.3895 19.5039 3.301 23.1064 3.301 26.2322V64.3226C3.301 66.0677 3.9458 67.2943 4.962 67.8199L1.8363 66.229C0.8201 65.7104 0.1753 64.4771 0.1753 62.732V24.6412C0.1753 21.5085 2.2638 17.913 4.8359 16.6024L36.1355 0.6515C37.2778 0.0698 38.322 0.0416 39.128 0.4551L42.2538 2.046Z'
              />
              <path
                data-slot='icon-stack-layer'
                d='M42.2545 2.0456C43.2707 2.5643 43.9155 3.7979 43.9155 5.543V43.6337C43.9155 46.7665 41.827 50.3616 39.2549 51.6722L7.9554 67.6235C6.813 68.2052 5.7687 68.2331 4.9628 67.8196C3.9465 67.301 3.3018 66.0673 3.3018 64.3222V26.2318C3.3018 23.0991 5.3903 19.5036 7.9624 18.193L39.2619 2.2421C40.4043 1.6604 41.4486 1.6321 42.2545 2.0456Z'
              />
            </g>
          ))}
        </svg>
        <div
          data-slot='icon-stack-content'
          className='text-muted-foreground pointer-events-none absolute top-[57%] left-[70%] flex -translate-x-1/2 -translate-y-1/2 scale-x-90 -skew-y-26 items-center justify-center'
        >
          {variant === 'tag' ? (
            <IconPlaceholder
              lucide='TagIcon'
              tabler='IconTag'
              hugeicons='Tag01Icon'
              phosphor='TagIcon'
              remixicon='RiPriceTag3Line'
              className='size-6'
            />
          ) : (
            <IconPlaceholder
              lucide='TargetIcon'
              tabler='IconTarget'
              hugeicons='Target01Icon'
              phosphor='TargetIcon'
              remixicon='RiFocus2Line'
              className='size-6'
            />
          )}
        </div>
      </div>
    </div>
  )
}

function ProjectSetup({ variant }: { variant: 'labels' | 'states' }) {
  const isLabels = variant === 'labels'

  return (
    <div className='mx-auto mt-5 w-full max-w-72'>
      <StackIcon variant={isLabels ? 'tag' : 'target'} />
      <h2 className='mt-2 text-base font-semibold tracking-tight'>Set up project {isLabels ? 'labels' : 'states'}</h2>
      <p className='text-muted-foreground mt-2 text-sm leading-6'>
        {isLabels
          ? 'Add a simple label system to keep project streams easier to sort and review.'
          : 'Create a shared state system so every project follows the same progress flow.'}
      </p>
      <a
        href='#'
        className='bg-foreground text-background mt-4 inline-flex h-8 items-center rounded-lg px-3 text-sm font-semibold transition-opacity hover:opacity-85'
      >
        Enable
      </a>
    </div>
  )
}

function EmptyStateProjectSettings() {
  return (
    <Card className='mx-auto w-full max-w-3xl'>
      <CardHeader>
        <h1 className='text-2xl font-semibold tracking-tight'>Projects</h1>
        <p className='text-muted-foreground text-md'>
          Manage the shared project fields your workspace uses to stay organized.
        </p>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue='labels'>
          <TabsList variant='line' className='border-border flex w-full justify-start gap-4 border-b'>
            <TabsTrigger value='states' className='text-md! flex-none px-0 pb-2'>
              Project states
            </TabsTrigger>
            <TabsTrigger value='labels' className='text-md! flex-none px-0 pb-2'>
              Project labels
            </TabsTrigger>
          </TabsList>
          <TabsContent value='states'>
            <ProjectSetup variant='states' />
          </TabsContent>
          <TabsContent value='labels'>
            <ProjectSetup variant='labels' />
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}

export default EmptyStateProjectSettings
