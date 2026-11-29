// Type Imports
import type { MessengerContent } from '@/components/shadcn-studio/blocks/messenger-customizer-application-01/messenger-customizer-application-01'

// Component Imports
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { conversationButtonOptions } from '@/components/shadcn-studio/blocks/messenger-customizer-application-01/messenger-customizer-application-01'

type ConversationsTabProps = {
  content: MessengerContent
  onContentChange: (patch: Partial<MessengerContent>) => void
}

const ConversationsTab = ({ content, onContentChange }: ConversationsTabProps) => {
  return (
    <div className='flex flex-col gap-5'>
      <Card className='shadow-none'>
        <CardHeader>
          <CardTitle className='text-sm font-semibold'>Start conversation</CardTitle>
          <p className='text-muted-foreground text-sm'>The button visitors tap to begin a conversation.</p>
        </CardHeader>
        <CardContent className='space-y-4'>
          <div className='space-y-2'>
            <Label htmlFor='conversation-button'>Button text</Label>
            <Select
              value={content.conversationButtonText}
              onValueChange={value => value && onContentChange({ conversationButtonText: value })}
            >
              <SelectTrigger id='conversation-button' className='w-full'>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {conversationButtonOptions.map(option => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
            <p className='text-muted-foreground text-xs'>
              The reply-time expectation shown beneath it is set under Widget ▸ Content ▸ Customize Home.
            </p>
          </div>
        </CardContent>
      </Card>

      <Card className='shadow-none'>
        <CardHeader>
          <CardTitle className='text-sm font-semibold'>Team introduction</CardTitle>
          <p className='text-muted-foreground text-sm'>A short welcome from your team, shown on the home screen.</p>
        </CardHeader>
        <CardContent className='space-y-4'>
          <div className='space-y-2'>
            <Label htmlFor='team-intro'>Introduction</Label>
            <Textarea
              id='team-intro'
              value={content.teamIntro}
              onChange={event => onContentChange({ teamIntro: event.target.value })}
              placeholder='We’re here to help — ask us anything.'
              className='max-h-25 min-h-20 resize-none'
            />
          </div>
          <p className='text-muted-foreground text-xs'>The live preview always shows the default introduction.</p>
        </CardContent>
      </Card>
    </div>
  )
}

export default ConversationsTab
