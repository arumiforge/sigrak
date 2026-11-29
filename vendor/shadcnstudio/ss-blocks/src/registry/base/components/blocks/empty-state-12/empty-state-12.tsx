import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Card, CardContent, CardHeader } from '@/components/ui/card'

function StackIcon() {
  return (
    <div data-slot='empty-icon' className='mb-0 flex shrink-0 items-center justify-center'>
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
          <IconPlaceholder
            lucide='FolderIcon'
            tabler='IconFolder'
            hugeicons='Folder01Icon'
            phosphor='FolderIcon'
            remixicon='RiFolderLine'
            className='size-5'
          />
        </div>
      </div>
    </div>
  )
}

const FILE_SOURCES = [
  { name: 'Dropbox', logo: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/dropbox-icon-circle.png' },
  { name: 'Google Drive', logo: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/google-icon.png' },
  { name: 'OneDrive', logo: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/microsoft-icon.png' },
  { name: 'Figma', logo: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/figma-icon.png' }
]

function EmptyStateFileSources() {
  return (
    <Card className='mx-auto w-full max-w-3xl'>
      <CardHeader className='border-border flex flex-col items-start justify-between gap-3 border-b sm:flex-row sm:items-end'>
        <div>
          <h1 className='text-xl font-semibold tracking-tight'>File Sources</h1>
          <p className='text-muted-foreground text-sm'>
            Connect governed folders for contracts, exports, and client delivery packets.
          </p>
        </div>
        <a href='#' className='text-muted-foreground hover:text-foreground shrink-0 text-sm transition-colors'>
          Connector guide <span aria-hidden='true'>↗</span>
        </a>
      </CardHeader>
      <CardContent>
        <div className='flex flex-col items-center pt-10 text-center sm:pt-12'>
          <StackIcon />
          <h2 className='mt-3 text-base font-semibold tracking-tight'>No file sources are linked</h2>
          <p className='text-muted-foreground mt-2 max-w-sm text-sm leading-6'>
            Attach a storage workspace before review files, billing exports, or signed packets can land in this queue.
          </p>
        </div>
        <div className='border-border bg-muted/40 mt-10 grid grid-cols-1 gap-1 rounded-xl border p-1 sm:mt-12 sm:grid-cols-2 lg:grid-cols-4'>
          {FILE_SOURCES.map(source => (
            <a
              key={source.name}
              href='#'
              className='border-border bg-background hover:bg-muted flex h-10 items-center justify-center gap-2 rounded-lg border text-sm transition-colors'
            >
              <img
                src={`${source.logo}?width=32&format=auto`}
                alt={source.name}
                loading='lazy'
                className='size-4 object-contain'
              />
              {source.name}
            </a>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

export default EmptyStateFileSources
