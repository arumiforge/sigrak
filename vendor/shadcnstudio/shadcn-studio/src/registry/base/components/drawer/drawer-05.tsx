import { Button } from '@/registry/base/ui/button'
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger
} from '@/registry/base/ui/drawer'
import { Input } from '@/registry/base/ui/input'
import { Label } from '@/registry/base/ui/label'
import { Textarea } from '@/registry/base/ui/textarea'

const DrawerWithSides = () => {
  return (
    <Drawer direction='right'>
      <DrawerTrigger asChild>
        <Button variant='outline'>Form</Button>
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Sign In</DrawerTitle>
          <DrawerDescription>Fill the form to get full access</DrawerDescription>
        </DrawerHeader>
        <div className='grid flex-1 auto-rows-min gap-6 px-4'>
          <div className='grid gap-3'>
            <Label htmlFor='drawer-demo-name'>Full Name</Label>
            <Input id='drawer-demo-name' placeholder='John Doe' />
          </div>
          <div className='grid gap-3'>
            <Label htmlFor='drawer-demo-email'>Email</Label>
            <Input id='drawer-demo-email' placeholder='john.doe@example.com' />
          </div>
          <div className='grid gap-3'>
            <Label htmlFor='drawer-demo-address'>Address</Label>
            <Input id='drawer-demo-address' placeholder='123 Main St' />
          </div>
          <div className='grid gap-3'>
            <Label htmlFor='drawer-demo-description'>Description</Label>
            <Textarea id='drawer-demo-description' placeholder='Enter a description' />
          </div>
        </div>
        <DrawerFooter>
          <Button>Submit</Button>
          <DrawerClose asChild>
            <Button variant='outline'>Cancel</Button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}

export default DrawerWithSides
