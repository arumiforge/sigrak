// Type Imports
import type {
  GuidanceCategory,
  GuidanceEntry
} from '@/components/shadcn-studio/blocks/ai-agent-application-02/ai-agent-application-02'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardAction, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'

const switchThumbFix =
  'dark:[&_[data-slot=switch-thumb][data-unchecked]]:bg-foreground dark:[&_[data-slot=switch-thumb][data-checked]]:bg-primary-foreground'

type AgentGuidanceTabProps = {
  agentName: string
  categories: GuidanceCategory[]
  entries: GuidanceEntry[]
  onEntryChange: (id: string, patch: Partial<GuidanceEntry>) => void
}

const AgentGuidanceTab = ({ agentName, categories, entries, onEntryChange }: AgentGuidanceTabProps) => {
  const enabledCount = entries.filter(entry => entry.enabled && entry.text.trim()).length

  return (
    <div className='space-y-5'>
      <div className='space-y-1'>
        <div className='flex items-center gap-2'>
          <h2 className='text-sm font-semibold'>Guidance</h2>
          <Badge variant='secondary'>{enabledCount} active</Badge>
        </div>
        <p className='text-muted-foreground text-sm'>
          Custom instructions that shape how {agentName} answers. They&apos;re applied on top of the Knowledge Base when
          the AI agent replies.
        </p>
      </div>

      {categories.map(category => {
        const categoryEntries = entries.filter(entry => entry.category === category.id)

        return (
          <Card key={category.id} className='shadow-none'>
            <CardHeader>
              <CardTitle className='flex items-center gap-2 text-sm font-semibold'>
                {category.icon}
                {category.label}
                {categoryEntries.length > 0 && (
                  <span className='text-muted-foreground text-xs font-normal'>({categoryEntries.length})</span>
                )}
              </CardTitle>
              <p className='text-muted-foreground text-sm'>{category.description}</p>
              <CardAction>
                <Button variant='outline' size='sm' className='gap-1.5 max-md:size-6 max-md:px-0'>
                  <IconPlaceholder
                    lucide='PlusIcon'
                    tabler='IconPlus'
                    hugeicons='PlusSignIcon'
                    phosphor='PlusIcon'
                    remixicon='RiAddLine'
                    className='size-4'
                  />
                  <span className='max-md:hidden'>New</span>
                </Button>
              </CardAction>
            </CardHeader>
            <CardContent className='space-y-3'>
              {categoryEntries.length === 0 ? (
                <p className='text-muted-foreground text-sm'>No guidance yet.</p>
              ) : (
                categoryEntries.map(entry => (
                  <div key={entry.id} className='space-y-2 rounded-lg border p-3'>
                    <Textarea
                      value={entry.text}
                      onChange={event => onEntryChange(entry.id, { text: event.target.value })}
                      rows={2}
                      placeholder='Describe what the agent should do…'
                    />
                    <div className='flex items-center justify-between'>
                      <div className='flex items-center gap-2'>
                        <Switch
                          id={`guidance-${entry.id}`}
                          checked={entry.enabled}
                          onCheckedChange={value => onEntryChange(entry.id, { enabled: value })}
                          className={switchThumbFix}
                        />
                        <Label htmlFor={`guidance-${entry.id}`} className='text-muted-foreground text-xs font-normal'>
                          {entry.enabled ? 'Enabled' : 'Disabled'}
                        </Label>
                      </div>
                      <Button
                        variant='ghost'
                        size='sm'
                        className='text-muted-foreground hover:text-destructive gap-1.5'
                      >
                        <IconPlaceholder
                          lucide='Trash2Icon'
                          tabler='IconTrash'
                          hugeicons='Delete02Icon'
                          phosphor='TrashIcon'
                          remixicon='RiDeleteBinLine'
                          className='size-4'
                        />
                        <span className='max-sm:hidden'>Remove</span>
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}

export default AgentGuidanceTab
