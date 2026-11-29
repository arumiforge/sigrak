import { Button } from '@/components/ui/button'

import ConnectGitHubDialog from '@/components/shadcn-studio/blocks/dashboard-dialog-34/dashboard-dialog-34'

const DialogPage = () => {
  return (
    <div className='flex h-dvh items-start justify-center p-8'>
      <ConnectGitHubDialog
        defaultOpen
        trigger={
          <Button variant='outline'>
            <span>Connect GitHub</span>
          </Button>
        }
      />
    </div>
  )
}

export default DialogPage
