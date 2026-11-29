'use client'

import { useState, type ReactNode } from 'react'

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogClose,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'

import { cn } from '@/lib/utils'

type Props = {
  trigger: ReactNode
  defaultOpen?: boolean
  className?: string
}

const WorkspaceDialog = ({ defaultOpen = false, trigger, className }: Props) => {
  const [open, setOpen] = useState(defaultOpen)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild onClick={() => setOpen(true)}>
        {trigger}
      </DialogTrigger>
      <DialogContent className={cn('sm:max-w-145 [&>[data-slot=dialog-close]>svg]:size-5', className)}>
        <DialogHeader>
          <DialogTitle className='text-lg font-semibold'>Create Workspace</DialogTitle>
          <DialogDescription>
            Workspaces are shared environments where teams can connect to data sources, run queries and create reports.
          </DialogDescription>
        </DialogHeader>
        <div className='w-full space-y-2'>
          <Label htmlFor='workspace-name'>Workspace Name</Label>
          <Input id='workspace-name' type='text' placeholder='Workspace Name' />
        </div>
        <DialogClose asChild>
          <Button>Create Workspace</Button>
        </DialogClose>
        <div className='flex items-center gap-4'>
          <Switch />
          <div>
            <p className='text-base'>Set workspace to private</p>
            <p className='text-muted-foreground text-sm'>Only invited members can access this workspace.</p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default WorkspaceDialog
