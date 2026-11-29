// Type Imports
import type { SourceCollection } from '@/components/shadcn-studio/blocks/ai-agent-application-02/ai-agent-application-02'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'

type AgentSourcesTabProps = {
  agentName: string
  collections: SourceCollection[]
  enabledCollectionIds: string[]
  onToggle: (collectionId: string, on: boolean) => void
  uncategorisedArticleCount: number
  indexedArticles: number
}

const AgentSourcesTab = ({
  agentName,
  collections,
  enabledCollectionIds,
  onToggle,
  uncategorisedArticleCount,
  indexedArticles
}: AgentSourcesTabProps) => {
  return (
    <div className='space-y-5'>
      <div className='space-y-1'>
        <h2 className='text-sm font-semibold'>Answer sources</h2>
        <p className='text-muted-foreground text-sm'>
          Choose which Knowledge Base collections {agentName} can use to answer. Only published articles are indexed.
        </p>
      </div>

      <Card className='bg-muted/40 shadow-none'>
        <CardContent className='flex items-center gap-3'>
          <div className='bg-background text-primary flex size-9 items-center justify-center rounded-lg border'>
            <IconPlaceholder
              lucide='BookOpenIcon'
              tabler='IconBook'
              hugeicons='BookOpen01Icon'
              phosphor='BookOpenIcon'
              remixicon='RiBookOpenLine'
              className='size-4'
            />
          </div>
          <div>
            <p className='text-sm font-medium'>
              {indexedArticles} article{indexedArticles === 1 ? '' : 's'} indexed
            </p>
            <p className='text-muted-foreground text-xs'>
              {uncategorisedArticleCount > 0
                ? `Includes ${uncategorisedArticleCount} uncategorised article${uncategorisedArticleCount === 1 ? '' : 's'} (always available).`
                : 'Across your enabled collections.'}
            </p>
          </div>
        </CardContent>
      </Card>

      <Card className='shadow-none'>
        <CardHeader>
          <CardTitle className='text-sm font-semibold'>Collections</CardTitle>
        </CardHeader>
        <CardContent className='divide-border divide-y'>
          {collections.map(collection => {
            const on = enabledCollectionIds.includes(collection.id)

            return (
              <div key={collection.id} className='flex items-center gap-3 py-3 first:pt-0 last:pb-0'>
                <div className='bg-muted text-muted-foreground flex size-9 shrink-0 items-center justify-center rounded-lg'>
                  {collection.icon}
                </div>
                <div className='min-w-0 flex-1'>
                  <Label htmlFor={`source-${collection.id}`} className='text-sm font-medium'>
                    {collection.name}
                  </Label>
                  <p className='text-muted-foreground truncate text-xs'>
                    {collection.articleCount} published article{collection.articleCount === 1 ? '' : 's'}
                  </p>
                </div>
                <Badge variant='secondary' className='shrink-0'>
                  {collection.articleCount}
                </Badge>
                <Switch
                  id={`source-${collection.id}`}
                  checked={on}
                  onCheckedChange={value => onToggle(collection.id, value)}
                  className='dark:[&_[data-slot=switch-thumb][data-unchecked]]:bg-foreground dark:[&_[data-slot=switch-thumb][data-checked]]:bg-primary-foreground'
                />
              </div>
            )
          })}
        </CardContent>
      </Card>
    </div>
  )
}

export default AgentSourcesTab
