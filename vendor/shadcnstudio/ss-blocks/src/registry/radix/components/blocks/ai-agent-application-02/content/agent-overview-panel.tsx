// Component Imports
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'

const Attr = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div className='flex items-center justify-between gap-2'>
    <span className='text-muted-foreground text-xs'>{label}</span>
    <span className='max-w-[60%] truncate text-xs font-medium'>{children}</span>
  </div>
)

type AgentOverviewPanelProps = {
  enabled: boolean
  toneLabel: string
  handoffEnabled: boolean
  indexedArticles: number
  enabledCollectionsCount: number
  totalCollectionsCount: number
  guidanceActiveCount: number
}

const AgentOverviewPanel = ({
  enabled,
  toneLabel,
  handoffEnabled,
  indexedArticles,
  enabledCollectionsCount,
  totalCollectionsCount,
  guidanceActiveCount
}: AgentOverviewPanelProps) => {
  return (
    <div className='bg-sidebar flex h-full flex-col gap-4 overflow-auto p-4'>
      <p className='text-sm font-semibold'>Overview</p>

      <div className='space-y-3'>
        <div className='flex items-center justify-between gap-2'>
          <span className='text-muted-foreground text-xs'>Status</span>
          <Badge variant={enabled ? 'default' : 'secondary'}>{enabled ? 'Live' : 'Off'}</Badge>
        </div>
        <Attr label='Tone'>{toneLabel}</Attr>
        <Attr label='Hand-off'>{handoffEnabled ? 'On' : 'Off'}</Attr>
      </div>

      <Separator />

      <div className='space-y-3'>
        <Attr label='Articles indexed'>{indexedArticles}</Attr>
        <Attr label='Collections enabled'>
          {enabledCollectionsCount} of {totalCollectionsCount}
        </Attr>
        <Attr label='Guidance active'>{guidanceActiveCount}</Attr>
      </div>

      <Separator />

      <p className='text-muted-foreground px-1 text-xs'>
        The agent answers from your published Knowledge Base articles, shaped by your Guidance.
      </p>
    </div>
  )
}

export default AgentOverviewPanel
