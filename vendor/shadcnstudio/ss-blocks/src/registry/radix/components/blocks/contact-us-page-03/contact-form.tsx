'use client'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'

const ContactForm = () => {
  return (
    <form className='space-y-6' onSubmit={e => e.preventDefault()}>
      <div className='flex gap-6 max-md:flex-col'>
        <div className='w-full space-y-2'>
          <Label htmlFor='username'>Your Name</Label>
          <InputGroup className='input-lg'>
            <InputGroupInput id='username' type='text' placeholder='Enter your name here...' className='input-lg' />
            <InputGroupAddon align='inline-end'>
              <IconPlaceholder
                lucide='UserIcon'
                tabler='IconUser'
                hugeicons='User02Icon'
                phosphor='UserIcon'
                remixicon='RiUserLine'
                className='size-4'
              />
              <span className='sr-only'>Name</span>
            </InputGroupAddon>
          </InputGroup>
        </div>

        <div className='w-full space-y-2'>
          <Label htmlFor='email'>Your Email</Label>
          <InputGroup className='input-lg'>
            <InputGroupInput id='email' type='text' placeholder='Enter your email here...' className='input-lg' />
            <InputGroupAddon align='inline-end'>
              <IconPlaceholder
                lucide='MailIcon'
                tabler='IconMail'
                hugeicons='MailIcon'
                phosphor='EnvelopeIcon'
                remixicon='RiMailLine'
                className='size-4'
              />
              <span className='sr-only'>Email</span>
            </InputGroupAddon>
          </InputGroup>
        </div>
      </div>

      <div className='w-full space-y-2'>
        <Label htmlFor='phone'>Phone Number</Label>
        <InputGroup className='input-lg'>
          <InputGroupInput
            id='phone'
            type='number'
            placeholder='Enter your phone number here...'
            className='input-lg'
          />
          <InputGroupAddon align='inline-end'>
            <IconPlaceholder
              lucide='PhoneIcon'
              tabler='IconPhone'
              hugeicons='Call02Icon'
              phosphor='PhoneIcon'
              remixicon='RiPhoneLine'
              className='size-4'
            />
            <span className='sr-only'>Phone</span>
          </InputGroupAddon>
        </InputGroup>
      </div>

      <div className='w-full space-y-2'>
        <Label htmlFor='feedback-message'>Message</Label>
        <Textarea placeholder='Enter your message' id='feedback-message' className='h-28 resize-none' />
      </div>

      <Button type='submit' size='lg' className='w-full'>
        Send Your Message
      </Button>
    </form>
  )
}

export default ContactForm
