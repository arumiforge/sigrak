'use client'

import { useState } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from '@/components/ui/dialog'

const DangerZone = () => {
  const [isDialogOpen, setIsDialogOpen] = useState(false)

  return (
    <Card className='border-destructive/30'>
      <CardHeader>
        <CardTitle className='text-base font-semibold'>Delete Account</CardTitle>
      </CardHeader>
      <CardContent className='flex flex-col justify-between gap-4 sm:flex-row sm:items-center'>
        <div>
          <p className='text-sm font-medium'>Delete your account permanently</p>
          <p className='text-muted-foreground text-sm'>
            This will remove all your data, bookings, and saved settings. This action can&apos;t be undone.
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button
              type='button'
              variant='outline'
              className='border-destructive! text-destructive! hover:bg-destructive/10! shrink-0'
            >
              <IconPlaceholder
                lucide='Trash2Icon'
                tabler='IconTrash'
                hugeicons='Delete02Icon'
                phosphor='TrashIcon'
                remixicon='RiDeleteBinLine'
              />
              Delete Account
            </Button>
          </DialogTrigger>
          <DialogContent className='sm:max-w-100'>
            <DialogHeader>
              <DialogTitle>Delete account</DialogTitle>
              <DialogDescription>
                This will permanently remove all your data, bookings, and saved settings. This action can&apos;t be
                undone.
              </DialogDescription>
            </DialogHeader>
            <div className='flex flex-col-reverse gap-4 sm:flex-row sm:justify-end'>
              <DialogClose asChild>
                <Button variant='outline'>Cancel</Button>
              </DialogClose>
              <Button type='button' variant='destructive' onClick={() => setIsDialogOpen(false)}>
                Delete Account
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  )
}

export default DangerZone
