'use client'

// React Imports
import { useEffect, useState } from 'react'

// Type Imports
import type {
  ContactFormValues,
  ContactLabel
} from '@/components/shadcn-studio/blocks/contact-application-01/contact-application-01'
import { CONTACT_LABELS } from '@/components/shadcn-studio/blocks/contact-application-01/contact-application-01'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Textarea } from '@/components/ui/textarea'

// Hook Imports
import { useFileUpload } from '@/hooks/use-file-upload'

// Util Imports
import { cn } from '@/lib/utils'

const emptyForm: ContactFormValues = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  city: '',
  notes: '',
  labels: []
}

type ContactFormProps = {
  onClose: () => void
  onSave: (values: ContactFormValues) => void
}

const fileToDataUrl = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader()

    reader.onload = () => resolve(reader.result as string)
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(file)
  })

const ContactForm = ({ onClose, onSave }: ContactFormProps) => {
  const [form, setForm] = useState<ContactFormValues>(emptyForm)
  const [error, setError] = useState<string | null>(null)
  const [imageRemoved, setImageRemoved] = useState(false)
  const [isSaving, setIsSaving] = useState(false)

  const [{ files, errors: uploadErrors, isDragging }, { openFileDialog, getInputProps, clearFiles }] = useFileUpload({
    accept: 'image/*',
    maxSize: 5 * 1024 * 1024,
    multiple: false,
    maxFiles: 1
  })

  const uploadedAvatar = files[0]?.preview
  const avatarSrc = imageRemoved ? undefined : uploadedAvatar
  const hasImage = !!avatarSrc

  const handleRemoveImage = () => {
    clearFiles()
    setImageRemoved(true)
  }

  useEffect(() => {
    return () => clearFiles()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const updateField = <K extends keyof ContactFormValues>(key: K, value: ContactFormValues[K]) => {
    setForm(current => ({ ...current, [key]: value }))
    setError(null)
  }

  const toggleLabel = (label: ContactLabel) => {
    setForm(current => ({
      ...current,
      labels: current.labels.includes(label)
        ? current.labels.filter(item => item !== label)
        : [...current.labels, label]
    }))
  }

  const handleSubmit = async () => {
    if (!form.firstName.trim() || !form.lastName.trim()) {
      setError('First name and last name are required.')

      return
    }

    setIsSaving(true)

    const uploadedFile = files[0]?.file

    // Persist the avatar as a data URL instead of the blob preview URL, since
    // that blob is revoked once this form's file-upload state is cleared/unmounted.
    const image = imageRemoved
      ? undefined
      : uploadedFile instanceof File
        ? await fileToDataUrl(uploadedFile)
        : uploadedAvatar

    onSave({ ...form, image })
    clearFiles()
    setIsSaving(false)
  }

  return (
    <div className='flex h-full min-h-0 flex-col gap-4'>
      <div className='from-primary/15 via-primary/5 relative flex h-60 shrink-0 items-center justify-center gap-2 bg-gradient-to-br to-transparent p-4'>
        <Button variant='outline' size='icon-xs' className='absolute top-4 left-4 z-1 rounded-full' onClick={onClose}>
          <IconPlaceholder
            lucide='XIcon'
            tabler='IconX'
            hugeicons='Cancel01Icon'
            phosphor='XIcon'
            remixicon='RiCloseLine'
          />
        </Button>
        <div className='flex items-center gap-2'>
          <div className='relative shrink-0'>
            <button
              type='button'
              className={cn(
                'group focus-visible:ring-ring relative shrink-0 overflow-hidden rounded-full outline-none focus-visible:ring-2',
                isDragging && 'ring-primary ring-2 ring-offset-2'
              )}
              onClick={openFileDialog}
              aria-label='Upload contact avatar'
            >
              <Avatar className='after:border-primary/20 size-25 rounded-full'>
                <AvatarImage src={avatarSrc} alt='Contact avatar' />
                <AvatarFallback className='bg-muted'>
                  <IconPlaceholder
                    lucide='UserRoundPlusIcon'
                    tabler='IconUserPlus'
                    hugeicons='UserAddIcon'
                    phosphor='UserPlusIcon'
                    remixicon='RiUserAddLine'
                    className='text-muted-foreground size-8'
                  />
                </AvatarFallback>
              </Avatar>
              <span className='absolute right-0 bottom-0 left-0 rounded-b-full bg-black/40 py-0.75 text-center text-xs font-medium text-white'>
                {hasImage ? 'Edit' : 'Add'}
              </span>
            </button>
            {hasImage && (
              <Button
                type='button'
                size='icon-xs'
                className='absolute top-1 right-1 z-1 size-5 rounded-full bg-black/60 text-white hover:bg-black'
                onClick={handleRemoveImage}
                aria-label='Remove avatar'
              >
                <IconPlaceholder
                  lucide='XIcon'
                  tabler='IconX'
                  hugeicons='Cancel01Icon'
                  phosphor='XIcon'
                  remixicon='RiCloseLine'
                  className='text-white'
                />
              </Button>
            )}
          </div>
          <input {...getInputProps({ className: 'sr-only', 'aria-hidden': true })} />
          <div className='z-1 flex w-full max-w-56 flex-col gap-2'>
            <Input
              placeholder='First name'
              value={form.firstName}
              onChange={event => updateField('firstName', event.target.value)}
              className='bg-background/90'
            />
            <Input
              placeholder='Last name'
              value={form.lastName}
              onChange={event => updateField('lastName', event.target.value)}
              className='bg-background/90'
            />
          </div>
        </div>
      </div>

      <ScrollArea className='min-h-0 flex-1'>
        <div className='flex flex-col gap-4 px-4 pb-4'>
          {error && <p className='text-destructive text-sm'>{error}</p>}
          {uploadErrors.map(uploadError => (
            <p key={uploadError} className='text-destructive text-sm'>
              {uploadError}
            </p>
          ))}

          <div className='flex flex-col gap-3'>
            <h3 className='font-semibold'>Contact Info</h3>
            <div className='grid grid-cols-2 gap-3'>
              <div className='flex flex-col gap-1.5'>
                <Label htmlFor='create-contact-phone' className='text-muted-foreground text-xs'>
                  Phone
                </Label>
                <div className='bg-muted flex items-center gap-2 rounded-md px-2 py-1.5'>
                  <IconPlaceholder
                    lucide='PhoneIcon'
                    tabler='IconPhone'
                    hugeicons='Call02Icon'
                    phosphor='PhoneIcon'
                    remixicon='RiPhoneLine'
                    className='text-muted-foreground size-4 shrink-0'
                  />
                  <Input
                    id='create-contact-phone'
                    placeholder='Phone number'
                    value={form.phone}
                    onChange={event => updateField('phone', event.target.value)}
                    className='h-8 border-0 bg-transparent px-0 shadow-none focus-visible:ring-0 dark:bg-transparent'
                  />
                </div>
              </div>
              <div className='flex flex-col gap-1.5'>
                <Label htmlFor='create-contact-email' className='text-muted-foreground text-xs'>
                  Email
                </Label>
                <div className='bg-muted flex items-center gap-2 rounded-md px-2 py-1.5'>
                  <IconPlaceholder
                    lucide='MailIcon'
                    tabler='IconMail'
                    hugeicons='MailIcon'
                    phosphor='EnvelopeIcon'
                    remixicon='RiMailLine'
                    className='text-muted-foreground size-4 shrink-0'
                  />
                  <Input
                    id='create-contact-email'
                    placeholder='Email address'
                    type='email'
                    value={form.email}
                    onChange={event => updateField('email', event.target.value)}
                    className='h-8 border-0 bg-transparent px-0 shadow-none focus-visible:ring-0 dark:bg-transparent'
                  />
                </div>
              </div>
              <div className='flex flex-col gap-1.5'>
                <Label htmlFor='create-contact-city' className='text-muted-foreground text-xs'>
                  City
                </Label>
                <div className='bg-muted flex items-center gap-2 rounded-md px-2 py-1.5'>
                  <IconPlaceholder
                    lucide='MapPinIcon'
                    tabler='IconMapPin'
                    hugeicons='Location01Icon'
                    phosphor='MapPinIcon'
                    remixicon='RiMapPinLine'
                    className='text-muted-foreground size-4 shrink-0'
                  />
                  <Input
                    id='create-contact-city'
                    placeholder='City'
                    value={form.city}
                    onChange={event => updateField('city', event.target.value)}
                    className='h-8 border-0 bg-transparent px-0 shadow-none focus-visible:ring-0 dark:bg-transparent'
                  />
                </div>
              </div>
              <div className='flex flex-col gap-1.5'>
                <Label className='text-muted-foreground text-xs'>Added on</Label>
                <div className='text-muted-foreground bg-muted flex items-center gap-2 rounded-md px-2 py-3 text-sm'>
                  <IconPlaceholder
                    lucide='CalendarIcon'
                    tabler='IconCalendar'
                    hugeicons='Calendar04Icon'
                    phosphor='CalendarBlankIcon'
                    remixicon='RiCalendarLine'
                    className='size-4'
                  />
                  <span>
                    {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <Separator />

          <div className='flex flex-col gap-3'>
            <h3 className='font-semibold'>Note</h3>
            <Textarea
              placeholder='Add a note'
              value={form.notes}
              onChange={event => updateField('notes', event.target.value)}
              className='bg-muted min-h-24 resize-none'
            />
          </div>

          <Separator />

          <div className='flex flex-col gap-3'>
            <h3 className='font-semibold'>Labels</h3>
            <div className='flex flex-wrap gap-2'>
              {CONTACT_LABELS.map(label => (
                <Badge
                  key={label}
                  variant='outline'
                  className={cn(
                    'cursor-pointer capitalize',
                    form.labels.includes(label) && 'border-primary bg-primary/10 text-primary'
                  )}
                  onClick={() => toggleLabel(label)}
                >
                  {label}
                </Badge>
              ))}
            </div>
          </div>
        </div>
      </ScrollArea>

      <div className='border-border flex shrink-0 items-center justify-end gap-2 border-t p-4'>
        <Button variant='secondary' className='w-fit' onClick={onClose} disabled={isSaving}>
          Cancel
        </Button>
        <Button className='w-fit' onClick={handleSubmit} disabled={isSaving}>
          {isSaving ? 'Saving...' : 'Save Contact'}
        </Button>
      </div>
    </div>
  )
}

export default ContactForm
