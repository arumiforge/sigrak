'use client'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'

const ContactForm = () => {
  return (
    <form className='space-y-6' onSubmit={e => e.preventDefault()}>
      <div className='flex w-full flex-wrap gap-6'>
        <div className='w-auto grow space-y-2'>
          <Label htmlFor='name'>Your Name</Label>
          <Input type='text' className='input-lg' placeholder='Enter your name' id='name' required />
        </div>
        <div className='w-auto grow space-y-2'>
          <Label htmlFor='email'>Your Email</Label>
          <Input type='email' className='input-lg' placeholder='Enter your email' id='email' required />
        </div>
      </div>
      <div className='space-y-2'>
        <Label htmlFor='subject'>Subject</Label>
        <Input type='text' className='input-lg' placeholder='Enter subject' id='subject' required />
      </div>
      <div className='space-y-2'>
        <Label htmlFor='message'>Message</Label>
        <Textarea className='h-16 resize-none' placeholder='Type your message here...' id='message' required />
      </div>
      <Button type='submit' className='w-full' size='lg'>
        Send Message
        <IconPlaceholder
          lucide='SendIcon'
          tabler='IconSend'
          hugeicons='SentIcon'
          phosphor='PaperPlaneTiltIcon'
          remixicon='RiSendPlaneLine'
        />
      </Button>
    </form>
  )
}

export default ContactForm
