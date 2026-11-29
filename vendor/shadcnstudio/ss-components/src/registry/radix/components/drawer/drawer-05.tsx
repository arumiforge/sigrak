import { Button } from '@/registry/radix/ui/button'
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger
} from '@/registry/radix/ui/drawer'
import { Textarea } from '@/registry/radix/ui/textarea'
import { Input } from '@/registry/radix/ui/input'
import { Label } from '@/registry/radix/ui/label'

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
            <div className='grid gap-3'>
              <Label htmlFor='drawer-demo-description'>Description</Label>
              <Textarea id='drawer-demo-description' placeholder='Enter a description' />
            </div>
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
