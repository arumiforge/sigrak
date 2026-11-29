'use client'

// Type Imports
import type { Contact } from '@/components/shadcn-studio/blocks/contact-application-01/contact-application-01'
import { CONTACT_LABEL_STYLES } from '@/components/shadcn-studio/blocks/contact-application-01/contact-application-01'

// Component Imports
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import ContactActionsDropdown from '@/components/shadcn-studio/blocks/contact-application-01/content/contact-actions-dropdown'
import ContactAvatar from '@/components/shadcn-studio/blocks/contact-application-01/content/contact-avatar'

// Util Imports
import { cn } from '@/lib/utils'

type GridViewProps = {
  contacts: Contact[]
  selectedContactId: string | null
  isSelectionMode: boolean
  checkedContactIds: string[]
  onSelectContact: (id: string) => void
  onToggleCheckContact: (id: string) => void
}

const GridView = ({
  contacts,
  selectedContactId,
  isSelectionMode,
  checkedContactIds,
  onSelectContact,
  onToggleCheckContact
}: GridViewProps) => {
  return (
    <div className='hidden sm:block'>
      <div className='grid grid-cols-2 gap-4'>
        {contacts.map(contact => (
          <div
            key={contact.id}
            className={cn(
              'group hover:border-primary/50 relative flex cursor-pointer flex-col items-center gap-2 rounded-lg border p-4 transition-colors',
              selectedContactId === contact.id && 'border-primary bg-accent/50 hover:border-primary'
            )}
            onClick={() => (isSelectionMode ? onToggleCheckContact(contact.id) : onSelectContact(contact.id))}
          >
            {isSelectionMode ? (
              <span className='absolute top-2 left-2 z-1 flex items-center' onClick={event => event.stopPropagation()}>
                <Checkbox
                  checked={checkedContactIds.includes(contact.id)}
                  onCheckedChange={() => onToggleCheckContact(contact.id)}
                  aria-label={`Select ${contact.firstName} ${contact.lastName}`}
                />
              </span>
            ) : (
              <ContactActionsDropdown
                contact={contact}
                triggerClassName='absolute top-2 right-2 hover:bg-primary/10! rounded-full'
              />
            )}
            <ContactAvatar contact={contact} />
            <div className='flex max-w-50 flex-col truncate'>
              <span className='self-center truncate font-medium'>
                {contact.firstName} {contact.lastName}
              </span>
              <span className='truncate text-sm text-gray-500'>{contact.email}</span>
            </div>
            <div className='flex flex-wrap gap-1'>
              {contact.labels.slice(0, 2).map(label => (
                <Badge key={label} variant='outline' className='flex capitalize md:hidden lg:flex'>
                  <span className={cn('size-1.5 shrink-0 rounded-full', CONTACT_LABEL_STYLES[label])} />
                  {label}
                </Badge>
              ))}
              {contact.labels.slice(0, 1).map(label => (
                <Badge key={label} variant='outline' className='hidden capitalize md:flex lg:hidden'>
                  <span className={cn('size-1.5 shrink-0 rounded-full', CONTACT_LABEL_STYLES[label])} />
                  {label}
                </Badge>
              ))}
              {contact.labels.length > 2 && (
                <Badge variant='outline' className='flex md:hidden lg:flex'>
                  +{contact.labels.length - 2}
                </Badge>
              )}
              {contact.labels.length > 1 && (
                <Badge variant='outline' className='hidden md:flex lg:hidden'>
                  +{contact.labels.length - 1}
                </Badge>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default GridView
