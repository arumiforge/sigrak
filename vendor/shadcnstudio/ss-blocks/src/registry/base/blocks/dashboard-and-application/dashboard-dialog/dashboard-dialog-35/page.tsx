import { Button } from '@/components/ui/button'

import ChatAssistantSheet from '@/components/shadcn-studio/blocks/dashboard-dialog-35/dashboard-dialog-35'

const DialogPage = () => {
  return (
    <div className='flex h-dvh items-start justify-center p-8'>
      <ChatAssistantSheet
        defaultOpen
        trigger={
          <Button variant='outline'>
            <span>Ask Assistant</span>
          </Button>
        }
      />
    </div>
  )
}

export default DialogPage
