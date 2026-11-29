// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { ScrollArea } from '@/registry/radix/ui/scroll-area'
import MailItem from '@/registry/radix/components/blocks/email-application-01/content/mail-item'

// Type Imports
import type { Email } from '@/registry/radix/components/blocks/email-application-01/email-application-01'

const MailList = ({
  emails,
  selectedEmailId,
  onEmailSelect
}: {
  emails: Email[]
  selectedEmailId: string | null
  onEmailSelect: (email: Email) => void
}) => {
  if (emails.length === 0) {
    return (
      <div className='text-muted-foreground flex flex-1 flex-col items-center justify-center gap-2 p-10 text-center'>
        <IconPlaceholder
          lucide='InboxIcon'
          tabler='IconInbox'
          hugeicons='InboxIcon'
          phosphor='TrayIcon'
          remixicon='RiInboxLine'
          className='text-muted-foreground/40 size-9'
        />
        <p className='text-foreground text-sm font-medium'>No messages</p>
        <p className='text-xs'>This folder is empty.</p>
      </div>
    )
  }

  return (
    <ScrollArea className='min-h-0 flex-1'>
      <div className='flex flex-col p-3 pt-0'>
        {emails.map(email => (
          <MailItem
            key={email.id}
            email={email}
            isSelected={selectedEmailId === email.id}
            onClick={() => onEmailSelect(email)}
          />
        ))}
      </div>
    </ScrollArea>
  )
}

export default MailList
