import { Button } from '@/components/ui/button'

import AddItemDialog from '@/components/shadcn-studio/blocks/dashboard-dialog-28/dashboard-dialog-28'

const DialogPage = () => {
  return (
    <div className='flex h-dvh items-start justify-center p-8'>
      <AddItemDialog
        defaultOpen
        trigger={
          <Button variant='outline'>
            <span>Add Item</span>
          </Button>
        }
      />
    </div>
  )
}

export default DialogPage
