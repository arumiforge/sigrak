'use client'

// Type Imports
import type { Contact } from '@/components/shadcn-studio/blocks/contact-application-01/contact-application-01'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import ContactActionsDropdown from '@/components/shadcn-studio/blocks/contact-application-01/content/contact-actions-dropdown'
import ContactAvatar from '@/components/shadcn-studio/blocks/contact-application-01/content/contact-avatar'

type ContactDetailsProps = {
  contact: Contact
  onClose: () => void
}

const ContactDetails = ({ contact, onClose }: ContactDetailsProps) => {
  return (
    <div className='flex h-full min-h-0 flex-col gap-4 pb-4'>
      <div className='from-primary/15 via-primary/5 relative flex h-60 items-center justify-center gap-2 bg-gradient-to-br to-transparent p-4'>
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
          <ContactAvatar
            contact={contact}
            className='after:border-primary/20 size-25 [&>[data-slot=avatar-fallback]]:text-xl'
          />
          <div className='flex flex-col gap-0.5'>
            <h2 className='max-w-50 truncate text-lg font-bold'>
              {contact.firstName} {contact.lastName}
            </h2>
            <span className='text-muted-foreground max-w-50 truncate text-sm'>{contact.email}</span>
            <div className='flex items-center gap-2'>
              {!contact.isBlocked && (
                <Button variant='outline' size='icon-sm'>
                  <IconPlaceholder
                    lucide='PhoneIcon'
                    tabler='IconPhone'
                    hugeicons='Call02Icon'
                    phosphor='PhoneIcon'
                    remixicon='RiPhoneLine'
                  />
                </Button>
              )}
              <Button variant='outline' size='icon-sm'>
                <IconPlaceholder
                  lucide='MailIcon'
                  tabler='IconMail'
                  hugeicons='MailIcon'
                  phosphor='EnvelopeIcon'
                  remixicon='RiMailLine'
                />
              </Button>
              {!contact.isBlocked && (
                <Button variant='outline' size='icon-sm'>
                  <IconPlaceholder
                    lucide='MessageSquareIcon'
                    tabler='IconMessage'
                    hugeicons='Comment02Icon'
                    phosphor='Chat'
                    remixicon='RiChat4Line'
                  />
                </Button>
              )}
              <ContactActionsDropdown contact={contact} triggerVariant='outline' />
            </div>
          </div>
        </div>
      </div>
      <ScrollArea className='min-h-0 flex-1'>
        <div className='flex flex-col gap-4 px-4'>
          <div className='flex flex-col gap-3'>
            <h3 className='font-semibold'>Contact Info</h3>
            <div className='grid gap-3 lg:grid-cols-2'>
              <div className='text-muted-foreground bg-muted flex items-center gap-2 rounded-md p-3 text-sm'>
                <IconPlaceholder
                  lucide='PhoneIcon'
                  tabler='IconPhone'
                  hugeicons='Call02Icon'
                  phosphor='PhoneIcon'
                  remixicon='RiPhoneLine'
                  className='size-4 shrink-0'
                />
                <span>{contact.phone}</span>
              </div>
              <div className='text-muted-foreground bg-muted flex items-center gap-2 truncate rounded-md p-3 text-sm'>
                <IconPlaceholder
                  lucide='MailIcon'
                  tabler='IconMail'
                  hugeicons='MailIcon'
                  phosphor='EnvelopeIcon'
                  remixicon='RiMailLine'
                  className='size-4 shrink-0'
                />
                <span>{contact.email}</span>
              </div>
              <div className='text-muted-foreground bg-muted flex items-center gap-2 rounded-md p-3 text-sm'>
                <IconPlaceholder
                  lucide='MapPinIcon'
                  tabler='IconMapPin'
                  hugeicons='Location01Icon'
                  phosphor='MapPinIcon'
                  remixicon='RiMapPinLine'
                  className='size-4 shrink-0'
                />
                <span>{contact.city}</span>
              </div>
              <div className='text-muted-foreground bg-muted flex items-center gap-2 rounded-md p-3 text-sm'>
                <IconPlaceholder
                  lucide='CalendarIcon'
                  tabler='IconCalendar'
                  hugeicons='Calendar04Icon'
                  phosphor='CalendarBlankIcon'
                  remixicon='RiCalendarLine'
                  className='size-4 shrink-0'
                />
                <span>
                  Added on{' '}
                  {contact.addedDate.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                </span>
              </div>
            </div>
          </div>
          <Separator />
          <div className='flex flex-col gap-3'>
            <h3 className='font-semibold'>Note</h3>
            <div className='text-muted-foreground bg-muted flex items-center gap-2 rounded-md p-3 text-sm text-wrap'>
              <span>{contact.notes}</span>
            </div>
          </div>
          <Separator />
          <div className='flex flex-col gap-3'>
            <h3 className='font-semibold'>Labels</h3>
            <div className='flex items-center gap-2'>
              {contact.labels.map(label => (
                <Badge key={label} variant='outline' className='capitalize'>
                  {label}
                </Badge>
              ))}
            </div>
          </div>
        </div>
      </ScrollArea>
    </div>
  )
}

export default ContactDetails
