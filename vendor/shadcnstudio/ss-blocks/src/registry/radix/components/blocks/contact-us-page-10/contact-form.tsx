'use client'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'

const ContactForm = () => {
  return (
    <form className='space-y-6' onSubmit={e => e.preventDefault()}>
      <div className='w-full space-y-2'>
        <Label htmlFor='username'>Full Name</Label>
        <Input type='text' className='input-lg' placeholder='Enter your name here...' id='username' />
      </div>

      <div className='w-full space-y-2'>
        <Label htmlFor='useremail'>Your Email</Label>
        <Input type='email' className='input-lg' placeholder='Enter your email here...' id='useremail' />
      </div>

      <div className='space-y-2'>
        <Label htmlFor='usermessage'>Message</Label>
        <Textarea placeholder='Enter your message' id='usermessage' />
      </div>

      <Button type='submit' size='lg' className='w-full'>
        Get Free Quote
      </Button>
    </form>
  )
}

export default ContactForm
