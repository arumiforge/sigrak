import { Button } from '@/registry/base/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from '@/registry/base/ui/dialog'
import { Input } from '@/registry/base/ui/input'
import { Label } from '@/registry/base/ui/label'

const DialogBottomRightAlignDemo = () => {
  return (
    <Dialog>
      <form>
        <DialogTrigger render={<Button variant='outline' />}>Bottom right align</DialogTrigger>
        <DialogContent className='sm:top-auto sm:right-0 sm:bottom-0 sm:left-auto sm:m-6 sm:max-w-106.25 sm:translate-x-0 sm:translate-y-0'>
          <DialogHeader>
            <DialogTitle>Edit profile</DialogTitle>
            <DialogDescription>Make changes to your profile here. Click save when you&apos;re done.</DialogDescription>
          </DialogHeader>
          <div className='grid gap-4'>
            <div className='grid gap-3'>
              <Label htmlFor='name-1'>Name</Label>
              <Input id='name-1' name='name' defaultValue='Pedro Duarte' />
            </div>
            <div className='grid gap-3'>
              <Label htmlFor='username-1'>Username</Label>
              <Input id='username-1' name='username' defaultValue='@peduarte' />
            </div>
          </div>
          <DialogFooter>
            <DialogClose render={<Button variant='outline' />}>Cancel</DialogClose>
            <Button type='submit'>Save changes</Button>
          </DialogFooter>
        </DialogContent>
      </form>
    </Dialog>
  )
}

export default DialogBottomRightAlignDemo
