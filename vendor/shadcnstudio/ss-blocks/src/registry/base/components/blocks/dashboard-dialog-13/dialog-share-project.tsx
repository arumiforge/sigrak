'use client'

import { useState, type ReactElement } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'

import { cn } from '@/lib/utils'

type Props = {
  trigger: ReactElement
  defaultOpen?: boolean
  className?: string
  data: {
    img: string
    name: string
    email: string
    access: string
  }[]
}

const selectItems = [
  { label: 'Can view', value: 'can-view' },
  { label: 'Can edit', value: 'can-edit' },
  { label: 'Can comment', value: 'can-comment' },
  { label: 'No access', value: 'no-access' }
]

const ShareProjectDialog = ({ defaultOpen = false, trigger, data, className }: Props) => {
  const [open, setOpen] = useState(defaultOpen)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={trigger} onClick={() => setOpen(true)} />
      <DialogContent
        className={cn(
          'flex flex-col gap-0 p-0 max-sm:max-h-[min(650px,80vh)] sm:max-w-162.5 [&>[data-slot=dialog-close]>svg]:size-5',
          className
        )}
      >
        <ScrollArea className='flex max-h-full flex-col overflow-hidden'>
          <div className='flex flex-col gap-4 p-6'>
            <DialogHeader className='items-center'>
              <DialogTitle className='text-lg leading-7 font-semibold'>Share Project</DialogTitle>
              <DialogDescription>Share project with a team member</DialogDescription>
            </DialogHeader>
            <div className='mt-2 space-y-6'>
              <div className='space-y-2'>
                <Label htmlFor='add-members'>Add Members</Label>
                <Input id='add-members' type='text' placeholder='User name' className='input-lg' />
              </div>
              <div className='space-y-4'>
                <p className='text-base font-medium'>{data.length} Members</p>
                {data.map(item => (
                  <div key={item.email} className='flex items-center justify-between gap-3 py-1'>
                    <div className='flex items-center gap-3'>
                      <Avatar className='size-9.5'>
                        <AvatarImage src={item.img} />
                        <AvatarFallback>
                          {item.name.split(/\s/).reduce((response, word) => (response += word.slice(0, 1)), '')}
                        </AvatarFallback>
                      </Avatar>
                      <div className='flex flex-col items-start truncate max-sm:max-w-30'>
                        <p className='text-base font-medium'>{item.name}</p>
                        <p className='text-muted-foreground text-sm'>{item.email}</p>
                      </div>
                    </div>
                    <Select items={selectItems} defaultValue={item.access}>
                      <SelectTrigger className='border-0 px-2 shadow-none'>
                        <SelectValue placeholder='' />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          {selectItems.map(item => (
                            <SelectItem key={item.value} value={item.value}>
                              {item.label}
                            </SelectItem>
                          ))}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  </div>
                ))}
              </div>
            </div>
            <Separator />
            <div className='flex flex-col-reverse gap-4 sm:flex-row sm:justify-between'>
              <div className='flex items-center gap-2 text-base'>
                <IconPlaceholder
                  lucide='UserIcon'
                  tabler='IconUser'
                  hugeicons='User02Icon'
                  phosphor='UserIcon'
                  remixicon='RiUserLine'
                  className='size-4'
                />
                <span>Public to ShadcnStudio - ThemeSelection</span>
              </div>
              <Button size='lg'>
                <IconPlaceholder
                  lucide='CopyIcon'
                  tabler='IconCopy'
                  hugeicons='CopyIcon'
                  phosphor='CopyIcon'
                  remixicon='RiFileCopyLine'
                />
                Copy Project Link
              </Button>
            </div>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  )
}

export default ShareProjectDialog
