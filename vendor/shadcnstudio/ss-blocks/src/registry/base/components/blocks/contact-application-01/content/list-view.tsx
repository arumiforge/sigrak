'use client'

// Type Imports
import type { Contact } from '@/components/shadcn-studio/blocks/contact-application-01/contact-application-01'
import { CONTACT_LABEL_STYLES } from '@/components/shadcn-studio/blocks/contact-application-01/contact-application-01'

// Component Imports
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import { Separator } from '@/components/ui/separator'
import ContactActionsDropdown from '@/components/shadcn-studio/blocks/contact-application-01/content/contact-actions-dropdown'
import ContactAvatar from '@/components/shadcn-studio/blocks/contact-application-01/content/contact-avatar'

// Util Imports
import { cn } from '@/lib/utils'

type ListViewProps = {
  groupedContacts: [string, Contact[]][]
  selectedContactId: string | null
  isSelectionMode: boolean
  checkedContactIds: string[]
  onSelectContact: (id: string) => void
  onToggleCheckContact: (id: string) => void
  className?: string
}

const ListView = ({
  groupedContacts,
  selectedContactId,
  isSelectionMode,
  checkedContactIds,
  onSelectContact,
  onToggleCheckContact,
  className
}: ListViewProps) => {
  return (
    <div className={cn('flex flex-col gap-4', className)}>
      {groupedContacts.map(([letter, letterContacts]) => (
        <div key={letter} className='flex flex-col gap-1.5'>
          <div className='flex flex-col gap-1'>
            <span className='text-muted-foreground text-sm font-medium'>{letter}</span>
            <Separator />
          </div>
          <div className='flex flex-col gap-3'>
            {letterContacts.map(contact => (
              <div
                key={contact.id}
                className={cn(
                  'hover:bg-accent flex cursor-pointer items-center justify-between gap-2 rounded-lg px-2 py-1.5 transition-colors',
                  selectedContactId === contact.id && 'bg-accent'
                )}
                onClick={() => (isSelectionMode ? onToggleCheckContact(contact.id) : onSelectContact(contact.id))}
              >
                <div className='flex items-center gap-2'>
                  {isSelectionMode && (
                    <span className='flex shrink-0 items-center' onClick={event => event.stopPropagation()}>
                      <Checkbox
                        checked={checkedContactIds.includes(contact.id)}
                        onCheckedChange={() => onToggleCheckContact(contact.id)}
                        aria-label={`Select ${contact.firstName} ${contact.lastName}`}
                      />
                    </span>
                  )}
                  <ContactAvatar contact={contact} />
                  <div className='flex max-w-50 flex-col truncate'>
                    <span className='font-medium'>
                      {contact.firstName} {contact.lastName}
                    </span>
                    <span className='truncate text-sm text-gray-500'>{contact.email}</span>
                  </div>
                </div>
                <div className='flex shrink-0 items-center gap-2'>
                  {contact.labels.slice(0, 1).map(label => (
                    <Badge key={label} variant='outline' className='hidden capitalize md:flex lg:hidden'>
                      <span className={cn('size-1.5 shrink-0 rounded-full', CONTACT_LABEL_STYLES[label])} />
                      {label}
                    </Badge>
                  ))}
                  {contact.labels.slice(0, 2).map(label => (
                    <Badge key={label} variant='outline' className='hidden capitalize lg:flex'>
                      <span className={cn('size-1.5 shrink-0 rounded-full', CONTACT_LABEL_STYLES[label])} />
                      {label}
                    </Badge>
                  ))}
                  {contact.labels.length > 1 && (
                    <Badge variant='outline' className='hidden md:flex lg:hidden'>
                      +{contact.labels.length - 1}
                    </Badge>
                  )}
                  {contact.labels.length > 2 && (
                    <Badge variant='outline' className='hidden lg:flex'>
                      +{contact.labels.length - 2}
                    </Badge>
                  )}
                  {!isSelectionMode && (
                    <ContactActionsDropdown contact={contact} triggerClassName='hover:bg-primary/10! rounded-full' />
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

export default ListView
