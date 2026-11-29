'use client'

// React Imports
import { useState } from 'react'

// Component Imports
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'

// Type Imports
import type { Channel } from '@/components/shadcn-studio/blocks/inbox-app-01/inbox-app-01'

const channelItems: { label: string; value: Channel }[] = [
  { label: 'Chat', value: 'chat' },
  { label: 'Email', value: 'email' },
  { label: 'Social', value: 'social' },
  { label: 'Phone', value: 'phone' }
]

export type NewConversationForm = {
  displayName: string
  email: string
  channel: Channel
  subject: string
  message: string
}

const EMPTY: NewConversationForm = { displayName: '', email: '', channel: 'chat', subject: '', message: '' }

type NewConversationDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
}

const NewConversationDialog = ({ open, onOpenChange }: NewConversationDialogProps) => {
  const [form, setForm] = useState(EMPTY)

  const canCreate = form.email.trim().length > 0 && (form.subject.trim().length > 0 || form.message.trim().length > 0)

  const handleCreate = () => {
    if (!canCreate) return

    setForm(EMPTY)
    onOpenChange(false)
  }

  return (
    <Dialog
      open={open}
      onOpenChange={next => {
        onOpenChange(next)

        if (!next) setForm(EMPTY)
      }}
    >
      <DialogContent className='sm:max-w-md'>
        <DialogHeader>
          <DialogTitle>New conversation</DialogTitle>
          <DialogDescription>Start a new conversation with a customer.</DialogDescription>
        </DialogHeader>

        <div className='space-y-4'>
          <div className='grid grid-cols-2 gap-3'>
            <div className='space-y-2'>
              <Label htmlFor='nc-name'>Name</Label>
              <Input
                id='nc-name'
                placeholder='Jane Cooper'
                value={form.displayName}
                onChange={event => setForm(prev => ({ ...prev, displayName: event.target.value }))}
              />
            </div>
            <div className='space-y-2'>
              <Label htmlFor='nc-channel'>Channel</Label>
              <Select
                items={channelItems}
                value={form.channel}
                onValueChange={value => value && setForm(prev => ({ ...prev, channel: value as Channel }))}
              >
                <SelectTrigger id='nc-channel' className='w-full'>
                  <SelectValue placeholder='Channel' />
                </SelectTrigger>
                <SelectContent alignItemWithTrigger={false}>
                  <SelectGroup>
                    {channelItems.map(item => (
                      <SelectItem key={item.value} value={item.value}>
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className='space-y-2'>
            <Label htmlFor='nc-email'>Email</Label>
            <Input
              id='nc-email'
              type='email'
              placeholder='jane@example.com'
              value={form.email}
              onChange={event => setForm(prev => ({ ...prev, email: event.target.value }))}
            />
          </div>

          <div className='space-y-2'>
            <Label htmlFor='nc-subject'>Subject</Label>
            <Input
              id='nc-subject'
              placeholder='How can we help?'
              value={form.subject}
              onChange={event => setForm(prev => ({ ...prev, subject: event.target.value }))}
            />
          </div>

          <div className='space-y-2'>
            <Label htmlFor='nc-message'>Message</Label>
            <Textarea
              id='nc-message'
              placeholder='Write the first message…'
              className='max-h-28 min-h-24 resize-none'
              value={form.message}
              onChange={event => setForm(prev => ({ ...prev, message: event.target.value }))}
            />
          </div>
        </div>

        <DialogFooter>
          <DialogClose render={<Button variant='outline' />}>Cancel</DialogClose>
          <Button onClick={handleCreate} disabled={!canCreate}>
            Create conversation
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default NewConversationDialog
