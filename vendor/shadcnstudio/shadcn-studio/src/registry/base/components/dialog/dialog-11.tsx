import { useId } from 'react'

import { Button } from '@/registry/base/ui/button'
import { Checkbox } from '@/registry/base/ui/checkbox'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from '@/registry/base/ui/dialog'
import { Label } from '@/registry/base/ui/label'
import { RadioGroup, RadioGroupItem } from '@/registry/base/ui/radio-group'
import { Textarea } from '@/registry/base/ui/textarea'

const DialogRatingDemo = () => {
  const id = useId()

  const ratings = [
    { value: '1', label: 'Angry', icon: '😡' },
    { value: '2', label: 'Sad', icon: '🙁' },
    { value: '3', label: 'Neutral', icon: '🙂' },
    { value: '4', label: 'Happy', icon: '😁' },
    { value: '5', label: 'Laughing', icon: '🤩' }
  ]

  return (
    <Dialog>
      <form>
        <DialogTrigger render={<Button variant='outline' />}>Rating</DialogTrigger>
        <DialogContent className='sm:max-w-md'>
          <DialogHeader>
            <DialogTitle className='text-xl'>Help us improve our product for you</DialogTitle>
          </DialogHeader>
          <form className='flex flex-col gap-4 pt-4'>
            <fieldset className='space-y-4'>
              <legend className='text-foreground text-sm leading-none font-medium'>
                How would you like to describe your experience with the app today?
              </legend>
              <RadioGroup className='flex gap-1.5' defaultValue='5'>
                {ratings.map(rating => (
                  <label
                    key={`${id}-${rating.value}`}
                    className='border-input relative flex size-9 cursor-pointer flex-col items-center justify-center rounded-full border text-center text-xl transition-[color,box-shadow] outline-none has-focus-visible:border-sky-600 has-focus-visible:ring-3 has-focus-visible:ring-sky-600/50 has-data-checked:border-sky-600 has-data-checked:bg-sky-600/10 has-data-disabled:cursor-not-allowed has-data-disabled:opacity-50 dark:has-focus-visible:border-sky-400 dark:has-focus-visible:ring-sky-600/50 dark:has-data-checked:border-sky-400 dark:has-data-checked:bg-sky-400/10'
                  >
                    <RadioGroupItem
                      id={`${id}-${rating.value}`}
                      value={rating.value}
                      className='sr-only absolute after:absolute after:inset-0'
                    />
                    {rating.icon}
                  </label>
                ))}
              </RadioGroup>
            </fieldset>
            <div className='grid grow gap-3'>
              <Textarea placeholder='Type your message here.' id='message-2' required />
              <p className='text-muted-foreground text-sm'>500/500 characters left</p>
            </div>
            <div className='flex gap-3'>
              <Checkbox id='terms' />
              <Label htmlFor='terms'>I consent to Shadcn Studio contacting me based on my feedback</Label>
            </div>

            <DialogFooter className='sm:justify-end'>
              <DialogClose render={<Button variant='outline' />}>Cancel</DialogClose>
              <Button type='submit'>Submit</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </form>
    </Dialog>
  )
}

export default DialogRatingDemo
