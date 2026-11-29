// Type Imports
import type {
  AgentTone,
  ToneOption
} from '@/components/shadcn-studio/blocks/ai-agent-application-02/ai-agent-application-02'

// Component Imports
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'

const switchThumbFix =
  'dark:[&_[data-slot=switch-thumb][data-unchecked]]:bg-foreground dark:[&_[data-slot=switch-thumb][data-checked]]:bg-primary-foreground'

const ToggleRow = ({
  id,
  title,
  description,
  checked,
  onCheckedChange
}: {
  id: string
  title: string
  description: string
  checked: boolean
  onCheckedChange: (checked: boolean) => void
}) => (
  <div className='flex items-start justify-between gap-4'>
    <div className='space-y-0.5'>
      <Label htmlFor={id}>{title}</Label>
      <p className='text-muted-foreground text-sm'>{description}</p>
    </div>
    <Switch id={id} checked={checked} onCheckedChange={onCheckedChange} className={switchThumbFix} />
  </div>
)

type AgentBehaviorTabProps = {
  enabled: boolean
  onEnabledChange: (value: boolean) => void
  handoffEnabled: boolean
  onHandoffChange: (value: boolean) => void
  agentName: string
  onAgentNameChange: (value: string) => void
  tone: AgentTone
  onToneChange: (value: AgentTone) => void
  toneOptions: ToneOption[]
  greeting: string
  onGreetingChange: (value: string) => void
  fallbackMessage: string
  onFallbackMessageChange: (value: string) => void
}

const AgentBehaviorTab = ({
  enabled,
  onEnabledChange,
  handoffEnabled,
  onHandoffChange,
  agentName,
  onAgentNameChange,
  tone,
  onToneChange,
  toneOptions,
  greeting,
  onGreetingChange,
  fallbackMessage,
  onFallbackMessageChange
}: AgentBehaviorTabProps) => {
  return (
    <div className='space-y-5'>
      <Card className='shadow-none'>
        <CardHeader>
          <CardTitle className='text-sm font-semibold'>Status</CardTitle>
          <p className='text-muted-foreground text-sm'>
            When live, the agent answers customers automatically before a teammate steps in.
          </p>
        </CardHeader>
        <CardContent className='space-y-4'>
          <ToggleRow
            id='agent-enabled'
            title='Enable AI Agent'
            description='Let the agent respond to incoming questions using your Knowledge Base.'
            checked={enabled}
            onCheckedChange={onEnabledChange}
          />
          <ToggleRow
            id='agent-handoff'
            title='Hand off to a human'
            description="When the agent isn't confident, route the conversation to a teammate instead of guessing."
            checked={handoffEnabled}
            onCheckedChange={onHandoffChange}
          />
        </CardContent>
      </Card>

      <Card className='shadow-none'>
        <CardHeader>
          <CardTitle className='text-sm font-semibold'>Persona</CardTitle>
          <p className='text-muted-foreground text-sm'>How the agent introduces itself and the tone it replies in.</p>
        </CardHeader>
        <CardContent className='space-y-4'>
          <div className='space-y-2'>
            <Label htmlFor='agent-name'>Agent name</Label>
            <Input id='agent-name' value={agentName} onChange={event => onAgentNameChange(event.target.value)} />
          </div>
          <div className='space-y-2'>
            <Label htmlFor='agent-tone'>Tone</Label>
            <Select value={tone} onValueChange={value => onToneChange(value as AgentTone)}>
              <SelectTrigger id='agent-tone' className='mb-0 w-full'>
                <SelectValue className='capitalize' />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {toneOptions.map(option => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Card className='shadow-none'>
        <CardHeader>
          <CardTitle className='text-sm font-semibold'>Messages</CardTitle>
          <p className='text-muted-foreground text-sm'>
            The greeting shown when a chat starts, and the fallback used when no confident answer is found.
          </p>
        </CardHeader>
        <CardContent className='space-y-4'>
          <div className='space-y-2'>
            <Label htmlFor='agent-greeting'>Greeting</Label>
            <Textarea
              id='agent-greeting'
              rows={3}
              value={greeting}
              onChange={event => onGreetingChange(event.target.value)}
            />
          </div>
          <div className='space-y-2'>
            <Label htmlFor='agent-fallback'>Fallback message</Label>
            <Textarea
              id='agent-fallback'
              rows={3}
              value={fallbackMessage}
              onChange={event => onFallbackMessageChange(event.target.value)}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default AgentBehaviorTab
