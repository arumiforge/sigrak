import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { ButtonGroup } from '@/registry/radix/ui/button-group'
import { RippleButton } from '@/registry/radix/ui/ripple-button'

const ButtonGroupRippleDemo = () => {
  return (
    <ButtonGroup>
      <RippleButton variant='outline'>
        <IconPlaceholder
          lucide='InboxIcon'
          tabler='IconInbox'
          hugeicons='InboxIcon'
          phosphor='TrayIcon'
          remixicon='RiInboxLine'
        />
        Inbox
      </RippleButton>
      <RippleButton variant='outline'>
        <IconPlaceholder
          lucide='ArchiveIcon'
          tabler='IconArchive'
          hugeicons='Archive04Icon'
          phosphor='ArchiveIcon'
          remixicon='RiArchiveLine'
        />
        Archived
      </RippleButton>
      <RippleButton variant='outline'>
        <IconPlaceholder
          lucide='SendHorizonalIcon'
          tabler='IconSend2'
          hugeicons='SentIcon'
          phosphor='PaperPlaneRightIcon'
          remixicon='RiSendPlane2Line'
        />
        Sent
      </RippleButton>
    </ButtonGroup>
  )
}

export default ButtonGroupRippleDemo
