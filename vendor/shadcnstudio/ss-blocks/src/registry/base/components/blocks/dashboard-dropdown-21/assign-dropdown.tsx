'use client'

import { useId } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxTrigger,
  ComboboxValue,
  useComboboxAnchor
} from '@/components/ui/combobox'
import { Label } from '@/components/ui/label'

type Props = {
  defaultOpen?: boolean
  userData: {
    value: string
    user: string
    imgSrc: string
    initials: string
  }[]
}

const MAX_VISIBLE = 2

const AssignDropdown = ({ defaultOpen, userData }: Props) => {
  const id = useId()
  const anchor = useComboboxAnchor()
  const userValues = userData.map(u => u.value)

  return (
    <div ref={anchor} className='w-full max-w-xs'>
      <Label htmlFor={id} className='sr-only'>
        Multiple combobox expandable
      </Label>

      <Combobox
        multiple
        autoHighlight
        id={id}
        items={userValues}
        defaultValue={['john-doe', 'moris-tom']}
        defaultOpen={defaultOpen}
      >
        <ComboboxTrigger
          render={
            <button className='border-input hover:bg-muted focus-visible:ring-ring/50 flex h-10 w-full items-center justify-between rounded-lg border bg-transparent px-2.5 text-sm transition-colors focus-visible:ring-3 focus-visible:outline-none'>
              <ComboboxValue>
                {(values: string[]) => {
                  const visibleValues = values.slice(0, MAX_VISIBLE)
                  const hiddenCount = values.length - MAX_VISIBLE

                  return values.length > 0 ? (
                    <div className='flex -space-x-2'>
                      {visibleValues.map((val: string) => {
                        const user = userData.find(u => u.value === val)

                        return user ? (
                          <Avatar key={val} className='ring-background size-8 ring-2'>
                            <AvatarImage src={user.imgSrc} alt={user.user} />
                            <AvatarFallback className='text-xs'>{user.initials}</AvatarFallback>
                          </Avatar>
                        ) : null
                      })}
                      {hiddenCount > 0 && (
                        <Avatar className='ring-background size-8 ring-2'>
                          <AvatarFallback className='text-xs'>+{hiddenCount}</AvatarFallback>
                        </Avatar>
                      )}
                    </div>
                  ) : (
                    <span className='text-muted-foreground'>Select users</span>
                  )
                }}
              </ComboboxValue>
              <IconPlaceholder
                lucide='ChevronsUpDownIcon'
                tabler='IconSelector'
                hugeicons='UnfoldMoreIcon'
                phosphor='CaretUpDownIcon'
                remixicon='RiExpandUpDownLine'
                className='text-muted-foreground/80 shrink-0'
                aria-hidden='true'
              />
            </button>
          }
        />

        <ComboboxContent anchor={anchor}>
          <div className='flex items-center justify-between border-b p-3'>
            <span className='text-base font-semibold'>Assign</span>
            <IconPlaceholder
              lucide='PlusIcon'
              tabler='IconPlus'
              hugeicons='PlusSignIcon'
              phosphor='PlusIcon'
              remixicon='RiAddLine'
              className='size-5'
            />
          </div>
          <ComboboxInput placeholder='Search user' showTrigger={false} className='mx-2! mt-2.5!' />
          <ComboboxEmpty>No user found.</ComboboxEmpty>
          <ComboboxList className='px-2'>
            {(val: string) => {
              const user = userData.find(u => u.value === val)

              return (
                <ComboboxItem key={val} value={val} className='justify-between px-3 py-2.5'>
                  <div className='flex items-center gap-2'>
                    <Avatar className='size-6'>
                      <AvatarImage src={user?.imgSrc} alt={user?.user} />
                      <AvatarFallback className='text-xs'>{user?.initials}</AvatarFallback>
                    </Avatar>
                    <span className='truncate text-base'>{user?.user}</span>
                  </div>
                </ComboboxItem>
              )
            }}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </div>
  )
}

export default AssignDropdown
