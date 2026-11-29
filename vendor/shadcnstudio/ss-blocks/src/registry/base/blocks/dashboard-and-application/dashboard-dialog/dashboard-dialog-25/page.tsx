import { Button } from '@/components/ui/button'

import InitializePipelineDialog from '@/components/shadcn-studio/blocks/dashboard-dialog-25/dialog-pipeline-configuration'

const DialogPage = () => {
  return (
    <div className='flex h-dvh items-start justify-center p-8'>
      <InitializePipelineDialog
        defaultOpen
        trigger={
          <Button variant='outline'>
            <span>Initialize Pipeline</span>
          </Button>
        }
      />
    </div>
  )
}

export default DialogPage
