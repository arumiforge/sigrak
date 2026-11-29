'use client'

// Type Imports
import type {
  Contact,
  ContactFormValues
} from '@/components/shadcn-studio/blocks/contact-application-01/contact-application-01'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import ContactDetails from '@/components/shadcn-studio/blocks/contact-application-01/content/contact-details'
import ContactForm from '@/components/shadcn-studio/blocks/contact-application-01/content/contact-form'

type RightPanelProps = {
  selectedContact: Contact | null
  isCreatingContact: boolean
  onNewContact: () => void
  onCloseDetail: () => void
  onCloseCreate: () => void
  onSaveCreate: (input: ContactFormValues) => void
}

const RightPanel = ({
  selectedContact,
  isCreatingContact,
  onNewContact,
  onCloseDetail,
  onCloseCreate,
  onSaveCreate
}: RightPanelProps) => {
  if (isCreatingContact) {
    return <ContactForm onClose={onCloseCreate} onSave={onSaveCreate} />
  }

  if (!selectedContact) {
    return (
      <div className='mx-auto flex h-full max-w-md flex-col items-center justify-center gap-6 p-4'>
        <div className='bg-muted flex size-24 items-center justify-center rounded-full'>
          <IconPlaceholder
            lucide='UsersIcon'
            tabler='IconUsers'
            hugeicons='UserMultiple03Icon'
            phosphor='UsersIcon'
            remixicon='RiGroupLine'
            className='text-muted-foreground size-10'
          />
        </div>
        <div className='flex flex-col items-center gap-4'>
          <h2 className='text-2xl font-bold'>Welcome to the Contacts App</h2>
          <p className='text-muted-foreground text-center'>
            It&apos;s time to expand your contacts. Kickstart your contacts growth by adding your next contact.
          </p>
          <Button onClick={onNewContact}>
            <IconPlaceholder
              lucide='PlusIcon'
              tabler='IconPlus'
              hugeicons='PlusSignIcon'
              phosphor='PlusIcon'
              remixicon='RiAddLine'
            />
            New Contact
          </Button>
        </div>
      </div>
    )
  }

  return <ContactDetails contact={selectedContact} onClose={onCloseDetail} />
}

export default RightPanel
