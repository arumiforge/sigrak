// Type Imports
import type { Contact } from '@/components/shadcn-studio/blocks/contact-application-01/contact-application-01'
import { getContactInitials } from '@/components/shadcn-studio/blocks/contact-application-01/contact-application-01'

// Component Imports
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'

// Util Imports
import { cn } from '@/lib/utils'

type ContactAvatarProps = {
  contact: Pick<Contact, 'firstName' | 'lastName' | 'image'>
  className?: string
}

const ContactAvatar = ({ contact, className }: ContactAvatarProps) => {
  return (
    <Avatar className={cn('size-10 shrink-0', className)}>
      {contact.image && <AvatarImage src={contact.image} alt={`${contact.firstName} ${contact.lastName}`} />}
      <AvatarFallback>{getContactInitials(contact.firstName, contact.lastName)}</AvatarFallback>
    </Avatar>
  )
}

export default ContactAvatar
